package com.qpgen.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.qpgen.dto.GeneratePaperRequest;
import com.qpgen.dto.QuestionDto;
import com.qpgen.dto.QuestionPaperResponse;
import com.qpgen.model.QuestionPaper;
import com.qpgen.model.User;
import com.qpgen.repository.QuestionPaperRepository;
import com.qpgen.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuestionPaperService {

    @Autowired
    private QuestionPaperRepository paperRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroqService groqService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public QuestionPaperResponse generateAndSave(GeneratePaperRequest request, String username) {
        if (request.getQuestionCount() == 0) {
            throw new RuntimeException("Please specify at least 1 question in any type.");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<QuestionDto> questions = groqService.generateQuestions(request);

        String questionsJson;
        try {
            questionsJson = objectMapper.writeValueAsString(questions);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize questions");
        }

        // Build question types string from counts
        List<String> types = new ArrayList<>();
        if (request.getMcqCount() > 0)   types.add("MCQ");
        if (request.getShortCount() > 0) types.add("SHORT");
        if (request.getLongCount() > 0)  types.add("LONG");

        String title = (request.getPaperTitle() != null && !request.getPaperTitle().isBlank())
                ? request.getPaperTitle()
                : buildTitle(request);

        QuestionPaper paper = QuestionPaper.builder()
                .subject(request.getSubject())
                .topic(request.getTopic())
                .difficulty(request.getDifficulty())
                .questionCount(questions.size())
                .questionTypes(String.join(",", types))
                .generatedContent(questionsJson)
                .paperTitle(title)
                .user(user)
                .build();

        QuestionPaper saved = paperRepository.save(paper);
        return toResponse(saved, questions);
    }

    private String buildTitle(GeneratePaperRequest req) {
        StringBuilder sb = new StringBuilder();
        if (req.getStandard() != null && !req.getStandard().isBlank()) {
            sb.append("Std ").append(req.getStandard()).append(" – ");
        }
        sb.append(req.getSubject()).append(" | ").append(req.getTopic())
          .append(" (").append(req.getDifficulty()).append(")");
        return sb.toString();
    }

    public List<QuestionPaperResponse> getUserHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return paperRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(p -> toResponse(p, deserializeQuestions(p.getGeneratedContent())))
                .collect(Collectors.toList());
    }

    public QuestionPaperResponse getPaperById(Long paperId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        QuestionPaper paper = paperRepository.findById(paperId)
                .orElseThrow(() -> new RuntimeException("Paper not found"));

        if (!paper.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        return toResponse(paper, deserializeQuestions(paper.getGeneratedContent()));
    }

    @Transactional
    public void deletePaper(Long paperId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        QuestionPaper paper = paperRepository.findById(paperId)
                .orElseThrow(() -> new RuntimeException("Paper not found"));

        if (!paper.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        paperRepository.deleteById(paperId);
    }

    private List<QuestionDto> deserializeQuestions(String json) {
        try {
            return Arrays.asList(objectMapper.readValue(json, QuestionDto[].class));
        } catch (Exception e) {
            return List.of();
        }
    }

    private QuestionPaperResponse toResponse(QuestionPaper paper, List<QuestionDto> questions) {
        return QuestionPaperResponse.builder()
                .id(paper.getId())
                .subject(paper.getSubject())
                .topic(paper.getTopic())
                .difficulty(paper.getDifficulty())
                .questionCount(paper.getQuestionCount())
                .questionTypes(Arrays.asList(paper.getQuestionTypes().split(",")))
                .paperTitle(paper.getPaperTitle())
                .createdAt(paper.getCreatedAt())
                .questions(questions)
                .build();
    }
}

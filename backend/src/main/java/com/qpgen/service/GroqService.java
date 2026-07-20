package com.qpgen.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.qpgen.dto.GeneratePaperRequest;
import com.qpgen.dto.QuestionDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GroqService {

    private static final Logger logger = LoggerFactory.getLogger(GroqService.class);

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Value("${groq.api.url}")
    private String groqApiUrl;

    @Value("${groq.model}")
    private String groqModel;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<QuestionDto> generateQuestions(GeneratePaperRequest request) {
        String prompt = buildPrompt(request);
        String rawResponse = callGroqApi(prompt);
        return parseQuestions(rawResponse);
    }

    private String buildPrompt(GeneratePaperRequest request) {
        int mcq   = request.getMcqCount();
        int short_ = request.getShortCount();
        int long_  = request.getLongCount();
        int total  = mcq + short_ + long_;

        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert educator for Indian school curriculum.\n");
        sb.append("Generate a question paper with EXACTLY ").append(total).append(" questions.\n\n");

        if (request.getStandard() != null && !request.getStandard().isBlank()) {
            sb.append("Standard/Grade: ").append(request.getStandard()).append("\n");
        }
        sb.append("Subject: ").append(request.getSubject()).append("\n");
        sb.append("Topic: ").append(request.getTopic()).append("\n");
        sb.append("Difficulty: ").append(request.getDifficulty()).append("\n\n");

        sb.append("Question breakdown (you MUST follow this exactly):\n");
        if (mcq > 0)    sb.append("- ").append(mcq).append(" MCQ questions (type: \"MCQ\", 1 mark each, 4 options A/B/C/D)\n");
        if (short_ > 0) sb.append("- ").append(short_).append(" Short Answer questions (type: \"SHORT\", 3 marks each)\n");
        if (long_ > 0)  sb.append("- ").append(long_).append(" Long Answer questions (type: \"LONG\", 8 marks each)\n");

        sb.append("\nReturn ONLY a valid JSON array. No explanation, no markdown, no code blocks.\n\n");
        sb.append("JSON format for each question:\n");
        sb.append("[\n");
        sb.append("  { \"number\": 1, \"type\": \"MCQ\", \"question\": \"...\", \"options\": [\"A) ...\",\"B) ...\",\"C) ...\",\"D) ...\"], \"answer\": \"A) ...\", \"marks\": 1 },\n");
        sb.append("  { \"number\": 2, \"type\": \"SHORT\", \"question\": \"...\", \"options\": [], \"answer\": \"...\", \"marks\": 3 },\n");
        sb.append("  { \"number\": 3, \"type\": \"LONG\", \"question\": \"...\", \"options\": [], \"answer\": \"...\", \"marks\": 8 }\n");
        sb.append("]\n\n");
        sb.append("Rules:\n");
        sb.append("- Number questions sequentially starting from 1\n");
        sb.append("- MCQ must have exactly 4 options labeled A) B) C) D)\n");
        sb.append("- Questions must be appropriate for the standard/grade level\n");
        sb.append("- Questions must be relevant to the topic and difficulty\n");
        sb.append("- Return ONLY the JSON array, nothing else");

        return sb.toString();
    }

    private String callGroqApi(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(groqApiKey);

        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> body = new HashMap<>();
        body.put("model", groqModel);
        body.put("messages", List.of(message));
        body.put("temperature", 0.7);
        body.put("max_tokens", 4096);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(groqApiUrl, entity, String.class);
            JsonNode root = objectMapper.readTree(response.getBody());
            return root.path("choices").get(0).path("message").path("content").asText();
        } catch (Exception e) {
            logger.error("Error calling Groq API: {}", e.getMessage());
            throw new RuntimeException("Failed to generate questions from AI: " + e.getMessage());
        }
    }

    private List<QuestionDto> parseQuestions(String rawJson) {
        try {
            String cleaned = rawJson.trim();
            if (cleaned.startsWith("```json")) cleaned = cleaned.substring(7);
            else if (cleaned.startsWith("```")) cleaned = cleaned.substring(3);
            if (cleaned.endsWith("```")) cleaned = cleaned.substring(0, cleaned.length() - 3);
            cleaned = cleaned.trim();

            // Find the JSON array bounds in case there's extra text
            int start = cleaned.indexOf('[');
            int end   = cleaned.lastIndexOf(']');
            if (start != -1 && end != -1) cleaned = cleaned.substring(start, end + 1);

            JsonNode array = objectMapper.readTree(cleaned);
            List<QuestionDto> questions = new ArrayList<>();

            for (JsonNode node : array) {
                QuestionDto q = new QuestionDto();
                q.setNumber(node.path("number").asInt());
                q.setType(node.path("type").asText("MCQ"));
                q.setQuestion(node.path("question").asText());
                q.setAnswer(node.path("answer").asText());
                q.setMarks(node.path("marks").asInt(1));

                List<String> options = new ArrayList<>();
                JsonNode optionsNode = node.path("options");
                if (optionsNode.isArray()) {
                    for (JsonNode opt : optionsNode) options.add(opt.asText());
                }
                q.setOptions(options);
                questions.add(q);
            }
            return questions;
        } catch (Exception e) {
            logger.error("Error parsing AI response: {}", e.getMessage());
            logger.error("Raw response: {}", rawJson);
            throw new RuntimeException("Failed to parse AI response. Please try again.");
        }
    }
}

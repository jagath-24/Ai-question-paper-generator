package com.qpgen.dto;

import java.time.LocalDateTime;
import java.util.List;

public class QuestionPaperResponse {
    private Long id;
    private String subject;
    private String topic;
    private String difficulty;
    private Integer questionCount;
    private List<String> questionTypes;
    private String paperTitle;
    private LocalDateTime createdAt;
    private List<QuestionDto> questions;

    public QuestionPaperResponse() {}

    public QuestionPaperResponse(Long id, String subject, String topic, String difficulty,
                                  Integer questionCount, List<String> questionTypes,
                                  String paperTitle, LocalDateTime createdAt, List<QuestionDto> questions) {
        this.id = id;
        this.subject = subject;
        this.topic = topic;
        this.difficulty = difficulty;
        this.questionCount = questionCount;
        this.questionTypes = questionTypes;
        this.paperTitle = paperTitle;
        this.createdAt = createdAt;
        this.questions = questions;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public Integer getQuestionCount() { return questionCount; }
    public void setQuestionCount(Integer questionCount) { this.questionCount = questionCount; }

    public List<String> getQuestionTypes() { return questionTypes; }
    public void setQuestionTypes(List<String> questionTypes) { this.questionTypes = questionTypes; }

    public String getPaperTitle() { return paperTitle; }
    public void setPaperTitle(String paperTitle) { this.paperTitle = paperTitle; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<QuestionDto> getQuestions() { return questions; }
    public void setQuestions(List<QuestionDto> questions) { this.questions = questions; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private String subject;
        private String topic;
        private String difficulty;
        private Integer questionCount;
        private List<String> questionTypes;
        private String paperTitle;
        private LocalDateTime createdAt;
        private List<QuestionDto> questions;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder subject(String s) { this.subject = s; return this; }
        public Builder topic(String t) { this.topic = t; return this; }
        public Builder difficulty(String d) { this.difficulty = d; return this; }
        public Builder questionCount(Integer qc) { this.questionCount = qc; return this; }
        public Builder questionTypes(List<String> qt) { this.questionTypes = qt; return this; }
        public Builder paperTitle(String pt) { this.paperTitle = pt; return this; }
        public Builder createdAt(LocalDateTime ca) { this.createdAt = ca; return this; }
        public Builder questions(List<QuestionDto> q) { this.questions = q; return this; }

        public QuestionPaperResponse build() {
            return new QuestionPaperResponse(id, subject, topic, difficulty, questionCount,
                    questionTypes, paperTitle, createdAt, questions);
        }
    }
}

package com.qpgen.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "question_papers")
public class QuestionPaper {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private String topic;

    @Column(nullable = false)
    private String difficulty;

    @Column(name = "question_count", nullable = false)
    private Integer questionCount;

    @Column(name = "question_types", nullable = false)
    private String questionTypes;

    @Column(name = "generated_content", columnDefinition = "LONGTEXT", nullable = false)
    private String generatedContent;

    @Column(name = "paper_title")
    private String paperTitle;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public QuestionPaper() {}

    public QuestionPaper(Long id, String subject, String topic, String difficulty,
                         Integer questionCount, String questionTypes, String generatedContent,
                         String paperTitle, LocalDateTime createdAt, User user) {
        this.id = id;
        this.subject = subject;
        this.topic = topic;
        this.difficulty = difficulty;
        this.questionCount = questionCount;
        this.questionTypes = questionTypes;
        this.generatedContent = generatedContent;
        this.paperTitle = paperTitle;
        this.createdAt = createdAt;
        this.user = user;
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

    public String getQuestionTypes() { return questionTypes; }
    public void setQuestionTypes(String questionTypes) { this.questionTypes = questionTypes; }

    public String getGeneratedContent() { return generatedContent; }
    public void setGeneratedContent(String generatedContent) { this.generatedContent = generatedContent; }

    public String getPaperTitle() { return paperTitle; }
    public void setPaperTitle(String paperTitle) { this.paperTitle = paperTitle; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private String subject;
        private String topic;
        private String difficulty;
        private Integer questionCount;
        private String questionTypes;
        private String generatedContent;
        private String paperTitle;
        private LocalDateTime createdAt;
        private User user;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder subject(String subject) { this.subject = subject; return this; }
        public Builder topic(String topic) { this.topic = topic; return this; }
        public Builder difficulty(String difficulty) { this.difficulty = difficulty; return this; }
        public Builder questionCount(Integer questionCount) { this.questionCount = questionCount; return this; }
        public Builder questionTypes(String questionTypes) { this.questionTypes = questionTypes; return this; }
        public Builder generatedContent(String generatedContent) { this.generatedContent = generatedContent; return this; }
        public Builder paperTitle(String paperTitle) { this.paperTitle = paperTitle; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder user(User user) { this.user = user; return this; }

        public QuestionPaper build() {
            return new QuestionPaper(id, subject, topic, difficulty, questionCount,
                    questionTypes, generatedContent, paperTitle, createdAt, user);
        }
    }
}

package com.qpgen.dto;

import jakarta.validation.constraints.NotBlank;

public class GeneratePaperRequest {

    @NotBlank(message = "Subject is required")
    private String subject;

    @NotBlank(message = "Topic is required")
    private String topic;

    @NotBlank(message = "Difficulty is required")
    private String difficulty;

    // Per-type counts (0 means that type is not included)
    private int mcqCount;
    private int shortCount;
    private int longCount;

    private String standard; // e.g. "10", "11-Science"

    private String paperTitle;

    // Derived: total question count
    public int getQuestionCount() {
        return mcqCount + shortCount + longCount;
    }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public int getMcqCount() { return mcqCount; }
    public void setMcqCount(int mcqCount) { this.mcqCount = mcqCount; }

    public int getShortCount() { return shortCount; }
    public void setShortCount(int shortCount) { this.shortCount = shortCount; }

    public int getLongCount() { return longCount; }
    public void setLongCount(int longCount) { this.longCount = longCount; }

    public String getStandard() { return standard; }
    public void setStandard(String standard) { this.standard = standard; }

    public String getPaperTitle() { return paperTitle; }
    public void setPaperTitle(String paperTitle) { this.paperTitle = paperTitle; }
}

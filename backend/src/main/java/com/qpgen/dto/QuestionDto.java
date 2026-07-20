package com.qpgen.dto;

import java.util.List;

public class QuestionDto {
    private int number;
    private String type;
    private String question;
    private List<String> options;
    private String answer;
    private int marks;

    public QuestionDto() {}

    public QuestionDto(int number, String type, String question,
                       List<String> options, String answer, int marks) {
        this.number = number;
        this.type = type;
        this.question = question;
        this.options = options;
        this.answer = answer;
        this.marks = marks;
    }

    public int getNumber() { return number; }
    public void setNumber(int number) { this.number = number; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public List<String> getOptions() { return options; }
    public void setOptions(List<String> options) { this.options = options; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public int getMarks() { return marks; }
    public void setMarks(int marks) { this.marks = marks; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int number;
        private String type;
        private String question;
        private List<String> options;
        private String answer;
        private int marks;

        public Builder number(int number) { this.number = number; return this; }
        public Builder type(String type) { this.type = type; return this; }
        public Builder question(String question) { this.question = question; return this; }
        public Builder options(List<String> options) { this.options = options; return this; }
        public Builder answer(String answer) { this.answer = answer; return this; }
        public Builder marks(int marks) { this.marks = marks; return this; }

        public QuestionDto build() {
            return new QuestionDto(number, type, question, options, answer, marks);
        }
    }
}

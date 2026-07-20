# AI Question Paper Generator

A full-stack web application that uses **LLaMA 3 via Groq API** to generate intelligent question papers.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, CSS Modules |
| Backend | Spring Boot 3.2, Java 17 |
| Database | MySQL 8 |
| AI | Groq API (LLaMA 3 - llama3-8b-8192) |
| Auth | JWT (jjwt 0.11.5) |
| PDF | jsPDF + jspdf-autotable |

## Features

- JWT-based register/login
- Generate MCQ, Short Answer, and Long Answer questions
- Select subject, topic, difficulty (Easy/Medium/Hard), question count
- Preview generated paper with show/hide answers
- Download paper as formatted PDF
- Save and browse history of all generated papers
- Delete papers from history

## Project Structure

```
AI Question Paper Generator/
├── backend/                  # Spring Boot app
│   ├── pom.xml
│   └── src/main/java/com/qpgen/
│       ├── QpgenApplication.java
│       ├── config/SecurityConfig.java
│       ├── controller/
│       ├── dto/
│       ├── exception/
│       ├── model/
│       ├── repository/
│       ├── security/
│       └── service/
└── frontend/                 # React + Vite app
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── context/AuthContext.jsx
        ├── services/api.js + pdfService.js
        ├── components/Layout, PaperPreview
        └── pages/Login, Register, Dashboard, Generate, History, PaperView
```

## Setup

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8+

### 1. Database
```sql
CREATE DATABASE qpgen_db;
```

### 2. Backend Configuration
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD
groq.api.key=YOUR_GROQ_API_KEY
```

Get your free Groq API key at: https://console.groq.com

### 3. Run Backend
```bash
cd backend
mvn spring-boot:run
```
Backend starts on http://localhost:8080

### 4. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend starts on http://localhost:3000

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register user |
| POST | /api/auth/login | No | Login |
| POST | /api/papers/generate | Yes | Generate paper |
| GET | /api/papers/history | Yes | Get user history |
| GET | /api/papers/{id} | Yes | Get paper by ID |
| DELETE | /api/papers/{id} | Yes | Delete paper |
| GET | /api/health | No | Health check |

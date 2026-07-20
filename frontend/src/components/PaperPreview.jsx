import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { downloadPaperAsPDF } from '../services/pdfService'
import { Download, Eye, EyeOff, RotateCcw, BookOpen, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import styles from './PaperPreview.module.css'

const typeColors = {
  MCQ: { bg: '#e0e7ff', color: '#6366f1' },
  SHORT: { bg: '#d1fae5', color: '#10b981' },
  LONG: { bg: '#fef3c7', color: '#f59e0b' },
}

export default function PaperPreview({ paper, onNewPaper }) {
  const navigate = useNavigate()
  const [showAnswers, setShowAnswers] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleDownload = async () => {
    setDownloading(true)
    try {
      downloadPaperAsPDF(paper)
      toast.success('PDF downloaded!')
    } catch (e) {
      toast.error('Failed to generate PDF')
    } finally {
      setDownloading(false)
    }
  }

  const mcq = paper.questions?.filter(q => q.type === 'MCQ') || []
  const short = paper.questions?.filter(q => q.type === 'SHORT') || []
  const long = paper.questions?.filter(q => q.type === 'LONG') || []
  const totalMarks = paper.questions?.reduce((s, q) => s + (q.marks || 0), 0) || 0

  const diffColor = d => {
    if (d === 'EASY') return { bg: '#d1fae5', color: '#10b981' }
    if (d === 'MEDIUM') return { bg: '#fef3c7', color: '#f59e0b' }
    return { bg: '#fee2e2', color: '#ef4444' }
  }
  const dc = diffColor(paper.difficulty)

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <BookOpen size={20} />
          <div>
            <h2 className={styles.title}>{paper.paperTitle}</h2>
            <div className={styles.meta}>
              <span>{paper.subject}</span>
              <span className={styles.dot}>·</span>
              <span>{paper.topic}</span>
              <span className={styles.dot}>·</span>
              <span
                className={styles.badge}
                style={{ background: dc.bg, color: dc.color }}
              >
                {paper.difficulty}
              </span>
            </div>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button
            className={styles.actionBtn}
            onClick={() => setShowAnswers(v => !v)}
          >
            {showAnswers ? <EyeOff size={16} /> : <Eye size={16} />}
            {showAnswers ? 'Hide Answers' : 'Show Answers'}
          </button>
          <button
            className={`${styles.actionBtn} ${styles.downloadBtn}`}
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download size={16} />
            {downloading ? 'Generating...' : 'Download PDF'}
          </button>
          {onNewPaper && (
            <button className={styles.actionBtn} onClick={onNewPaper}>
              <RotateCcw size={16} />
              New Paper
            </button>
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div className={styles.statsBar}>
        <div className={styles.stat}>
          <span className={styles.statVal}>{paper.questionCount}</span>
          <span className={styles.statLbl}>Questions</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statVal}>{totalMarks}</span>
          <span className={styles.statLbl}>Total Marks</span>
        </div>
        {mcq.length > 0 && <>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statVal} style={{ color: '#6366f1' }}>{mcq.length}</span>
            <span className={styles.statLbl}>MCQ</span>
          </div>
        </>}
        {short.length > 0 && <>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statVal} style={{ color: '#10b981' }}>{short.length}</span>
            <span className={styles.statLbl}>Short</span>
          </div>
        </>}
        {long.length > 0 && <>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statVal} style={{ color: '#f59e0b' }}>{long.length}</span>
            <span className={styles.statLbl}>Long</span>
          </div>
        </>}
      </div>

      {/* Questions */}
      <div className={styles.questions}>
        {mcq.length > 0 && (
          <Section title="Section A — Multiple Choice Questions" questions={mcq} showAnswers={showAnswers} />
        )}
        {short.length > 0 && (
          <Section title="Section B — Short Answer Questions" questions={short} showAnswers={showAnswers} />
        )}
        {long.length > 0 && (
          <Section title="Section C — Long Answer Questions" questions={long} showAnswers={showAnswers} />
        )}
      </div>
    </div>
  )
}

function Section({ title, questions, showAnswers }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionTitle}>{title}</div>
      {questions.map(q => (
        <QuestionCard key={q.number} question={q} showAnswer={showAnswers} />
      ))}
    </div>
  )
}

function QuestionCard({ question, showAnswer }) {
  const tc = typeColors[question.type] || typeColors.MCQ

  return (
    <div className={styles.qCard}>
      <div className={styles.qHeader}>
        <div className={styles.qNum}>Q{question.number}</div>
        <div className={styles.qText}>{question.question}</div>
        <div className={styles.qRight}>
          <span className={styles.typeBadge} style={{ background: tc.bg, color: tc.color }}>
            {question.type}
          </span>
          <span className={styles.marksBadge}>{question.marks}m</span>
        </div>
      </div>

      {question.type === 'MCQ' && question.options?.length > 0 && (
        <div className={styles.options}>
          {question.options.map((opt, i) => (
            <div
              key={i}
              className={`${styles.option} ${showAnswer && opt === question.answer ? styles.correctOption : ''}`}
            >
              {showAnswer && opt === question.answer && (
                <CheckCircle size={14} className={styles.checkIcon} />
              )}
              {opt}
            </div>
          ))}
        </div>
      )}

      {showAnswer && (
        <div className={styles.answer}>
          <span className={styles.answerLabel}>Answer:</span>
          <span className={styles.answerText}>{question.answer}</span>
        </div>
      )}
    </div>
  )
}

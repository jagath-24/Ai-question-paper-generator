import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { papersAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Sparkles, Brain, ChevronDown, Plus, Minus } from 'lucide-react'
import PaperPreview from '../components/PaperPreview'
import { STANDARDS, SUBJECTS_BY_STANDARD } from '../data/curriculumData'
import styles from './Generate.module.css'

const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD']
const diffColors = { EASY: '#10b981', MEDIUM: '#f59e0b', HARD: '#ef4444' }

const QUESTION_TYPES = [
  { key: 'mcqCount',   label: 'Multiple Choice (MCQ)', desc: '1 mark each',    color: '#6366f1' },
  { key: 'shortCount', label: 'Short Answer',           desc: '3 marks each',   color: '#10b981' },
  { key: 'longCount',  label: 'Long Answer',            desc: '8 marks each',   color: '#f59e0b' },
]

function CountStepper({ value, onChange, color }) {
  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.stepBtn}
        onClick={() => onChange(Math.max(0, value - 1))}
        style={{ borderColor: value > 0 ? color : undefined }}
      >
        <Minus size={14} />
      </button>
      <span className={styles.stepVal} style={{ color: value > 0 ? color : undefined }}>
        {value}
      </span>
      <button
        type="button"
        className={styles.stepBtn}
        onClick={() => onChange(Math.min(30, value + 1))}
        style={{ borderColor: color }}
      >
        <Plus size={14} />
      </button>
    </div>
  )
}

export default function Generate() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    standard: '',
    subject: '',
    topic: '',
    difficulty: 'MEDIUM',
    mcqCount: 5,
    shortCount: 3,
    longCount: 2,
    paperTitle: '',
  })
  const [loading, setLoading] = useState(false)
  const [generatedPaper, setGeneratedPaper] = useState(null)

  const subjects = form.standard ? (SUBJECTS_BY_STANDARD[form.standard] || []) : []

  const handleChange = e => {
    const { name, value } = e.target
    if (name === 'standard') {
      setForm(f => ({ ...f, standard: value, subject: '' }))
    } else {
      setForm(f => ({ ...f, [name]: value }))
    }
  }

  const setCount = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const totalQuestions = form.mcqCount + form.shortCount + form.longCount
  const totalMarks = form.mcqCount * 1 + form.shortCount * 3 + form.longCount * 8

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.standard)       { toast.error('Please select a standard'); return }
    if (!form.subject)        { toast.error('Please select a subject'); return }
    if (!form.topic.trim())   { toast.error('Please enter a topic'); return }
    if (totalQuestions === 0) { toast.error('Add at least 1 question in any type'); return }

    setLoading(true)
    setGeneratedPaper(null)

    const toastId = toast.loading('🤖 AI is generating your question paper...')
    try {
      const res = await papersAPI.generate({
        standard:   form.standard,
        subject:    form.subject,
        topic:      form.topic,
        difficulty: form.difficulty,
        mcqCount:   form.mcqCount,
        shortCount: form.shortCount,
        longCount:  form.longCount,
        paperTitle: form.paperTitle,
      })
      setGeneratedPaper(res.data.data)
      toast.success('Paper generated successfully!', { id: toastId })
      setTimeout(() => {
        document.getElementById('preview-section')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed. Please try again.', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}><Brain size={24} /> Generate Question Paper</h1>
        <p className={styles.pageSubtitle}>Configure your paper and let LLaMA 3 AI generate it instantly</p>
      </div>

      <div className={styles.layout}>
        <div className={styles.formCard}>
          <form onSubmit={handleSubmit} className={styles.form}>

            {/* Paper Title */}
            <div className={styles.field}>
              <label className={styles.label}>Paper Title <span className={styles.optional}>(optional)</span></label>
              <input
                className={styles.input}
                type="text"
                name="paperTitle"
                placeholder="e.g. Mid-Term Exam 2024"
                value={form.paperTitle}
                onChange={handleChange}
              />
            </div>

            {/* Standard */}
            <div className={styles.field}>
              <label className={styles.label}>Standard / Grade <span className={styles.required}>*</span></label>
              <div className={styles.selectWrap}>
                <select className={styles.select} name="standard" value={form.standard} onChange={handleChange}>
                  <option value="">Select a standard</option>
                  {STANDARDS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
                <ChevronDown size={16} className={styles.selectIcon} />
              </div>
            </div>

            {/* Subject — only shown after standard is picked */}
            <div className={styles.field}>
              <label className={styles.label}>Subject <span className={styles.required}>*</span></label>
              <div className={styles.selectWrap}>
                <select
                  className={styles.select}
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  disabled={!form.standard}
                >
                  <option value="">
                    {form.standard ? 'Select a subject' : 'Select a standard first'}
                  </option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown size={16} className={styles.selectIcon} />
              </div>
            </div>

            {/* Topic */}
            <div className={styles.field}>
              <label className={styles.label}>Topic <span className={styles.required}>*</span></label>
              <input
                className={styles.input}
                type="text"
                name="topic"
                placeholder="e.g. Quadratic Equations, Newton's Laws, Photosynthesis..."
                value={form.topic}
                onChange={handleChange}
              />
            </div>

            {/* Difficulty */}
            <div className={styles.field}>
              <label className={styles.label}>Difficulty Level</label>
              <div className={styles.diffGrid}>
                {DIFFICULTIES.map(d => (
                  <button
                    key={d}
                    type="button"
                    className={`${styles.diffBtn} ${form.difficulty === d ? styles.diffActive : ''}`}
                    style={form.difficulty === d ? {
                      background: diffColors[d] + '18',
                      borderColor: diffColors[d],
                      color: diffColors[d]
                    } : {}}
                    onClick={() => setForm(f => ({ ...f, difficulty: d }))}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Per-type question counts */}
            <div className={styles.field}>
              <label className={styles.label}>
                Questions per Type
                <span className={styles.totalBadge}>
                  {totalQuestions} questions · {totalMarks} marks total
                </span>
              </label>
              <div className={styles.typeGrid}>
                {QUESTION_TYPES.map(({ key, label, desc, color }) => {
                  const count = form[key]
                  return (
                    <div
                      key={key}
                      className={`${styles.typeRow} ${count > 0 ? styles.typeRowActive : ''}`}
                      style={count > 0 ? { borderColor: color, background: color + '0d' } : {}}
                    >
                      <div className={styles.typeInfo}>
                        <div className={styles.typeDot} style={{ background: color }} />
                        <div>
                          <div className={styles.typeLabel}>{label}</div>
                          <div className={styles.typeDesc}>{desc}</div>
                        </div>
                      </div>
                      <CountStepper
                        value={count}
                        onChange={val => setCount(key, val)}
                        color={color}
                      />
                    </div>
                  )
                })}
              </div>
              {totalQuestions === 0 && (
                <p className={styles.typeWarning}>Add at least 1 question to any type</p>
              )}
            </div>

            <button type="submit" className={styles.submitBtn} disabled={loading || totalQuestions === 0}>
              {loading ? (
                <><span className="spinner" /><span>Generating with AI...</span></>
              ) : (
                <><Sparkles size={18} /><span>Generate Paper ({totalQuestions} questions)</span></>
              )}
            </button>
          </form>
        </div>

        {loading && (
          <div className={styles.loadingCard}>
            <div className={styles.loadingAnim}>
              <Brain size={40} className={styles.brainPulse} />
            </div>
            <h3>AI is thinking...</h3>
            <p>LLaMA 3 is crafting {totalQuestions} questions on <strong>{form.topic || 'your topic'}</strong>.</p>
            <div className={styles.loadingDots}><span /><span /><span /></div>
          </div>
        )}
      </div>

      {generatedPaper && !loading && (
        <div id="preview-section">
          <PaperPreview paper={generatedPaper} onNewPaper={() => setGeneratedPaper(null)} />
        </div>
      )}
    </div>
  )
}

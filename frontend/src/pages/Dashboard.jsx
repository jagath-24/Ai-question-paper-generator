import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { papersAPI } from '../services/api'
import { Brain, FileText, History, Sparkles, TrendingUp, Clock } from 'lucide-react'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ total: 0, recent: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    papersAPI.getHistory()
      .then(res => {
        const papers = res.data.data || []
        setStats({ total: papers.length, recent: papers.slice(0, 3) })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const difficultyColor = d => {
    if (d === 'EASY') return '#10b981'
    if (d === 'MEDIUM') return '#f59e0b'
    return '#ef4444'
  }

  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroIcon}><Brain size={32} /></div>
          <div>
            <h1 className={styles.heroTitle}>
              Hello, {user?.fullName || user?.username}! 👋
            </h1>
            <p className={styles.heroSubtitle}>
              Generate AI-powered question papers in seconds with LLaMA 3
            </p>
          </div>
        </div>
        <button className={styles.heroBtn} onClick={() => navigate('/generate')}>
          <Sparkles size={18} />
          Generate New Paper
        </button>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#e0e7ff', color: '#6366f1' }}>
            <FileText size={22} />
          </div>
          <div>
            <div className={styles.statValue}>{loading ? '—' : stats.total}</div>
            <div className={styles.statLabel}>Papers Generated</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#d1fae5', color: '#10b981' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <div className={styles.statValue}>3</div>
            <div className={styles.statLabel}>Question Types</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <Brain size={22} />
          </div>
          <div>
            <div className={styles.statValue}>LLaMA 3</div>
            <div className={styles.statLabel}>AI Model</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Quick Actions</h2>
        <div className={styles.actionsGrid}>
          <button className={styles.actionCard} onClick={() => navigate('/generate')}>
            <div className={styles.actionIcon} style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
              <Sparkles size={24} />
            </div>
            <div className={styles.actionLabel}>Generate Paper</div>
            <div className={styles.actionDesc}>Create a new AI-powered question paper</div>
          </button>
          <button className={styles.actionCard} onClick={() => navigate('/history')}>
            <div className={styles.actionIcon} style={{ background: 'linear-gradient(135deg,#0ea5e9,#06b6d4)' }}>
              <History size={24} />
            </div>
            <div className={styles.actionLabel}>View History</div>
            <div className={styles.actionDesc}>Browse all your generated papers</div>
          </button>
        </div>
      </div>

      {/* Recent Papers */}
      {!loading && stats.recent.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Papers</h2>
            <button className={styles.viewAll} onClick={() => navigate('/history')}>
              View all →
            </button>
          </div>
          <div className={styles.recentList}>
            {stats.recent.map(paper => (
              <div
                key={paper.id}
                className={styles.recentCard}
                onClick={() => navigate(`/paper/${paper.id}`)}
              >
                <div className={styles.recentIcon}>
                  <FileText size={18} />
                </div>
                <div className={styles.recentInfo}>
                  <div className={styles.recentTitle}>{paper.paperTitle}</div>
                  <div className={styles.recentMeta}>
                    {paper.subject} · {paper.topic} · {paper.questionCount} questions
                  </div>
                </div>
                <div className={styles.recentRight}>
                  <span
                    className={styles.diffBadge}
                    style={{ background: difficultyColor(paper.difficulty) + '20', color: difficultyColor(paper.difficulty) }}
                  >
                    {paper.difficulty}
                  </span>
                  <div className={styles.recentDate}>
                    <Clock size={12} />
                    {new Date(paper.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

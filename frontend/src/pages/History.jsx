import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { papersAPI } from '../services/api'
import toast from 'react-hot-toast'
import { History as HistoryIcon, FileText, Trash2, Eye, Download, Search, Clock } from 'lucide-react'
import { downloadPaperAsPDF } from '../services/pdfService'
import styles from './History.module.css'

const diffColor = d => {
  if (d === 'EASY') return { bg: '#d1fae5', color: '#10b981' }
  if (d === 'MEDIUM') return { bg: '#fef3c7', color: '#f59e0b' }
  return { bg: '#fee2e2', color: '#ef4444' }
}

export default function History() {
  const navigate = useNavigate()
  const [papers, setPapers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    papersAPI.getHistory()
      .then(res => {
        const data = res.data.data || []
        setPapers(data)
        setFiltered(data)
      })
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(
      papers.filter(p =>
        p.paperTitle?.toLowerCase().includes(q) ||
        p.subject?.toLowerCase().includes(q) ||
        p.topic?.toLowerCase().includes(q)
      )
    )
  }, [search, papers])

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this paper?')) return
    setDeletingId(id)
    try {
      await papersAPI.delete(id)
      setPapers(p => p.filter(x => x.id !== id))
      toast.success('Paper deleted')
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeletingId(null)
    }
  }

  const handleDownload = async (paper, e) => {
    e.stopPropagation()
    try {
      // Need full paper with questions
      const res = await papersAPI.getById(paper.id)
      downloadPaperAsPDF(res.data.data)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('Failed to download PDF')
    }
  }

  if (loading) return (
    <div className={styles.loading}>
      <div className="spinner spinner-dark" style={{ width: 32, height: 32, borderWidth: 3 }} />
      <span>Loading history...</span>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>
            <HistoryIcon size={22} /> Paper History
          </h1>
          <p className={styles.pageSubtitle}>
            {papers.length} paper{papers.length !== 1 ? 's' : ''} generated
          </p>
        </div>
      </div>

      {papers.length > 0 && (
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search by title, subject, or topic..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <FileText size={48} className={styles.emptyIcon} />
          <h3>{papers.length === 0 ? 'No papers yet' : 'No results found'}</h3>
          <p>
            {papers.length === 0
              ? 'Generate your first AI question paper to see it here.'
              : 'Try a different search term.'}
          </p>
          {papers.length === 0 && (
            <button className={styles.generateBtn} onClick={() => navigate('/generate')}>
              Generate Paper
            </button>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(paper => {
            const dc = diffColor(paper.difficulty)
            return (
              <div
                key={paper.id}
                className={styles.card}
                onClick={() => navigate(`/paper/${paper.id}`)}
              >
                <div className={styles.cardTop}>
                  <div className={styles.cardIcon}>
                    <FileText size={20} />
                  </div>
                  <div className={styles.cardBadges}>
                    <span className={styles.diffBadge} style={{ background: dc.bg, color: dc.color }}>
                      {paper.difficulty}
                    </span>
                  </div>
                </div>

                <div className={styles.cardTitle}>{paper.paperTitle}</div>
                <div className={styles.cardMeta}>
                  <span>{paper.subject}</span>
                  <span className={styles.sep}>·</span>
                  <span>{paper.topic}</span>
                </div>

                <div className={styles.cardStats}>
                  <span className={styles.cardStat}>{paper.questionCount} questions</span>
                  <span className={styles.sep}>·</span>
                  <span className={styles.cardStat}>{paper.questionTypes?.join(', ')}</span>
                </div>

                <div className={styles.cardFooter}>
                  <div className={styles.cardDate}>
                    <Clock size={12} />
                    {new Date(paper.createdAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </div>
                  <div className={styles.cardActions}>
                    <button
                      className={styles.iconBtn}
                      title="View"
                      onClick={e => { e.stopPropagation(); navigate(`/paper/${paper.id}`) }}
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      className={styles.iconBtn}
                      title="Download PDF"
                      onClick={e => handleDownload(paper, e)}
                    >
                      <Download size={15} />
                    </button>
                    <button
                      className={`${styles.iconBtn} ${styles.deleteBtn}`}
                      title="Delete"
                      onClick={e => handleDelete(paper.id, e)}
                      disabled={deletingId === paper.id}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

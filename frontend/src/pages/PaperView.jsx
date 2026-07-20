import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { papersAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import PaperPreview from '../components/PaperPreview'
import styles from './PaperView.module.css'

export default function PaperView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [paper, setPaper] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    papersAPI.getById(id)
      .then(res => setPaper(res.data.data))
      .catch(() => {
        toast.error('Paper not found')
        navigate('/history')
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className={styles.loading}>
      <div className="spinner spinner-dark" style={{ width: 32, height: 32, borderWidth: 3 }} />
      <span>Loading paper...</span>
    </div>
  )

  return (
    <div className={styles.page}>
      <button className={styles.backBtn} onClick={() => navigate('/history')}>
        <ArrowLeft size={16} />
        Back to History
      </button>
      {paper && <PaperPreview paper={paper} />}
    </div>
  )
}

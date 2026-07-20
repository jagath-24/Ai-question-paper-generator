import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export function downloadPaperAsPDF(paper) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 15

  // Header background
  doc.setFillColor(99, 102, 241)
  doc.rect(0, 0, pageWidth, 38, 'F')

  // Title
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(paper.paperTitle || 'Question Paper', pageWidth / 2, 16, { align: 'center' })

  // Subtitle
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `Subject: ${paper.subject}  |  Topic: ${paper.topic}  |  Difficulty: ${paper.difficulty}`,
    pageWidth / 2, 26, { align: 'center' }
  )
  doc.text(
    `Total Questions: ${paper.questionCount}  |  Types: ${paper.questionTypes?.join(', ')}`,
    pageWidth / 2, 33, { align: 'center' }
  )

  // Reset color
  doc.setTextColor(15, 23, 42)

  let y = 48

  // Instructions box
  doc.setFillColor(240, 242, 255)
  doc.setDrawColor(99, 102, 241)
  doc.roundedRect(margin, y, pageWidth - margin * 2, 18, 3, 3, 'FD')
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Instructions:', margin + 4, y + 6)
  doc.setFont('helvetica', 'normal')
  doc.text('• Answer all questions  • MCQ: 1 mark each  • Short Answer: 3-5 marks  • Long Answer: 8-10 marks', margin + 4, y + 13)
  y += 24

  const mcq = paper.questions?.filter(q => q.type === 'MCQ') || []
  const short = paper.questions?.filter(q => q.type === 'SHORT') || []
  const long = paper.questions?.filter(q => q.type === 'LONG') || []

  const renderSection = (questions, sectionTitle, color) => {
    if (questions.length === 0) return

    // Section header
    doc.setFillColor(...color)
    doc.rect(margin, y, pageWidth - margin * 2, 8, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(sectionTitle, margin + 4, y + 5.5)
    doc.setTextColor(15, 23, 42)
    y += 12

    questions.forEach((q, idx) => {
      // Check page break
      if (y > 265) { doc.addPage(); y = 15 }

      // Question number + text
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      const qLabel = `Q${q.number}.`
      doc.text(qLabel, margin, y)

      doc.setFont('helvetica', 'normal')
      const qText = doc.splitTextToSize(q.question, pageWidth - margin * 2 - 12)
      doc.text(qText, margin + 10, y)
      y += qText.length * 5 + 2

      // MCQ options
      if (q.type === 'MCQ' && q.options?.length > 0) {
        q.options.forEach(opt => {
          if (y > 270) { doc.addPage(); y = 15 }
          doc.setFontSize(9.5)
          doc.text(`    ${opt}`, margin + 10, y)
          y += 5
        })
      }

      // Marks badge
      doc.setFillColor(240, 242, 255)
      doc.setDrawColor(99, 102, 241)
      doc.roundedRect(pageWidth - margin - 22, y - 4, 22, 6, 2, 2, 'FD')
      doc.setFontSize(8)
      doc.setTextColor(99, 102, 241)
      doc.setFont('helvetica', 'bold')
      doc.text(`[${q.marks} mark${q.marks > 1 ? 's' : ''}]`, pageWidth - margin - 11, y, { align: 'center' })
      doc.setTextColor(15, 23, 42)

      y += 6

      // Answer line(s) for non-MCQ
      if (q.type === 'SHORT') {
        doc.setDrawColor(200, 200, 200)
        for (let i = 0; i < 3; i++) {
          if (y > 270) { doc.addPage(); y = 15 }
          doc.line(margin, y, pageWidth - margin, y)
          y += 6
        }
      } else if (q.type === 'LONG') {
        doc.setDrawColor(200, 200, 200)
        for (let i = 0; i < 6; i++) {
          if (y > 270) { doc.addPage(); y = 15 }
          doc.line(margin, y, pageWidth - margin, y)
          y += 6
        }
      }

      y += 4
    })
    y += 4
  }

  if (mcq.length > 0) renderSection(mcq, 'Section A — Multiple Choice Questions', [79, 70, 229])
  if (short.length > 0) renderSection(short, 'Section B — Short Answer Questions', [14, 165, 233])
  if (long.length > 0) renderSection(long, 'Section C — Long Answer Questions', [16, 185, 129])

  // Answer Key on new page
  doc.addPage()
  doc.setFillColor(99, 102, 241)
  doc.rect(0, 0, pageWidth, 20, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('Answer Key', pageWidth / 2, 13, { align: 'center' })
  doc.setTextColor(15, 23, 42)

  y = 28
  paper.questions?.forEach(q => {
    if (y > 270) { doc.addPage(); y = 15 }
    doc.setFontSize(9.5)
    doc.setFont('helvetica', 'bold')
    doc.text(`Q${q.number} [${q.type}]:`, margin, y)
    doc.setFont('helvetica', 'normal')
    const ansText = doc.splitTextToSize(q.answer || 'N/A', pageWidth - margin * 2 - 30)
    doc.text(ansText, margin + 28, y)
    y += ansText.length * 5 + 3
  })

  // Footer on all pages
  const totalPages = doc.internal.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(148, 163, 184)
    doc.text(
      `Generated by AI Question Paper Generator  |  Page ${i} of ${totalPages}`,
      pageWidth / 2, 292, { align: 'center' }
    )
  }

  const filename = (paper.paperTitle || 'question-paper').replace(/\s+/g, '_').toLowerCase()
  doc.save(`${filename}.pdf`)
}

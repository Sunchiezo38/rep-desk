export interface ReportOptions {
  studentName: string
  teacherName: string
  teacherContact: string
  brandColor: string
  period: string
  lessons: { title: string; date: string; duration: number; topics: string[] }[]
  quizAccuracy?: number
  strengths?: string[]
  improvements?: string[]
  homework?: { title: string; problemCount: number; completedCount?: number }
  resources?: { name: string; url: string }[]
}

const DEFAULT_RESOURCES = [
  { name: 'Khan Academy (русский)', url: 'https://ru.khanacademy.org/' },
  { name: '3Blue1Brown (YouTube)', url: 'https://www.youtube.com/@3blue1brown' },
  { name: 'Математика — Pair of Socks', url: 'https://www.youtube.com/@mathpairofsoucks' },
]

export function generateParentReportHTML(options: ReportOptions): string {
  const {
    studentName,
    teacherName,
    teacherContact,
    brandColor,
    period,
    lessons,
    quizAccuracy,
    strengths,
    improvements,
  } = options

  const totalLessons = lessons.length
  const totalMinutes = lessons.reduce((s, l) => s + l.duration, 0)
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10

  // Collect unique topics
  const allTopics = [...new Set(lessons.flatMap(l => l.topics))]

  // Lessons table rows
  const lessonRows = lessons
    .map(
      (l, i) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#475569;">${i + 1}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#1e293b;font-weight:500;">${escapeHtml(l.title)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#475569;">${escapeHtml(l.date)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#475569;">${l.duration} мин</td>
      </tr>`
    )
    .join('')

  const quizSection =
    quizAccuracy != null
      ? `<div style="flex:1;background:#f8fafc;border-radius:10px;padding:16px 12px;text-align:center;">
           <div style="font-size:28px;font-weight:700;color:${brandColor};">${quizAccuracy}%</div>
           <div style="font-size:11px;color:#64748b;margin-top:4px;">точность тестов</div>
         </div>`
      : ''

  const strengthsList = (strengths ?? [])
    .map(s => `<li style="margin-bottom:6px;font-size:13px;color:#1e293b;">${escapeHtml(s)}</li>`)
    .join('')

  const improvementsList = (improvements ?? [])
    .map(s => `<li style="margin-bottom:6px;font-size:13px;color:#1e293b;">${escapeHtml(s)}</li>`)
    .join('')

  const topicsList = allTopics
    .map(t => `<li style="margin-bottom:4px;font-size:13px;color:#1e293b;">${escapeHtml(t)}</li>`)
    .join('')

  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Отчёт для родителей — ${escapeHtml(studentName)}</title>
<style>
  @page { margin: 20mm; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .no-print { display: none !important; }
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
    max-width: 700px;
    margin: 0 auto;
    padding: 40px 30px;
    color: #1e293b;
    background: #ffffff;
    line-height: 1.6;
  }
  h2 {
    font-size: 15px;
    font-weight: 600;
    color: ${brandColor};
    margin: 28px 0 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  th {
    text-align: left;
    padding: 8px 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #64748b;
    border-bottom: 2px solid ${brandColor};
  }
</style>
</head>
<body>

<!-- Header -->
<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid ${brandColor};padding-bottom:16px;margin-bottom:24px;">
  <div>
    <h1 style="font-size:20px;margin:0;color:${brandColor};font-weight:700;">${escapeHtml(teacherName)}</h1>
    <p style="font-size:12px;color:#64748b;margin:4px 0 0;">${escapeHtml(teacherContact)}</p>
  </div>
  <div style="text-align:right;">
    <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Период</div>
    <div style="font-size:13px;color:#475569;font-weight:500;">${escapeHtml(period)}</div>
  </div>
</div>

<!-- Greeting -->
<p style="font-size:14px;color:#334155;margin-bottom:20px;line-height:1.7;">
  Уважаемые родители, направляю отчёт о занятиях <strong>${escapeHtml(studentName)}</strong> за период <em>${escapeHtml(period)}</em>.
  Ниже представлена информация об успеваемости, пройденных темах и рекомендациях.
</p>

<!-- Metrics Cards -->
<div style="display:flex;gap:12px;margin:20px 0;">
  <div style="flex:1;background:#f8fafc;border-radius:10px;padding:16px 12px;text-align:center;">
    <div style="font-size:28px;font-weight:700;color:${brandColor};">${totalLessons}</div>
    <div style="font-size:11px;color:#64748b;margin-top:4px;">уроков проведено</div>
  </div>
  <div style="flex:1;background:#f8fafc;border-radius:10px;padding:16px 12px;text-align:center;">
    <div style="font-size:28px;font-weight:700;color:${brandColor};">${totalHours}ч</div>
    <div style="font-size:11px;color:#64748b;margin-top:4px;">часов занятий</div>
  </div>
  ${quizSection}
</div>

<!-- Lessons Table -->
${totalLessons > 0 ? `
<h2>Проведённые занятия</h2>
<table>
  <thead>
    <tr>
      <th style="width:40px;">№</th>
      <th>Тема</th>
      <th style="width:100px;">Дата</th>
      <th style="width:80px;">Время</th>
    </tr>
  </thead>
  <tbody>
    ${lessonRows}
  </tbody>
</table>
` : ''}

<!-- Topics -->
${allTopics.length > 0 ? `
<h2>Изученные темы</h2>
<ul style="padding-left:20px;">
  ${topicsList}
</ul>
` : ''}

<!-- Strengths -->
${strengthsList ? `
<h2>Сильные стороны</h2>
<ul style="padding-left:20px;list-style-type:none;">
  ${(strengths ?? []).map(s => `<li style="margin-bottom:6px;font-size:13px;color:#1e293b;">&#10004; ${escapeHtml(s)}</li>`).join('')}
</ul>
` : ''}

<!-- Improvements -->
${improvementsList ? `
<h2>Зоны развития</h2>
<ul style="padding-left:20px;list-style-type:none;">
  ${(improvements ?? []).map(s => `<li style="margin-bottom:6px;font-size:13px;color:#1e293b;">&#9679; ${escapeHtml(s)}</li>`).join('')}
</ul>
` : ''}

<!-- Homework -->
${options.homework ? `
<h2>Домашнее задание</h2>
<div style="background:#f8fafc;border-radius:10px;padding:16px;border-left:3px solid ${brandColor};">
  <p style="font-size:14px;font-weight:600;color:#1e293b;margin-bottom:6px;">${escapeHtml(options.homework.title)}</p>
  <p style="font-size:13px;color:#475569;">
    Задач: <strong>${options.homework.problemCount}</strong>${options.homework.completedCount != null ? ` &middot; Выполнено: <strong>${options.homework.completedCount}</strong> из ${options.homework.problemCount}` : ''}
  </p>
</div>
` : ''}

<!-- Resources -->
${(() => {
  const res = options.resources ?? DEFAULT_RESOURCES
  return `
<h2>Рекомендуемые ресурсы</h2>
<ul style="padding-left:20px;">
  ${res.map(r => `<li style="margin-bottom:6px;font-size:13px;"><a href="${escapeHtml(r.url)}" style="color:${brandColor};text-decoration:none;">${escapeHtml(r.name)}</a></li>`).join('')}
</ul>`
})()}

<!-- Footer -->
<div style="margin-top:36px;border-top:1px solid #e2e8f0;padding-top:16px;text-align:center;">
  <p style="font-size:12px;color:#94a3b8;">
    ${escapeHtml(teacherName)} &middot; Rep Desk &middot; ${new Date().getFullYear()}
  </p>
  <p style="font-size:10px;color:#cbd5e1;margin-top:4px;">
    Отчёт сформирован автоматически
  </p>
</div>

</body>
</html>`
}

export function generateWhatsAppReport(options: ReportOptions): string {
  const { studentName, period, lessons, quizAccuracy, strengths, improvements, teacherName } = options

  const totalLessons = lessons.length
  const totalMinutes = lessons.reduce((s, l) => s + l.duration, 0)
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10
  const allTopics = [...new Set(lessons.flatMap(l => l.topics))]

  let text = `📊 Отчёт: ${studentName}\n`
  text += `📅 Период: ${period}\n\n`
  text += `📚 Уроков: ${totalLessons}\n`
  text += `⏱ Часов: ${totalHours}\n`

  if (quizAccuracy != null) {
    text += `🎯 Точность тестов: ${quizAccuracy}%\n`
  }

  if (allTopics.length > 0) {
    text += `\n📝 Темы:\n`
    for (const t of allTopics) {
      text += `  • ${t}\n`
    }
  }

  if (strengths && strengths.length > 0) {
    text += `\n✅ Сильные стороны:\n`
    for (const s of strengths) {
      text += `  • ${s}\n`
    }
  }

  if (improvements && improvements.length > 0) {
    text += `\n💡 Зоны развития:\n`
    for (const imp of improvements) {
      text += `  • ${imp}\n`
    }
  }

  text += `\n— ${teacherName}`
  return text
}

export function generateTelegramReport(options: ReportOptions): string {
  const { studentName, period, lessons, quizAccuracy, strengths, improvements, teacherName, homework } = options

  const totalLessons = lessons.length
  const totalMinutes = lessons.reduce((s, l) => s + l.duration, 0)
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10
  const allTopics = [...new Set(lessons.flatMap(l => l.topics))]

  let text = `📊 <b>Отчёт: ${escapeHtml(studentName)}</b>\n`
  text += `📅 <i>Период: ${escapeHtml(period)}</i>\n\n`
  text += `📚 Уроков: <b>${totalLessons}</b>\n`
  text += `⏱ Часов: <b>${totalHours}</b>\n`

  if (quizAccuracy != null) {
    text += `🎯 Точность тестов: <b>${quizAccuracy}%</b>\n`
  }

  if (allTopics.length > 0) {
    text += `\n📝 <b>Темы:</b>\n`
    for (const t of allTopics) {
      text += `  • ${escapeHtml(t)}\n`
    }
  }

  if (strengths && strengths.length > 0) {
    text += `\n✅ <b>Сильные стороны:</b>\n`
    for (const s of strengths) {
      text += `  • ${escapeHtml(s)}\n`
    }
  }

  if (improvements && improvements.length > 0) {
    text += `\n💡 <b>Зоны развития:</b>\n`
    for (const imp of improvements) {
      text += `  • ${escapeHtml(imp)}\n`
    }
  }

  if (homework) {
    text += `\n📝 <b>Домашнее задание:</b> ${escapeHtml(homework.title)} (${homework.problemCount} задач)\n`
  }

  text += `\n— <i>${escapeHtml(teacherName)}</i>`
  return text
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

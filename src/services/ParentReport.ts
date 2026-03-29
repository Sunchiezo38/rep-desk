import { loadProfile } from '../app/ProfilePage'
import { loadMetrics } from '../board/analytics/LessonAnalytics'
import type { LessonManager } from '../app/LessonManager'

export function generateParentReport(lessonManager: LessonManager, studentName: string): { html: string; whatsapp: string } {
  const profile = loadProfile()
  const lessons = lessonManager.getLessons().filter(l => l.status === 'completed')
  const allMetrics = lessons.map(l => loadMetrics(l.id)).filter(Boolean)

  const totalLessons = allMetrics.length
  const totalMinutes = allMetrics.reduce((s, m) => s + (m?.duration_minutes ?? 0), 0)
  const totalFormulas = allMetrics.reduce((s, m) => s + (m?.total_formulas ?? 0), 0)
  const brandColor = profile.brandColor || '#3b82f6'

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
body{font-family:'Segoe UI',sans-serif;max-width:650px;margin:0 auto;padding:30px;color:#1a1a1a}
.header{display:flex;justify-content:space-between;border-bottom:3px solid ${brandColor};padding-bottom:12px;margin-bottom:20px}
.header h1{font-size:18px;margin:0;color:${brandColor}}
.header p{font-size:12px;color:#666;margin:4px 0 0}
.metrics{display:flex;gap:12px;margin:16px 0}
.metric{flex:1;background:#f8fafc;border-radius:8px;padding:12px;text-align:center}
.metric-val{font-size:24px;font-weight:700;color:${brandColor}}
.metric-lbl{font-size:11px;color:#666}
h2{color:${brandColor};margin-top:24px}
.footer{margin-top:30px;border-top:1px solid #eee;padding-top:12px;font-size:11px;color:#999;text-align:center}
</style></head><body>
<div class="header"><div><h1>${profile.name || 'Преподаватель'}</h1><p>${profile.contact || ''}</p></div></div>
<p>Здравствуйте! Отчёт о занятиях ${studentName || 'ученика'}.</p>
<div class="metrics">
<div class="metric"><div class="metric-val">${totalLessons}</div><div class="metric-lbl">уроков</div></div>
<div class="metric"><div class="metric-val">${Math.round(totalMinutes/60*10)/10}ч</div><div class="metric-lbl">занятий</div></div>
<div class="metric"><div class="metric-val">${totalFormulas}</div><div class="metric-lbl">формул</div></div>
</div>
<h2>Рекомендации</h2>
<p>${totalFormulas > 10 ? '✅ Активная работа с формулами' : '💡 Рекомендую больше практики с формулами'}</p>
<p>${totalLessons > 5 ? '🏆 Стабильные занятия' : '📚 Рекомендую увеличить частоту занятий'}</p>
<div class="footer">${profile.name || 'Преподаватель'} · Rep Desk · ${new Date().getFullYear()}</div>
</body></html>`

  const whatsapp = `📚 Отчёт: ${studentName}\n\n✏️ Уроков: ${totalLessons}\n⏱ Часов: ${Math.round(totalMinutes/60*10)/10}\n🔢 Формул: ${totalFormulas}\n\n${profile.name || 'Преподаватель'}`

  return { html, whatsapp }
}

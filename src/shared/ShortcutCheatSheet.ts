export function openCheatSheet(): void {
  const shortcuts = [
    { category: 'Инструменты', items: [
      { key: 'V', desc: 'Указатель' }, { key: 'B', desc: 'Карандаш' },
      { key: 'H', desc: 'Маркер' }, { key: 'E', desc: 'Ластик' },
      { key: 'T', desc: 'Текст' }, { key: 'F', desc: 'Формула LaTeX' },
      { key: 'L', desc: 'Линия' }, { key: 'A', desc: 'Стрелка' },
      { key: 'C', desc: 'Круг' }, { key: 'R', desc: 'Прямоугольник' },
      { key: 'G', desc: 'График' }, { key: 'I', desc: 'Изображение' },
    ]},
    { category: 'Навигация', items: [
      { key: 'Space', desc: 'Рука (pan)' }, { key: 'N', desc: 'Новая страница' },
      { key: '← →', desc: 'Переключить страницу' }, { key: '?', desc: 'Горячие клавиши' },
      { key: 'Ctrl+K', desc: 'Палитра команд' },
    ]},
    { category: 'Действия', items: [
      { key: 'Ctrl+Z', desc: 'Отменить' }, { key: 'Ctrl+Y', desc: 'Повторить' },
      { key: 'Ctrl+S', desc: 'Сохранить' }, { key: 'Ctrl+C', desc: 'Копировать' },
      { key: 'Ctrl+V', desc: 'Вставить' }, { key: 'Ctrl+D', desc: 'Дублировать' },
      { key: 'Delete', desc: 'Удалить выбранное' }, { key: 'Escape', desc: 'Снять выделение' },
    ]},
    { category: 'Масштаб', items: [
      { key: 'Ctrl+0', desc: 'Сброс 100%' }, { key: 'Ctrl++', desc: 'Увеличить' },
      { key: 'Ctrl+-', desc: 'Уменьшить' }, { key: 'Ctrl+Scroll', desc: 'Зум к курсору' },
    ]},
    { category: 'Рисование', items: [
      { key: 'Shift', desc: 'Snap 45° / квадрат' }, { key: 'Ctrl', desc: 'Snap к сетке' },
    ]},
  ]

  let html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Rep Desk — Горячие клавиши</title>
<style>
  body{font-family:'Segoe UI',sans-serif;columns:2;column-gap:30px;padding:20px;color:#1a1a1a}
  h1{font-size:18px;text-align:center;column-span:all;margin-bottom:16px}
  h2{font-size:13px;color:#3b82f6;border-bottom:1px solid #e2e8f0;margin:12px 0 6px;padding-bottom:3px}
  .row{display:flex;justify-content:space-between;padding:2px 0;font-size:11px}
  .key{background:#f1f5f9;padding:1px 6px;border-radius:3px;font-family:monospace;font-size:10px;white-space:nowrap}
  @media print{body{font-size:10px}}
</style></head><body>\n`
  html += `<h1>Rep Desk — Горячие клавиши</h1>\n`

  for (const cat of shortcuts) {
    html += `<h2>${cat.category}</h2>\n`
    for (const item of cat.items) {
      html += `<div class="row"><span>${item.desc}</span><span class="key">${item.key}</span></div>\n`
    }
  }

  html += `</body></html>`

  const w = window.open('', '_blank')
  if (w) {
    w.document.write(html)
    w.document.close()
    w.print()
  }
}

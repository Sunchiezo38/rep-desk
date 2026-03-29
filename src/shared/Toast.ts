const COLORS = {
  success: { bg: '#059669', text: '#ffffff' },
  error: { bg: '#dc2626', text: '#ffffff' },
  info: { bg: '#2563eb', text: '#ffffff' },
}

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  const el = document.createElement('div')
  const colors = COLORS[type]
  el.textContent = message
  el.style.cssText = `
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 10000;
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-family: sans-serif;
    color: ${colors.text};
    background: ${colors.bg};
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    opacity: 0;
    transform: translateY(-8px);
    transition: opacity 0.2s, transform 0.2s;
    pointer-events: none;
  `
  document.body.appendChild(el)

  // Animate in
  requestAnimationFrame(() => {
    el.style.opacity = '1'
    el.style.transform = 'translateY(0)'
  })

  // Auto-remove after 3s
  setTimeout(() => {
    el.style.opacity = '0'
    el.style.transform = 'translateY(-8px)'
    setTimeout(() => el.remove(), 200)
  }, 3000)
}

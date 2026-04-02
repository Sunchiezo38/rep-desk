const COLORS = {
  success: { bg: '#059669', icon: '✓' },
  error: { bg: '#dc2626', icon: '✕' },
  info: { bg: '#2563eb', icon: 'ℹ' },
}

const MAX_TOASTS = 3
let activeToasts: HTMLDivElement[] = []

function repositionToasts() {
  let offset = 16
  for (const toast of activeToasts) {
    toast.style.top = `${offset}px`
    offset += toast.offsetHeight + 8
  }
}

function removeToast(el: HTMLDivElement) {
  el.style.opacity = '0'
  el.style.transform = 'translateX(20px)'
  setTimeout(() => {
    el.remove()
    activeToasts = activeToasts.filter(t => t !== el)
    repositionToasts()
  }, 250)
}

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  // Evict oldest if at max
  while (activeToasts.length >= MAX_TOASTS) {
    const oldest = activeToasts.shift()
    if (oldest) { oldest.remove() }
  }

  const { bg, icon } = COLORS[type]

  const el = document.createElement('div')
  el.style.cssText = `
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 10000;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 10px;
    font-size: 13px;
    font-family: 'Segoe UI', system-ui, sans-serif;
    color: #fff;
    background: ${bg};
    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
    opacity: 0;
    transform: translateX(20px);
    transition: opacity 0.25s ease, transform 0.25s ease, top 0.25s ease;
    pointer-events: auto;
    cursor: pointer;
    max-width: 360px;
    backdrop-filter: blur(8px);
  `

  const iconEl = document.createElement('span')
  iconEl.textContent = icon
  iconEl.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    font-size: 11px;
    flex-shrink: 0;
  `

  const textEl = document.createElement('span')
  textEl.textContent = message

  el.appendChild(iconEl)
  el.appendChild(textEl)
  document.body.appendChild(el)
  activeToasts.push(el)

  // Click to dismiss
  el.addEventListener('click', () => removeToast(el))

  // Reposition all toasts
  repositionToasts()

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.style.opacity = '1'
      el.style.transform = 'translateX(0)'
    })
  })

  // Auto-remove after 3s
  setTimeout(() => {
    if (activeToasts.includes(el)) removeToast(el)
  }, 3000)
}

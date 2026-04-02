export function formatForTelegram(text: string): string {
  // Convert markdown-like to Telegram HTML
  return text
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.*?)\*/g, '<i>$1</i>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
}

export function getTelegramShareUrl(text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(' ')}&text=${encodeURIComponent(text)}`
}

export function openTelegramShare(text: string): void {
  window.open(getTelegramShareUrl(text), '_blank', 'width=550,height=450')
}

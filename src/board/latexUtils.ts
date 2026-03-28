import katex from 'katex'
import { toPng } from 'html-to-image'

export async function renderLatexToImage(
  latex: string,
): Promise<{ dataUrl: string; width: number; height: number }> {
  const html = katex.renderToString(latex, {
    throwOnError: false,
    displayMode: true,
  })

  // Element MUST be in DOM for measurement and rendering
  const container = document.createElement('div')
  container.style.position = 'absolute'
  container.style.left = '-9999px'
  container.style.top = '-9999px'
  container.style.fontSize = '20px'
  container.style.padding = '8px'
  container.style.background = 'white'
  container.innerHTML = html
  document.body.appendChild(container)

  // Wait for render + fonts
  await new Promise(r => setTimeout(r, 100))
  await document.fonts.ready

  const rect = container.getBoundingClientRect()
  const width = Math.ceil(rect.width)
  const height = Math.ceil(rect.height)

  let dataUrl: string

  try {
    // Primary: html-to-image (handles fonts, cross-browser)
    dataUrl = await toPng(container, { pixelRatio: 2 })
  } catch (e1) {
    console.warn('toPng failed, trying SVG foreignObject:', e1)
    try {
      dataUrl = await svgFallback(html, width, height)
    } catch (e2) {
      console.warn('SVG fallback failed, using plain text:', e2)
      // Last resort: draw raw LaTeX string on canvas
      const c = document.createElement('canvas')
      c.width = width * 2
      c.height = height * 2
      const ctx = c.getContext('2d')!
      ctx.scale(2, 2)
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = '#333'
      ctx.font = '16px serif'
      ctx.fillText(latex, 8, height / 2 + 5)
      dataUrl = c.toDataURL('image/png')
    }
  } finally {
    document.body.removeChild(container)
  }

  return { dataUrl, width, height }
}

async function svgFallback(
  html: string,
  width: number,
  height: number,
): Promise<string> {
  const svgData = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <foreignObject width="100%" height="100%">
      <div xmlns="http://www.w3.org/1999/xhtml" style="font-size:20px;padding:8px;background:white">
        ${html}
      </div>
    </foreignObject>
  </svg>`

  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const img = new Image()
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = reject
    img.src = url
  })

  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  ctx.drawImage(img, 0, 0, width, height)
  URL.revokeObjectURL(url)

  return canvas.toDataURL('image/png')
}

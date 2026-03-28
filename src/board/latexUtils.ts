import katex from 'katex'
import { toPng } from 'html-to-image'

export async function renderLatexToImage(
  latex: string,
): Promise<{ dataUrl: string; width: number; height: number }> {
  const html = katex.renderToString(latex, {
    throwOnError: false,
    displayMode: true,
  })

  const container = document.createElement('div')
  container.innerHTML = html
  container.style.cssText =
    'position:absolute;left:-9999px;top:-9999px;font-size:24px;padding:4px 8px;background:white'
  document.body.appendChild(container)

  await document.fonts.ready

  const rect = container.getBoundingClientRect()
  const width = Math.ceil(rect.width)
  const height = Math.ceil(rect.height)

  try {
    const dataUrl = await toPng(container, { pixelRatio: 2 })
    return { dataUrl, width, height }
  } finally {
    document.body.removeChild(container)
  }
}

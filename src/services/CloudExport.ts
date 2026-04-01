export interface ExportData {
  type: 'png' | 'json' | 'html' | 'markdown'
  filename: string
  content: Blob | string
}

export interface CloudExporter {
  name: string
  icon: string
  available: boolean
  export(data: ExportData): Promise<string>
}

export const localExporter: CloudExporter = {
  name: 'Скачать',
  icon: '📥',
  available: true,
  async export(data: ExportData): Promise<string> {
    const blob = data.content instanceof Blob
      ? data.content
      : new Blob([data.content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = data.filename
    a.click()
    URL.revokeObjectURL(url)
    return 'downloaded'
  },
}

export const googleDriveExporter: CloudExporter = {
  name: 'Google Drive',
  icon: '📁',
  available: false,
  async export(_data: ExportData): Promise<string> {
    throw new Error('Google Drive integration coming soon. Use local download.')
  },
}

export const yandexDiskExporter: CloudExporter = {
  name: 'Yandex Disk',
  icon: '☁️',
  available: false,
  async export(_data: ExportData): Promise<string> {
    throw new Error('Yandex Disk integration coming soon. Use local download.')
  },
}

export const EXPORTERS: CloudExporter[] = [localExporter, googleDriveExporter, yandexDiskExporter]

export async function exportTo(exporter: CloudExporter, data: ExportData): Promise<string> {
  if (!exporter.available) throw new Error(`${exporter.name} пока недоступен`)
  return exporter.export(data)
}

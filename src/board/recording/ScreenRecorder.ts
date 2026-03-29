export class ScreenRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private chunks: Blob[] = []
  private recording = false

  async start(canvasElement: HTMLCanvasElement, audioStream?: MediaStream): Promise<boolean> {
    try {
      const canvasStream = canvasElement.captureStream(15)
      const tracks = [...canvasStream.getTracks()]
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks())
      }
      const combinedStream = new MediaStream(tracks)

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm'

      this.mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 1_500_000,
      })

      this.chunks = []
      this.mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) this.chunks.push(e.data)
      }
      this.mediaRecorder.start(5000)
      this.recording = true
      return true
    } catch {
      return false
    }
  }

  stop(): Promise<Blob> {
    return new Promise(resolve => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(new Blob(this.chunks, { type: 'video/webm' }))
        return
      }
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'video/webm' })
        this.recording = false
        resolve(blob)
      }
      this.mediaRecorder.stop()
    })
  }

  isRecording(): boolean {
    return this.recording
  }

  static download(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }
}

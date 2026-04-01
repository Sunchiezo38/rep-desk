export class ScreenShare {
  private stream: MediaStream | null = null
  private recorder: MediaRecorder | null = null
  private chunks: Blob[] = []
  private _isSharing = false

  get isSharing(): boolean { return this._isSharing }

  async start(): Promise<MediaStream | null> {
    try {
      this.stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: 1280, height: 720, frameRate: 15 },
        audio: false,
      })
      this._isSharing = true

      // Auto-stop when user clicks "Stop sharing" in browser
      this.stream.getVideoTracks()[0].addEventListener('ended', () => {
        this.stop()
      })

      return this.stream
    } catch {
      return null
    }
  }

  startRecording(): boolean {
    if (!this.stream) return false
    try {
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm'
      this.recorder = new MediaRecorder(this.stream, {
        mimeType,
        videoBitsPerSecond: 1_500_000,
      })
      this.chunks = []
      this.recorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data)
      }
      this.recorder.start(1000)
      return true
    } catch {
      return false
    }
  }

  async stopRecording(): Promise<Blob | null> {
    if (!this.recorder || this.recorder.state === 'inactive') return null
    return new Promise<Blob>((resolve) => {
      this.recorder!.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'video/webm' })
        this.chunks = []
        resolve(blob)
      }
      this.recorder!.stop()
    })
  }

  stop(): void {
    this.stream?.getTracks().forEach(t => t.stop())
    this.stream = null
    this._isSharing = false
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.stop()
    }
    this.recorder = null
  }

  static download(blob: Blob, filename = 'screen_recording.webm'): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }
}

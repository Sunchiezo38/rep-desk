import type { WebSocketClient } from '../sync/WebSocketClient'

export class VoiceChat {
  private peerConnection: RTCPeerConnection | null = null
  private localStream: MediaStream | null = null
  private remoteAudio: HTMLAudioElement
  private wsClient: WebSocketClient
  private _isMuted = false

  constructor(wsClient: WebSocketClient) {
    this.wsClient = wsClient
    this.remoteAudio = document.createElement('audio')
    this.remoteAudio.autoplay = true
    document.body.appendChild(this.remoteAudio)
  }

  get isMuted(): boolean { return this._isMuted }

  async start(): Promise<boolean> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.peerConnection = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      })

      this.localStream.getTracks().forEach(track => {
        this.peerConnection!.addTrack(track, this.localStream!)
      })

      this.peerConnection.ontrack = (e) => {
        this.remoteAudio.srcObject = e.streams[0]
      }

      this.peerConnection.onicecandidate = (e) => {
        if (e.candidate) {
          this.wsClient.send({ type: 'rtc_candidate', payload: e.candidate.toJSON() })
        }
      }

      this.peerConnection.onconnectionstatechange = () => {
        // Connection state tracking (could emit events)
      }

      return true
    } catch {
      return false
    }
  }

  async createOffer(): Promise<void> {
    if (!this.peerConnection) return
    const offer = await this.peerConnection.createOffer()
    await this.peerConnection.setLocalDescription(offer)
    this.wsClient.send({ type: 'rtc_offer', payload: { sdp: offer.sdp, type: offer.type } })
  }

  async handleOffer(offer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerConnection) return
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer))
    const answer = await this.peerConnection.createAnswer()
    await this.peerConnection.setLocalDescription(answer)
    this.wsClient.send({ type: 'rtc_answer', payload: { sdp: answer.sdp, type: answer.type } })
  }

  async handleAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerConnection) return
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer))
  }

  async handleCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.peerConnection) return
    try {
      await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate))
    } catch { /* ignore late candidates */ }
  }

  toggleMute(): boolean {
    const track = this.localStream?.getAudioTracks()[0]
    if (track) {
      track.enabled = !track.enabled
      this._isMuted = !track.enabled
      return track.enabled
    }
    return false
  }

  isConnected(): boolean {
    return this.peerConnection?.connectionState === 'connected'
  }

  disconnect(): void {
    this.localStream?.getTracks().forEach(t => t.stop())
    this.peerConnection?.close()
    this.peerConnection = null
    this.localStream = null
    if (this.remoteAudio.parentNode) this.remoteAudio.remove()
  }
}

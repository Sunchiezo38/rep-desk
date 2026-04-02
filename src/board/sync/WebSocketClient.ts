import { safeParse } from '../../shared/safeParse'

export type WSStatus = 'connecting' | 'connected' | 'disconnected'

export class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private onMessage: (data: Record<string, unknown>) => void
  private onStatusChange: (status: WSStatus) => void
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10
  private pingInterval: ReturnType<typeof setInterval> | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null

  constructor(
    url: string,
    onMessage: (data: Record<string, unknown>) => void,
    onStatusChange: (status: WSStatus) => void,
  ) {
    this.url = url
    this.onMessage = onMessage
    this.onStatusChange = onStatusChange
  }

  connect() {
    this.onStatusChange('connecting')
    this.ws = new WebSocket(this.url)

    this.ws.onopen = () => {
      this.reconnectAttempts = 0
      this.onStatusChange('connected')
      this.startPing()
    }

    this.ws.onmessage = (e) => {
      const data = safeParse(e.data, null) as Record<string, unknown> | null
      if (data === null) return
      if (data.type === 'pong') return
      this.onMessage(data)
    }

    this.ws.onclose = () => {
      this.stopPing()
      this.onStatusChange('disconnected')
      this.scheduleReconnect()
    }

    this.ws.onerror = () => {
      this.ws?.close()
    }
  }

  send(data: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }

  sendBoardEvent(eventType: string, payload: unknown, pageNumber: number) {
    this.send({
      type: 'board_event',
      event_type: eventType,
      payload,
      page_number: pageNumber,
    })
  }

  sendPageSwitch(pageNumber: number) {
    this.send({ type: 'page_switch', payload: { page_number: pageNumber } })
  }

  sendPageAdd() {
    this.send({ type: 'page_add' })
  }

  private startPing() {
    this.stopPing()
    this.pingInterval = setInterval(() => {
      this.send({ type: 'ping' })
    }, 15_000)
  }

  private stopPing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
      this.pingInterval = null
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30_000)
    this.reconnectAttempts++
    this.reconnectTimer = setTimeout(() => this.connect(), delay)
  }

  disconnect() {
    this.stopPing()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.reconnectAttempts = this.maxReconnectAttempts // prevent reconnect
    this.ws?.close()
    this.ws = null
  }
}

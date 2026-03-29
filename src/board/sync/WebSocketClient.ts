export class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private onMessage: (data: unknown) => void
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10

  constructor(url: string, onMessage: (data: unknown) => void) {
    this.url = url
    this.onMessage = onMessage
  }

  connect() {
    this.ws = new WebSocket(this.url)
    this.ws.onopen = () => {
      this.reconnectAttempts = 0
    }
    this.ws.onmessage = e => {
      this.onMessage(JSON.parse(e.data))
    }
    this.ws.onclose = () => {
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

  sendBoardEvent(event: unknown) {
    this.send({ type: 'board_event', payload: event })
  }

  sendPageSwitch(pageNumber: number) {
    this.send({ type: 'page_switch', payload: { page_number: pageNumber } })
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000)
    this.reconnectAttempts++
    setTimeout(() => this.connect(), delay)
  }

  disconnect() {
    this.ws?.close()
    this.ws = null
  }
}

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, dict[str, WebSocket]] = {}

    async def connect(self, lesson_id: str, role: str, websocket: WebSocket):
        await websocket.accept()
        if lesson_id not in self.active_connections:
            self.active_connections[lesson_id] = {}
        self.active_connections[lesson_id][role] = websocket

    def disconnect(self, lesson_id: str, role: str):
        if lesson_id in self.active_connections:
            self.active_connections[lesson_id].pop(role, None)
            if not self.active_connections[lesson_id]:
                del self.active_connections[lesson_id]

    async def broadcast_to_other(self, lesson_id: str, sender_role: str, message: dict):
        conns = self.active_connections.get(lesson_id, {})
        for role, ws in conns.items():
            if role != sender_role:
                try:
                    await ws.send_json(message)
                except Exception:
                    pass


manager = ConnectionManager()

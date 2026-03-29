from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        self.rooms: dict[str, dict[str, WebSocket]] = {}

    async def connect(self, lesson_id: str, role: str, ws: WebSocket):
        await ws.accept()
        if lesson_id not in self.rooms:
            self.rooms[lesson_id] = {}
        self.rooms[lesson_id][role] = ws

    def disconnect(self, lesson_id: str, role: str):
        room = self.rooms.get(lesson_id)
        if room:
            room.pop(role, None)
            if not room:
                del self.rooms[lesson_id]

    async def send_to_other(self, lesson_id: str, sender_role: str, data: dict):
        room = self.rooms.get(lesson_id, {})
        for role, ws in room.items():
            if role != sender_role:
                try:
                    await ws.send_json(data)
                except Exception:
                    pass


manager = ConnectionManager()

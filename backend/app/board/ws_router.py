from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query

from app.auth.service import decode_token
from app.board.ws_manager import manager

router = APIRouter()


@router.websocket("/ws/lesson/{lesson_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    lesson_id: str,
    token: str = Query(default=""),
):
    # Validate token
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001, reason="Invalid token")
        return

    role = payload.get("role", "student")
    await manager.connect(lesson_id, role, websocket)

    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")

            if msg_type == "board_event":
                await manager.broadcast_to_other(lesson_id, role, data)
            elif msg_type == "page_switch":
                await manager.broadcast_to_other(lesson_id, role, data)
            elif msg_type == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        manager.disconnect(lesson_id, role)

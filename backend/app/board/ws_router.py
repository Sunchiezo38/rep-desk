from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query

from app.board.ws_manager import manager

router = APIRouter()


@router.websocket("/ws/lesson/{lesson_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    lesson_id: str,
    role: str = Query(default="student"),
):
    if role not in ("teacher", "student"):
        await websocket.close(code=4000, reason="Invalid role")
        return

    await manager.connect(lesson_id, role, websocket)

    # Notify others that a participant joined
    await manager.send_to_other(lesson_id, role, {
        "type": "participant_joined",
        "payload": {"role": role},
    })

    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")

            if msg_type == "board_event":
                await manager.send_to_other(lesson_id, role, data)
            elif msg_type == "page_switch":
                await manager.send_to_other(lesson_id, role, data)
            elif msg_type == "page_add":
                await manager.send_to_other(lesson_id, role, data)
            elif msg_type == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        manager.disconnect(lesson_id, role)
        # Notify others that a participant left
        await manager.send_to_other(lesson_id, role, {
            "type": "participant_left",
            "payload": {"role": role},
        })

from pydantic import BaseModel
from typing import Any


class BoardEventMessage(BaseModel):
    type: str = "board_event"
    payload: dict[str, Any]


class PageSwitchMessage(BaseModel):
    type: str = "page_switch"
    payload: dict[str, Any]

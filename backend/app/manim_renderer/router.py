from fastapi import APIRouter
from .service import render_scene, render_custom_latex
from .scenes import SCENE_INFO

router = APIRouter()


@router.get("/manim/scenes")
async def list_scenes():
    return {"scenes": SCENE_INFO}


@router.post("/manim/render/{scene_id}")
async def api_render_scene(scene_id: str, quality: str = "low", format: str = "gif"):
    result = await render_scene(scene_id, output_format=format, quality=quality)
    return result


@router.post("/manim/render-custom")
async def api_render_custom(body: dict):
    expressions = body.get("expressions", [])
    animation_type = body.get("animation_type", "write")
    if not expressions:
        return {"error": "expressions array required"}
    if len(expressions) > 10:
        return {"error": "max 10 expressions"}
    result = await render_custom_latex(expressions, animation_type)
    return result

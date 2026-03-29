import subprocess
import tempfile
import re
import time
import shutil
from pathlib import Path
from .scenes import SCENES

OUTPUT_DIR = Path(__file__).resolve().parent.parent.parent / "uploads" / "manim"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


async def render_scene(
    scene_id: str,
    output_format: str = "gif",
    quality: str = "low",
) -> dict:
    if scene_id not in SCENES:
        return {"error": f"Scene '{scene_id}' not found", "available": list(SCENES.keys())}

    code = SCENES[scene_id]

    match = re.search(r"class (\w+)\(Scene\)", code)
    if not match:
        return {"error": "No Scene class found"}
    class_name = match.group(1)

    quality_flag = {"low": "-ql", "medium": "-qm", "high": "-qh"}.get(quality, "-ql")

    with tempfile.TemporaryDirectory() as tmpdir:
        scene_file = Path(tmpdir) / "scene.py"
        scene_file.write_text(code)
        media_dir = Path(tmpdir) / "media"

        format_flag = ["--format", "gif"] if output_format == "gif" else []

        cmd = [
            "manim", "render", quality_flag,
            *format_flag,
            str(scene_file), class_name,
            "--media_dir", str(media_dir),
        ]

        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
        except subprocess.TimeoutExpired:
            return {"error": "Render timeout (180s)"}
        except FileNotFoundError:
            return {"error": "manim not installed. Run: pip install manim"}

        if result.returncode != 0:
            return {"error": f"Manim error: {result.stderr[:500]}"}

        ext = "gif" if output_format == "gif" else "mp4"
        found = list(media_dir.rglob(f"*.{ext}"))

        if not found:
            # Fallback: look for mp4 if gif not found
            found = list(media_dir.rglob("*.mp4"))
            ext = "mp4"

        if not found:
            return {"error": "No output file produced", "stderr": result.stderr[:300]}

        output_name = f"{scene_id}_{quality}_{int(time.time())}.{ext}"
        final_path = OUTPUT_DIR / output_name
        shutil.copy2(str(found[-1]), str(final_path))

        return {
            "status": "success",
            "url": f"/uploads/manim/{output_name}",
            "format": ext,
            "scene_id": scene_id,
            "quality": quality,
            "file_size_kb": round(final_path.stat().st_size / 1024, 1),
        }


async def render_custom_latex(
    expressions: list[str],
    animation_type: str = "write",
) -> dict:
    anim_map = {"write": "Write", "fadein": "FadeIn", "grow": "GrowFromCenter"}
    anim = anim_map.get(animation_type, "Write")

    lines = []
    prev = None
    for i, expr in enumerate(expressions):
        var = f"t{i}"
        escaped = expr.replace("\\", "\\\\").replace('"', '\\"')
        lines.append(f'        {var} = MathTex(r"{escaped}").scale(1.2)')
        if prev:
            lines.append(f"        {var}.next_to({prev}, DOWN, buff=0.6)")
        lines.append(f"        self.play({anim}({var}))")
        lines.append(f"        self.wait(0.7)")
        prev = var
    lines.append("        self.wait(1.5)")

    code = (
        "from manim import *\n\n"
        "class CustomLatex(Scene):\n"
        "    def construct(self):\n" + "\n".join(lines)
    )

    SCENES["_custom_temp"] = code
    result = await render_scene("_custom_temp", output_format="gif", quality="low")
    del SCENES["_custom_temp"]
    if result.get("scene_id") == "_custom_temp":
        result["scene_id"] = "custom"
    return result

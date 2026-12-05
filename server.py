#!/usr/bin/env python3
"""
Hikmah Stash — Local PWA Server + Live Microsoft Edge Neural TTS Streamer
Serves the offline-first PWA on http://localhost:8080 and exposes POST /api/edge-tts
for zero-API-key, zero-CORS Microsoft Edge Neural TTS audio synthesis.
"""

import asyncio
import hashlib
import mimetypes
from pathlib import Path
from aiohttp import web
import edge_tts

BASE_DIR = Path(__file__).resolve().parent
PORT = 8080

# Small in-memory LRU-like cache so repeated requests across page reloads are instant
SERVER_AUDIO_CACHE = {}
MAX_CACHE_ENTRIES = 120


async def handle_edge_tts(request: web.Request) -> web.StreamResponse:
    try:
        payload = await request.json()
    except Exception:
        return web.json_response({"error": "Invalid JSON body"}, status=400)

    text = str(payload.get("text") or "").strip()
    lang = str(payload.get("lang") or "").strip().upper()
    if lang == "AR":
        voice = str(payload.get("voice") or "ar-SA-HamedNeural").strip()
        rate = str(payload.get("rate") or "-10%").strip()
    elif lang == "SW":
        voice = str(payload.get("voice") or "sw-TZ-DaudiNeural").strip()
        rate = str(payload.get("rate") or "-6%").strip()
    else:
        voice = str(payload.get("voice") or "en-US-AndrewMultilingualNeural").strip()
        rate = str(payload.get("rate") or ("-10%" if voice.startswith("ar-") else "-6%")).strip()

    if not text:
        return web.json_response({"error": "Missing text"}, status=400)

    cache_key = hashlib.sha256(f"{voice}|{rate}|{text}".encode("utf-8")).hexdigest()
    cached_bytes = SERVER_AUDIO_CACHE.get(cache_key)
    if cached_bytes:
        return web.Response(
            body=cached_bytes,
            content_type="audio/mpeg",
            headers={"Cache-Control": "public, max-age=86400"},
        )

    chunks = bytearray()
    try:
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
        async for chunk in comm.stream():
            if chunk.get("type") == "audio" and chunk.get("data"):
                chunks.extend(chunk["data"])
    except Exception as exc:
        return web.json_response({"error": f"Edge TTS failed: {exc}"}, status=502)

    if not chunks:
        return web.json_response({"error": "No audio synthesized"}, status=502)

    audio_bytes = bytes(chunks)
    if len(SERVER_AUDIO_CACHE) >= MAX_CACHE_ENTRIES:
        SERVER_AUDIO_CACHE.pop(next(iter(SERVER_AUDIO_CACHE)))
    SERVER_AUDIO_CACHE[cache_key] = audio_bytes

    return web.Response(
        body=audio_bytes,
        content_type="audio/mpeg",
        headers={"Cache-Control": "public, max-age=86400"},
    )


async def handle_static(request: web.Request) -> web.StreamResponse:
    rel = request.match_info.get("path", "").lstrip("/")
    if not rel:
        rel = "index.html"

    target = (BASE_DIR / rel).resolve()
    try:
        target.relative_to(BASE_DIR)
    except ValueError:
        raise web.HTTPForbidden()

    if target.is_dir():
        target = target / "index.html"

    if not target.exists() or not target.is_file():
        raise web.HTTPNotFound()

    content_type, _ = mimetypes.guess_type(str(target))
    if target.suffix == ".js":
        content_type = "text/javascript; charset=utf-8"
    elif target.suffix == ".webmanifest":
        content_type = "application/manifest+json"
    elif target.suffix == ".svg":
        content_type = "image/svg+xml"
    elif target.suffix == ".mp3":
        content_type = "audio/mpeg"

    return web.FileResponse(
        path=target,
        headers={
            "Content-Type": content_type or "application/octet-stream",
            "Cache-Control": "no-cache" if target.suffix in (".html", ".js", ".css", ".json") else "public, max-age=3600",
        },
    )


def create_app() -> web.Application:
    app = web.Application()
    app.router.add_post("/api/tts", handle_edge_tts)
    app.router.add_post("/api/edge-tts", handle_edge_tts)
    app.router.add_get("/", handle_static)
    app.router.add_get("/{path:.*}", handle_static)
    return app


if __name__ == "__main__":
    print(f"Hikmah Stash server running on http://localhost:{PORT} (with live Edge Neural TTS at /api/edge-tts)")
    web.run_app(create_app(), host="0.0.0.0", port=PORT, print=None)

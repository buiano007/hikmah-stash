#!/usr/bin/env python3
"""
Hikmah Stash — Studio Neural Audio Generator (EN + Native SW)
Fetches live cards from Hikmah Stash DB (falling back to cards.json) and
generates warm, human-sounding MP3 narrations in ./audio/en/ and ./audio/sw/
plus ./audio/manifest.json for zero-404 offline-first playback.

Re-run anytime after adding new cards to Google Sheets; existing MP3s are skipped
unless --force is passed.
"""

import argparse
import asyncio
import json
import os
import re
import ssl
import sys
from pathlib import Path

import aiohttp
import certifi
import edge_tts

API_URL = "https://script.google.com/macros/s/AKfycbx8c6VkrfaA6UtymDEciVMD7IbjX5sU0Z3yBvarSJaFQmW0MiskrQMNYb3LVnfAuwv6Ew/exec"

# Warm, calm, podcast-style neural storyteller voices
VOICE_EN = "en-US-BrianMultilingualNeural"
VOICE_SW = "sw-KE-RafikiNeural"

RATE_EN = "-6%"
PITCH_EN = "-2Hz"
RATE_SW = "-5%"
PITCH_SW = "-1Hz"

BASE_DIR = Path(__file__).resolve().parent
AUDIO_DIR = BASE_DIR / "audio"
EN_DIR = AUDIO_DIR / "en"
SW_DIR = AUDIO_DIR / "sw"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"
FALLBACK_JSON = BASE_DIR / "cards.json"


async def fetch_cards():
    ssl_ctx = ssl.create_default_context(cafile=certifi.where())
    timeout = aiohttp.ClientTimeout(total=45)
    for attempt in range(3):
        try:
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.get(
                    API_URL,
                    allow_redirects=True,
                    ssl=ssl_ctx,
                    headers={"User-Agent": "HikmahStash-AudioGen/1.0"},
                ) as resp:
                    if resp.status == 200:
                        text = await resp.text()
                        data = json.loads(text)
                        if isinstance(data, dict) and isinstance(data.get("cards"), list) and data["cards"]:
                            print(f"Loaded {len(data['cards'])} live cards from Hikmah Stash DB.")
                            return data["cards"]
        except Exception as exc:
            print(f"Live DB fetch attempt {attempt + 1} failed ({exc})")
            await asyncio.sleep(2)

    if FALLBACK_JSON.exists():
        data = json.loads(FALLBACK_JSON.read_text(encoding="utf-8"))
        cards = data if isinstance(data, list) else data.get("cards", [])
        print(f"Loaded {len(cards)} cards from cards.json.")
        return cards
    return []


def clean_for_narration(text: str, lang: str) -> str:
    if not text:
        return ""
    s = str(text).strip()
    if lang == "sw":
        s = s.replace("ﷺ", ", swalla Allahu alayhi wa sallam,")
        s = re.sub(r"\(RA\)", ", radhiyallahu anhu,", s)
        s = re.sub(r"\(AS\)", ", alayhis salam,", s)
    else:
        s = s.replace("ﷺ", ", peace be upon him,")
        s = re.sub(r"\(RA\)", ", may Allah be pleased with them,", s)
        s = re.sub(r"\(AS\)", ", peace be upon him,", s)
    # Turn em-dashes and slashes into natural breathing pauses
    s = s.replace("—", ", ").replace("–", ", ")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def build_script(card: dict, lang: str) -> str:
    if lang == "sw":
        title = (card.get("Title_SW") or "").strip() or (card.get("Title") or "").strip()
        body = (card.get("Body_SW") or "").strip() or (card.get("Body_Text") or "").strip()
        action = (card.get("Action_SW") or "").strip() or (card.get("Action_Item") or "").strip()
        amal_intro = "Amali ya leo."
    else:
        title = (card.get("Title") or "").strip()
        body = (card.get("Body_Text") or "").strip()
        action = (card.get("Action_Item") or "").strip()
        amal_intro = "Today's Amal."

    parts = []
    if title:
        t_clean = clean_for_narration(title, lang)
        parts.append(t_clean if t_clean.endswith((".", "!", "?")) else f"{t_clean}.")
    if body:
        b_clean = clean_for_narration(body, lang)
        parts.append(b_clean if b_clean.endswith((".", "!", "?")) else f"{b_clean}.")
    if action:
        a_clean = clean_for_narration(action, lang)
        parts.append(f"{amal_intro} {a_clean}")
    return " ... ".join(parts)


def safe_card_id(card: dict, idx: int) -> str:
    raw = str(card.get("ID") or f"HIK-{idx + 1:03d}").strip()
    return re.sub(r"[^A-Za-z0-9_-]", "", raw) or f"HIK-{idx + 1:03d}"


async def synth_one(sem: asyncio.Semaphore, text: str, voice: str, rate: str, pitch: str, out_path: Path, force: bool):
    if out_path.exists() and out_path.stat().st_size > 1024 and not force:
        return "skipped"
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                tmp_path = out_path.with_suffix(".tmp.mp3")
                await comm.save(str(tmp_path))
                if tmp_path.exists() and tmp_path.stat().st_size > 512:
                    tmp_path.replace(out_path)
                    return "generated"
            except Exception as exc:
                if attempt == 2:
                    print(f"  [ERROR] {out_path.name}: {exc}")
                    return "error"
                await asyncio.sleep(1.0 * (attempt + 1))
    return "error"


async def main():
    parser = argparse.ArgumentParser(description="Generate studio Neural MP3s for Hikmah Stash.")
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files.")
    args = parser.parse_args()

    EN_DIR.mkdir(parents=True, exist_ok=True)
    SW_DIR.mkdir(parents=True, exist_ok=True)

    cards = await fetch_cards()
    if not cards:
        print("No cards found. Exiting.")
        sys.exit(1)

    sem = asyncio.Semaphore(6)
    tasks = []
    meta = []

    for idx, card in enumerate(cards):
        status = str(card.get("Status") or "Published").strip().lower()
        if status in ("draft", "archived", "hidden"):
            continue
        cid = safe_card_id(card, idx)

        en_text = build_script(card, "en")
        if en_text:
            en_path = EN_DIR / f"{cid}.mp3"
            tasks.append(synth_one(sem, en_text, VOICE_EN, RATE_EN, PITCH_EN, en_path, args.force))
            meta.append(("en", cid, en_path))

        sw_text = build_script(card, "sw")
        if sw_text:
            sw_path = SW_DIR / f"{cid}.mp3"
            tasks.append(synth_one(sem, sw_text, VOICE_SW, RATE_SW, PITCH_SW, sw_path, args.force))
            meta.append(("sw", cid, sw_path))

    print(f"Synthesizing {len(tasks)} studio audio tracks ({VOICE_EN} & {VOICE_SW})...")
    results = await asyncio.gather(*tasks)

    gen_count = sum(1 for r in results if r == "generated")
    skip_count = sum(1 for r in results if r == "skipped")
    err_count = sum(1 for r in results if r == "error")

    en_ids = sorted(p.stem for p in EN_DIR.glob("*.mp3") if p.stat().st_size > 1024)
    sw_ids = sorted(p.stem for p in SW_DIR.glob("*.mp3") if p.stat().st_size > 1024)

    manifest = {
        "voices": {"en": VOICE_EN, "sw": VOICE_SW},
        "en": en_ids,
        "sw": sw_ids,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    print(f"Done! Generated: {gen_count}, Skipped: {skip_count}, Errors: {err_count}")
    print(f"Manifest saved to {MANIFEST_PATH} (EN: {len(en_ids)}, SW: {len(sw_ids)})")


if __name__ == "__main__":
    asyncio.run(main())

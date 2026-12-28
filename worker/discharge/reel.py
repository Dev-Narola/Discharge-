"""Render a Reel script to MP4: creative/reels/reel.html frame by frame, plus our own music.

    uv run python -m discharge.reel ../creative/reels/ava-worth-paying.json

Writes creative/renders/<name>.mp4. Needs Google Chrome and ffmpeg.
"""

import json
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright

from discharge.brands import load_all

ROOT = Path(__file__).parents[2]
TEMPLATE = ROOT / "creative" / "reels" / "reel.html"
FPS, RATE = 30, 48000


def load(path: Path) -> dict:
    """Read a script and turn it into what the page needs.

    The label and ad lines come from the brand book, so a script cannot leave them out.
    """
    script = json.loads(path.read_text(encoding="utf-8"))
    book = next((b for b in load_all() if b["id"] == script["brand"]), None)
    if book is None or book["platform"] != "instagram":
        raise ValueError(f"{script['brand']!r} is not an Instagram brand")
    scenes = script["scenes"]
    if not 5 <= sum(s["seconds"] for s in scenes) <= 90:
        raise ValueError("a Reel must last 5 to 90 seconds")
    if "photo" not in scenes[0]:
        raise ValueError("the first scene needs a photo")
    folder = (ROOT / book["persona"]["face_reference"]).parent.resolve()
    for scene in scenes:
        if "photo" in scene:
            photo = (ROOT / scene["photo"]).resolve()
            if not photo.is_relative_to(folder) or not photo.is_file():
                raise ValueError(f"{scene['photo']!r} is not a photo in {folder.name}")
            scene["photo"] = photo.as_uri()
    return {
        "brand": book["id"],
        "label": f"{book['persona']['name']} · {book['disclosures']['ai']}",
        "ad": book["disclosures"]["affiliate"] if script.get("affiliate") else None,
        "scenes": scenes,
    }


def music(seconds: float, cuts: list[float]) -> np.ndarray:
    """A calm 96 BPM bed with a soft bell on each scene change. Made here, so no licence."""
    mix = np.zeros((2, int(RATE * (seconds + 4))))
    rng = np.random.default_rng(7)

    def put(at, sound, gain, pan=0.0):
        i = int(at * RATE)
        mix[0, i : i + len(sound)] += sound * gain * (1 - pan)
        mix[1, i : i + len(sound)] += sound * gain * (1 + pan)

    def tone(note, length, decay, bright=0.3):
        t = np.arange(int(RATE * length)) / RATE
        w = 2 * np.pi * 440 * 2 ** ((note - 69) / 12) * t
        wave_ = np.sin(w + bright * np.exp(-9 * t) * np.sin(2 * w))
        return wave_ * np.exp(-decay * t) * np.minimum(1, t / 0.004)

    t = np.arange(int(RATE * 0.3)) / RATE
    kick = np.sin(2 * np.pi * (46 * t + 3 * (1 - np.exp(-30 * t)))) * np.exp(-10 * t)
    t = np.arange(int(RATE * 0.06)) / RATE
    hat = np.diff(rng.normal(size=len(t)), prepend=0) * np.exp(-90 * t)

    beat = 60 / 96
    chords = ((57, 60, 64, 67), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 69))
    for n in range(int(seconds / beat)):
        at, chord = n * beat, chords[n // 4 % 4]
        if n % 4 == 0:
            for k, note in enumerate(chord):
                put(at, tone(note, 3.4, 0.9, 1.2), 0.07, (-0.4, 0.4, -0.2, 0.2)[k])
            put(at, tone(chord[0] - 12, 2.4, 1.2), 0.22)
        put(at, kick, 0.45 if n % 2 == 0 else 0.18)
        put(at + beat / 2, hat, 0.05, 0.3)
        for k in range(2):
            put(
                at + k * beat / 2, tone(chord[(n + 2 * k) % 4] + 12, 0.8, 6), 0.08, -0.3
            )
    for cut in cuts:
        put(cut, tone(84, 1.6, 3.5, 0.8), 0.10, 0.2)
        put(cut + 0.09, tone(91, 1.6, 3.5, 0.8), 0.07, -0.2)

    mix = mix[:, : int(RATE * seconds)]
    mix[:, -RATE:] *= np.linspace(1, 0, RATE)
    return mix / np.abs(mix).max() * 0.9


def render(script: Path, out: Path) -> None:
    data = load(script)
    lengths = [s["seconds"] for s in data["scenes"]]
    seconds = sum(lengths)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        with wave.open(f"{tmp}/music.wav", "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(RATE)
            cuts = [sum(lengths[:i]) for i in range(1, len(lengths))]
            w.writeframes((music(seconds, cuts).T * 32767).astype("<i2").tobytes())

        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto(TEMPLATE.as_uri())
        page.evaluate("data => build(data)", data)
        # Frames go straight into ffmpeg: one browser and no frame files keeps RAM and disk use low.
        # fmt: off
        ffmpeg = subprocess.Popen([
            "ffmpeg", "-y", "-v", "error",
            "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-",
            "-i", f"{tmp}/music.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(RATE),
            "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "192k",
            "-t", str(seconds), "-movflags", "+faststart", f"{tmp}/reel.mp4",
        ], stdin=subprocess.PIPE)
        # fmt: on
        for frame in range(round(seconds * FPS)):
            page.evaluate("t => seek(t)", frame / FPS)
            ffmpeg.stdin.write(page.screenshot(type="jpeg", quality=95))
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise RuntimeError("ffmpeg failed")
        browser.close()
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(f"{tmp}/reel.mp4", out)


if __name__ == "__main__":
    source = Path(sys.argv[1])
    target = ROOT / "creative" / "renders" / f"{source.stem}.mp4"
    render(source, target)
    print(target)

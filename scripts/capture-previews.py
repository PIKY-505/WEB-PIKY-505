#!/usr/bin/env python3
"""Records the animated previews shown in "Temas Visuales" (src/assets/img/bkg/<id>.webp).

Starts the Vite dev server, opens scripts/preview.html (one background, no UI) in Chrome
with the real GPU, records ~4 s via Chrome's screencast while the mouse sweeps over interactive
backgrounds, and turns the frames into a looping animated WebP with ImageMagick.

Usage: python3 scripts/capture-previews.py [id ...]     (default: every background)
Needs: python playwright, /usr/bin/google-chrome, ImageMagick 7 (magick).
"""
import asyncio, base64, math, os, shutil, subprocess, sys, tempfile, time, urllib.request
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "src", "assets", "img", "bkg")
PORT = 5199
URL = f"http://localhost:{PORT}/WEB-PIKY-505/scripts/preview.html?bg="
VIEW = (1280, 600)   # captured like a real (wide) screen, then shrunk
WIDTH = 520          # published width: ~2x the card on high-DPI screens
RECORD_S = 4         # seconds recorded per background
MAX_FRAMES = 90      # keeps file size sane on fast-changing backgrounds
WARMUP_MS = 3500     # intros (FaultyTerminal, LetterGlitch, Scanner) finish first

# id -> how to interact while recording: "sweep" moves the cursor, "click" also clicks midway
BACKGROUNDS = {
    "floatinglines": "sweep", "lightpillars": None, "galaxy": "sweep", "hyperspeed": None,
    "glasscoins": "sweep", "faultyterminal": "sweep", "letterglitch": "click", "scanner": "click",
    "ascii": None, "silk": None, "pixelsnow": None, "ballpit": "sweep", "gradient": None,
    # React Bits backgrounds from src/components/Backgrounds/defaults/extra.js
    "neonglyphs": None, "holomosaic": None, "gradientascii": "sweep", "crystalizedball": "sweep",
    "electriclogo": "sweep", "ghostfibers": None, "lighttunnel": None, "topography": None,
    "webthreads": "sweep", "lightfall": None, "lightrays": None, "radar": "sweep", "magicrings": None, "gridscan": None,
}


def wait_for_server():
    for _ in range(60):
        try:
            urllib.request.urlopen(URL + "gradient", timeout=1)
            return
        except Exception:
            time.sleep(0.5)
    sys.exit("vite dev server did not start")


async def capture(page, bg, mode, folder):
    """Records ~RECORD_S seconds through Chrome's screencast (far faster than screenshots).
    Returns [(png_path, delay_in_centiseconds), ...] using the real frame timestamps."""
    await page.goto(URL + bg)
    await page.wait_for_timeout(WARMUP_MS)
    cdp = await page.context.new_cdp_session(page)
    frames = []

    async def on_frame(ev):
        path = os.path.join(folder, f"{len(frames):04d}.jpg")
        with open(path, "wb") as f:
            f.write(base64.b64decode(ev["data"]))
        frames.append((path, ev["metadata"]["timestamp"]))
        await cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})

    cdp.on("Page.screencastFrame", lambda ev: asyncio.ensure_future(on_frame(ev)))
    await cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 90, "everyNthFrame": 1})
    w, h = VIEW
    steps = int(RECORD_S * 20)
    for i in range(steps):  # mouse path updated at 20 Hz
        if mode:
            t = i / steps
            # slow figure-eight across the middle of the screen
            await page.mouse.move(w * (0.5 + 0.35 * math.sin(t * 2 * math.pi)), h * (0.5 + 0.25 * math.sin(t * 4 * math.pi)))
            if mode == "click" and i == steps // 2:
                await page.mouse.down()
                await page.mouse.up()
        await page.wait_for_timeout(50)
    await cdp.send("Page.stopScreencast")
    await page.wait_for_timeout(200)
    await cdp.detach()
    out = []
    for (path, ts), nxt in zip(frames, frames[1:] + [(None, frames[-1][1] + 1 / 30)]):
        out.append((path, max(2, round((nxt[1] - ts) * 100))))
    return out


async def main(ids):
    server = subprocess.Popen(["npx", "vite", "--port", str(PORT), "--strictPort"], cwd=ROOT,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        wait_for_server()
        async with async_playwright() as p:
            browser = await p.chromium.launch(executable_path="/usr/bin/google-chrome",
                                              args=["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=gl"])
            page = await browser.new_page(viewport={"width": VIEW[0], "height": VIEW[1]})
            for bg in ids:
                folder = tempfile.mkdtemp(prefix=f"prev-{bg}-")
                try:
                    frames = await capture(page, bg, BACKGROUNDS[bg], folder)
                    assert frames, f"{bg}: no frames recorded"
                    while len(frames) > MAX_FRAMES:  # drop every other frame, keep total duration
                        frames = [(p, d + d2) for (p, d), (_, d2) in zip(frames[::2], frames[1::2] + [(None, 0)])]
                    out = os.path.join(OUT, f"{bg}.webp")
                    args = ["magick"]
                    for path, delay in frames:  # delay in 1/100 s, from the real timestamps
                        args += ["-delay", str(delay), path]
                    args += ["-resize", f"{WIDTH}x", "-loop", "0", "-quality", "55", "-define", "webp:method=6", out]
                    subprocess.run(args, check=True)
                    total = sum(d for _, d in frames) / 100
                    print(f"{bg}: {os.path.getsize(out) // 1024} kB, {len(frames)} frames, {len(frames) / total:.0f} fps")
                finally:
                    shutil.rmtree(folder, ignore_errors=True)
            await browser.close()
    finally:
        server.terminate()


if __name__ == "__main__":
    ids = sys.argv[1:] or list(BACKGROUNDS)
    unknown = set(ids) - set(BACKGROUNDS)
    assert not unknown, f"unknown background(s): {unknown}"
    asyncio.run(main(ids))

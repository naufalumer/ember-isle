#!/usr/bin/env python3
"""Steady-state rAF probe: no screenshots, so SwiftShader screenshot
overhead does not pollute the frame times. Usage: raf_probe.py <url> <seconds>
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

url = sys.argv[1]
seconds = int(sys.argv[2]) if len(sys.argv) > 2 else 8

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        args=["--no-sandbox"],
        executable_path=os.path.expanduser(
            "~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome"
        ),
    )
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.goto(url, wait_until="load", timeout=60000)
    page.wait_for_timeout(2000)  # warm-up: shader compile settles
    page.evaluate("window.__perf = {frames: [], start: performance.now()}; window.__last = performance.now(); (function tick(now){ window.__perf.frames.push(now - window.__last); window.__last = now; requestAnimationFrame(tick); })(performance.now());")
    page.wait_for_timeout(seconds * 1000)
    data = page.evaluate("window.__perf")
    browser.close()

deltas = sorted(d for d in data["frames"] if d > 0)
n = len(deltas)
total_s = sum(deltas) / 1000.0
print(json.dumps({
    "url": url,
    "frames_sampled": n,
    "avg_fps": round(n / total_s, 1) if total_s else 0,
    "frame_p50_ms": round(deltas[n // 2], 1) if n else None,
    "frame_p95_ms": round(deltas[min(n - 1, int(n * 0.95))], 1) if n else None,
    "long_frames_over_50ms": sum(1 for d in deltas if d > 50),
}, indent=2))

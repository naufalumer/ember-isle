#!/usr/bin/env python3
"""Screenshot helper for the Ember Isle viewer and game.
Uses the venv playwright with the already-installed chromium-1248 binary
(the venv's playwright version expects a newer headless shell that is not
installed, so point at the cached full chromium instead).
Usage: shot.py <url> <out.png> [viewport_w viewport_h] [wait_ms]
Waits for window.__viewerReady (asset viewer / scene) or __gameReady (game).
"""
import sys

from playwright.sync_api import sync_playwright

CHROME = "/home/hatch/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome"


def main():
    url = sys.argv[1]
    out = sys.argv[2]
    vw = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
    vh = int(sys.argv[4]) if len(sys.argv) > 4 else 960
    wait_ms = int(sys.argv[5]) if len(sys.argv) > 5 else 3000
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        page = browser.new_page(viewport={"width": vw, "height": vh})
        errors = []
        page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.goto(url, wait_until="load", timeout=30000)
        try:
            page.wait_for_function("window.__viewerReady === true || window.__gameReady === true", timeout=15000)
        except Exception:
            pass
        page.wait_for_timeout(wait_ms)
        page.screenshot(path=out)
        browser.close()
        for e in errors[:10]:
            print(e)
        print("saved", out)


if __name__ == "__main__":
    main()

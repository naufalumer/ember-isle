#!/usr/bin/env python3
"""One Kimi vision QC with retries + GLM fallback.
Usage: qc.py <image.png> <subject phrase>
Prints the verdict (PASS/FAIL + reason) or NO-VERDICT.
"""
import json
import subprocess
import sys
import time

IMG = sys.argv[1]
SUBJ = sys.argv[2]
PROMPT = (
    f"Pixar Toy Story 3D style check: is this a polished rounded colourful "
    f"toy-like 3D {SUBJ}, or crude low-poly/plain boxes? "
    f"Answer PASS or FAIL plus one short reason."
)
NUMES = "/home/hatch/workspace/custom-connectors/custom.numes/bin/numes.py"


def run(model):
    cmd = ["python3", NUMES, "chat", model, PROMPT, "--max-tokens", "1024", "--image", IMG]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=280)
        raw = r.stdout
    except Exception as e:
        return f"NO-VERDICT: {e}"
    try:
        d = json.loads(raw)
    except Exception:
        return "NO-VERDICT: " + raw[-200:]

    def find(o):
        if isinstance(o, dict):
            if "content" in o and isinstance(o["content"], str) and len(o["content"]) > 10:
                return o["content"]
            for v in o.values():
                x = find(v)
                if x:
                    return x
        if isinstance(o, list):
            for v in o:
                x = find(v)
                if x:
                    return x
        return None

    v = find(d)
    return v if v else "NO-VERDICT: " + raw[-200:]


for attempt in range(2):
    v = run("moonshotai/kimi-k3.1-pro:free")
    if v.startswith("PASS") or v.startswith("FAIL"):
        print(v)
        sys.exit(0)
    print(f"Kimi attempt {attempt + 1} no verdict: {v[:120]}", flush=True)
    time.sleep(15)

v = run("z-ai/glm-5.3-flash:free")
print("GLM fallback: " + v)

#!/usr/bin/env python3
"""표정 미리보기: python3 scripts/preview_poses.py owl:deadpan kim:card_bill ... [--out /tmp/poses.png]
각 표정을 500x560 캐릭터 상자(점선) 기준으로 그려 한 장의 시트로 저장한다. 새 표정을 만들면 꼭 이걸로 확인할 것."""
import os, shutil, subprocess, sys
from urllib.parse import quote
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def chrome():
    for c in ("google-chrome", "chromium", "chromium-browser"):
        if shutil.which(c): return c
    sys.exit("크롬을 찾을 수 없어요")

def main(args):
    out = "/tmp/poses.png"
    if "--out" in args:
        i = args.index("--out"); out = args[i + 1]; args = args[:i] + args[i + 2:]
    tiles = []
    for a in args:
        who, pose = a.split(":")
        for trend, acc in (("up", "#E53935"), ("down", "#1E88E5")):
            png = f"/tmp/pose_{who}_{pose}_{trend}.png"
            url = f"file://{ROOT}/render/pose.html?who={who}&pose={pose}&trend={trend}&accent={quote(acc)}"
            subprocess.run([chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                            "--window-size=600,618", "--virtual-time-budget=3000", f"--screenshot={png}", url],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
            im = Image.open(png).convert("RGB"); ImageDraw.Draw(im).text((8, 8), f"{who}:{pose} ({trend})", fill=(0, 0, 0))
            tiles.append(im)
    cols = 4; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (600 * cols, 618 * rows), "white")
    for i, t in enumerate(tiles): sheet.paste(t, ((i % cols) * 600, (i // cols) * 618))
    sheet.save(out); print(out)

if __name__ == "__main__":
    main(sys.argv[1:])

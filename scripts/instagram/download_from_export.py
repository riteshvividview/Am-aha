"""Download display images listed in the Instagram post exports (research/raw/instagram-posts-*.json).

Note: displayUrl links are signed CDN URLs that expire (the `oe` param), so run this soon after export.
Videos: only the cover frame is in the export, so Reels can't be transcribed from it.
Output: research/raw/media/<profile>/<shortcode>.jpg  (gitignored)
"""
import json, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "research" / "raw"

def main():
    report = []
    for f in sorted(RAW.glob("instagram-posts-*.json")):
        profile = f.stem.replace("instagram-posts-", "")
        out = RAW / "media" / profile
        out.mkdir(parents=True, exist_ok=True)
        for p in json.loads(f.read_text(encoding="utf8")):
            dest = out / f"{p['shortcode']}.jpg"
            if dest.exists():
                report.append((profile, p["shortcode"], "cached")); continue
            try:
                req = urllib.request.Request(p["displayUrl"], headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    dest.write_bytes(r.read())
                report.append((profile, p["shortcode"], "ok"))
            except Exception as e:
                report.append((profile, p["shortcode"], f"failed: {e}"))
            time.sleep(0.4)
    (RAW / "download-report.json").write_text(json.dumps(report, indent=1), encoding="utf8")
    ok = sum(1 for r in report if r[2] in ("ok", "cached"))
    print(f"{ok}/{len(report)} images available")
    for r in report:
        if r[2].startswith("failed"): print(r, file=sys.stderr)

if __name__ == "__main__": main()

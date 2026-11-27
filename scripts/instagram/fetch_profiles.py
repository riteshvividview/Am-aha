"""Fetch public posts from the AM AHA Instagram accounts with Instaloader.

Anonymous access returns profile metadata only (Instagram's login wall blocks post listing).
To fetch posts, log in with YOUR OWN account once:   python -m instaloader --login "$IG_USERNAME"
(password is typed interactively; Instaloader stores a local session file — no secrets in code).

Usage:  python scripts/instagram/fetch_profiles.py [--count 80]
Output: research/raw/media/<profile>/  (gitignored) + research/raw/posts.json
"""
import argparse, json, os, sys, time
from pathlib import Path
import instaloader

PROFILES = ["am.aha_miyapur", "am.aha.kitchenandbar"]
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "research" / "raw"

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--count", type=int, default=80); a = ap.parse_args()
    L = instaloader.Instaloader(dirname_pattern=str(OUT / "media" / "{profile}"), download_comments=False,
                                save_metadata=True, compress_json=False, request_timeout=30, max_connection_attempts=2)
    user = os.environ.get("IG_USERNAME")
    if user:
        try: L.load_session_from_file(user); print(f"Session loaded for {user}")
        except FileNotFoundError: print("No saved session; run: python -m instaloader --login $IG_USERNAME", file=sys.stderr)
    report, posts = [], []
    for name in PROFILES:
        try:
            prof = instaloader.Profile.from_username(L.context, name)
            n = 0
            for p in prof.get_posts():
                if n >= a.count: break
                try:
                    L.download_post(p, target=name)
                    posts.append({"profile": name, "shortcode": p.shortcode, "url": f"https://www.instagram.com/p/{p.shortcode}/",
                                  "date_utc": p.date_utc.isoformat(), "type": p.typename, "is_video": p.is_video,
                                  "caption": p.caption, "hashtags": p.caption_hashtags, "likes": p.likes})
                    report.append({"profile": name, "shortcode": p.shortcode, "status": "ok"})
                except Exception as e:
                    report.append({"profile": name, "shortcode": p.shortcode, "status": "failed", "error": str(e)})
                n += 1; time.sleep(2)  # be gentle with rate limits
        except Exception as e:
            report.append({"profile": name, "status": "failed", "error": str(e)})
    (OUT / "posts.json").write_text(json.dumps(posts, indent=2, ensure_ascii=False), encoding="utf8")
    (OUT / "fetch-report.json").write_text(json.dumps(report, indent=2), encoding="utf8")
    print(f"posts: {len(posts)}  failures: {sum(r['status']!='ok' for r in report)}")

if __name__ == "__main__": main()

# Extraction Report
_Updated 2026-11-27_

## Source
The project owner supplied exports of both accounts: `research/raw/instagram-posts-*.json`. They include the shortcode, caption, likes, comments, timestamp, a signed image URL, an isVideo flag, the post URL and the post type.

| Account | Posts | Images | Reels | Carousels | Date range |
|---|---|---|---|---|---|
| @am.aha.kitchenandbar | 316 | 151 | 157 | 8 | 2024-08-01 → 2026-11-24 |
| @am.aha_miyapur | 56 | 11 | 36 | 9 | 2026-06-20 → 2026-11-25 |
| **Total** | **372** | | | | |

## What was processed
- ✅ **372 / 372 display images downloaded.** Script: `scripts/instagram/download_from_export.py`. Files go to `research/raw/media/`, which is gitignored.
- ✅ **All 372 captions read and analysed.** Compact dump: `research/raw/captions.txt`.
- ✅ **Every image reviewed visually** via numbered contact sheets.
- ✅ **50 assets curated** into `public/assets/`, each listed with its source post in `asset-manifest.json`.

## Limitations
- ⚠ **Reels: cover frame only.** The export has no video file or audio, so **no Whisper transcription was possible** for the 193 Reels. `scripts/video-processing/process_videos.py` is ready if the MP4s are supplied.
- ⚠ **Carousels: first slide only.** The export holds one image per carousel (17 carousels), so slides 2+ were not seen.
- ⚠ **Image URLs expire.** They are signed CDN URLs. The local copies are the record.
- ⚠ **Resolution:** most images are 1080×1350, which is fine for the web. There are no originals or RAW files.

## Earlier attempts (kept for the record)
- Anonymous Instaloader returned profile metadata only, because of Instagram's login wall.
- Public listing sites (EazyDiner, District, Magicpin, Restaurant Guru) were used for cross-checks.

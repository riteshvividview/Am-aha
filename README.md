# AM AHA — Landing Page

A single-page brand experience for **AM AHA – Telugu Kitchen and Bar** ("The Sound Of Food"). The hero dish is Matka Pulao.

## Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · three / @react-three/fiber / drei · GSAP + ScrollTrigger (@gsap/react) · Lenis · Framer Motion · lucide-react

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Layout
- `src/components/{layout,sections,animations,three,ui}` — UI
- `src/shaders/` — GLSL (steam shader stub)
- `src/lib/brand.ts` — **verified** brand facts only
- `src/lib/webgl.ts` — WebGL detection for the static fallback
- Brand colour tokens: `src/app/globals.css`
- `research/` — reports, `brand-data.json`, raw profile metadata
- `public/assets/` — approved assets + `asset-manifest.json`; `public/references/` — supplied references

## Research tooling (Python 3, ffmpeg)
```bash
pip install instaloader openai-whisper
cp .env.example .env               # set IG_USERNAME
python -m instaloader --login YOUR_USERNAME   # one-time, interactive password
python scripts/instagram/fetch_profiles.py
python scripts/video-processing/process_videos.py
```
Downloaded media goes to `research/raw/media/` (gitignored). Only move an asset into `public/assets/` once its usage permission is recorded in the manifest.

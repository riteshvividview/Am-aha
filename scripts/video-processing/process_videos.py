"""For every downloaded Instagram video: extract audio, transcribe (Whisper), and pull representative frames.

Requires: ffmpeg on PATH, `pip install openai-whisper` (or faster-whisper).
Usage:  python scripts/video-processing/process_videos.py
Output: research/raw/video/<shortcode>/{audio.wav, frame_XX.jpg, transcript.json}
"""
import json, os, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MEDIA, OUT = ROOT / "research" / "raw" / "media", ROOT / "research" / "raw" / "video"
MODEL = os.environ.get("WHISPER_MODEL", "small")

def main():
    vids = sorted(MEDIA.rglob("*.mp4"))
    if not vids: print("No videos found — run scripts/instagram/fetch_profiles.py first."); return
    import whisper  # imported lazily so frame extraction docs stay readable without it
    model = whisper.load_model(MODEL)
    for v in vids:
        d = OUT / v.stem; d.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(v), "-vn", "-ac", "1", "-ar", "16000", str(d / "audio.wav")], check=False)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(v), "-vf", "fps=1/2,scale=720:-2", str(d / "frame_%02d.jpg")], check=False)
        if (d / "audio.wav").exists():
            r = model.transcribe(str(d / "audio.wav"))  # auto language detect (Telugu/English/Hindi)
            (d / "transcript.json").write_text(json.dumps({"language": r.get("language"), "text": r["text"]}, ensure_ascii=False, indent=2), encoding="utf8")
        print("processed", v.name)

if __name__ == "__main__": main()

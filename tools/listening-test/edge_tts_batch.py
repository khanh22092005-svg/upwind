"""Batch-render English IELTS Listening exam turns via edge-tts (with macOS `say` fallback).

Usage:
    python3 edge_tts_batch.py jobs.json
jobs.json = {"jobs": [{"text": "...", "voice": "en-GB-LibbyNeural", "fallback": "Moira", "out": "/abs/x.mp3"}]}
"""
import asyncio
import json
import subprocess
import sys
from pathlib import Path


async def synth_one(job: dict, sem: asyncio.Semaphore) -> tuple[str, str]:
    out = Path(job["out"])
    if out.exists() and out.stat().st_size > 1000:
        return ("cached", out.name)

    async with sem:
        try:
            import edge_tts

            comm = edge_tts.Communicate(job["text"], job["voice"], rate="-4%")
            await comm.save(str(out))
            if out.exists() and out.stat().st_size > 500:
                return ("edge-tts", out.name)
        except Exception as e:
            print(f"    edge-tts fallback ({job['voice']}): {e}", flush=True)

        # Reliable offline fallback via macOS `say` + ffmpeg -> mp3
        aiff = out.with_suffix(".aiff")
        fb_voice = job.get("fallback") or "Daniel"
        subprocess.run(
            ["say", "-v", fb_voice, "-r", "168", "-o", str(aiff), job["text"]],
            check=True,
        )
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(aiff), "-ac", "1", "-ar", "44100", "-b:a", "64k", str(out)],
            check=True,
        )
        aiff.unlink(missing_ok=True)
        return ("say-fallback", out.name)


async def main() -> int:
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    jobs = spec["jobs"]
    sem = asyncio.Semaphore(4)
    results = await asyncio.gather(*(synth_one(j, sem) for j in jobs))
    counts: dict[str, int] = {}
    for status, _ in results:
        counts[status] = counts.get(status, 0) + 1
    print(f"Rendered {len(jobs)} exam turn clips: {counts}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))

"""Batch-render native English spans via edge-tts neural voices with retries & backoff.

Usage:
    python3 en_tts_batch.py jobs.json
jobs.json = {"jobs": [{"text": "...", "voice": "en-US-AvaNeural", "rate": "+4%", "out": "/abs/x.mp3"}]}

Never falls back to robotic macOS `say` — exits non-zero if any job fails all retries.
"""
import asyncio
import json
import sys
from pathlib import Path


async def synth_one(job: dict, sem: asyncio.Semaphore) -> tuple[str, str]:
    out = Path(job["out"])
    if out.exists() and out.stat().st_size > 400:
        return ("cached", out.name)

    text = job["text"].strip()
    voice = job["voice"]
    rate = job.get("rate", "+4%")
    last_err: Exception | None = None

    async with sem:
        import edge_tts

        for attempt in range(4):
            try:
                tmp = out.with_suffix(".tmp.mp3")
                comm = edge_tts.Communicate(text, voice, rate=rate)
                await comm.save(str(tmp))
                if tmp.exists() and tmp.stat().st_size > 400:
                    tmp.replace(out)
                    return ("edge-tts", out.name)
                tmp.unlink(missing_ok=True)
                last_err = RuntimeError(f"Empty audio for {text!r}")
            except Exception as e:
                last_err = e
            await asyncio.sleep(0.8 * (2 ** attempt))

    raise RuntimeError(f"Failed edge-tts for {voice} {text!r}: {last_err}")


async def main() -> int:
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    jobs = spec["jobs"]
    if not jobs:
        return 0
    sem = asyncio.Semaphore(6)
    done = 0
    counts: dict[str, int] = {}

    async def run_job(j: dict):
        nonlocal done
        status, _ = await synth_one(j, sem)
        counts[status] = counts.get(status, 0) + 1
        done += 1
        if done % 25 == 0 or done == len(jobs):
            print(f"    en-tts {done}/{len(jobs)} ({counts})", flush=True)

    await asyncio.gather(*(run_job(j) for j in jobs))
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))

"""Render many short clips with VieNeu-TTS v3 Turbo, loading the model once.

    python3 vieneu_batch.py jobs.json
jobs.json = {"jobs": [{"text": "...", "out": "/abs/x.wav", "voice": "Hải Đăng"} | {..., "ref": "/abs/sample.wav"}]}

`voice` is a built-in preset; `ref` clones the voice in a reference recording (used only with the speaker's consent).
English marked {{like this}} is phonemized on its own, so it is read as English (same as tools/social-content).
Every clip carries VieNeu's inaudible AI watermark.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "social-content" / "lib"))
from vieneu_tts import marked_phonemes  # noqa: E402


def main() -> int:
    from vieneu import Vieneu
    from vieneu.v3turbo import _cap_frames, max_expected_frames

    tts = Vieneu()
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    for i, job in enumerate(spec["jobs"], 1):
        voice, ref = job.get("voice"), job.get("ref")
        if "{{" in job["text"]:
            speaker_emb, ref_codes = tts._resolve_ref(None if ref else voice, ref, True, True)
            ph = marked_phonemes(job["text"])
            sampling = dict(temperature=0.8, top_k=25, top_p=0.95, max_new_frames=300, repetition_penalty=1.2)
            wav = tts.engine.infer(
                phonemes=ph, speaker_emb=speaker_emb, ref_codes=ref_codes, use_ref_codes=True,
                **_cap_frames(sampling, max_expected_frames(ph)),
            )
            wav = tts._apply_watermark(wav)
        elif ref:
            wav = tts.infer(job["text"], ref_audio=ref)
        else:
            wav = tts.infer(job["text"], voice=voice)
        tts.save(wav, job["out"])
        print(f"    tts {i}/{len(spec['jobs'])}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())

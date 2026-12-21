// Pure VieNeu-TTS MP3 audio player for /reading-test/ (mirrors src/writing-demo/App.tsx).
//   - Plays studio-rendered bilingual MP3s from src/reading-test/audio.json
//   - If muted or a specific clip has not been rendered yet, paces silently with readMs()
//   - Zero robotic/broken browser Web Speech API fallback!

import audioMapJson from "../audio.json";
import type { AvatarWho } from "../types";

function normalizeAudioMap(raw: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, import.meta.env.BASE_URL + v.replace(/^\//, "")]),
  );
}

let AUDIO_MAP: Record<string, string> = normalizeAudioMap(audioMapJson as Record<string, string>);

export function setReadingAudioMap(raw: Record<string, string>): void {
  AUDIO_MAP = normalizeAudioMap(raw);
}

let activeAudio: HTMLAudioElement | null = null;

export function hasRecordedAudio(audioKey: string): boolean {
  return Boolean(AUDIO_MAP[audioKey]);
}

export function readMs(text: string): number {
  return Math.max(2800, text.length * 64);
}

export function stopAllSpeech(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio = null;
  }
}

export function playSpokenLine({
  audioKey,
  text,
  rate = 1,
  muted = false,
  onEnd,
}: {
  audioKey: string;
  text: string;
  who: AvatarWho;
  rate?: number;
  muted?: boolean;
  onEnd?: () => void;
}): () => void {
  let cancelled = false;
  let timer: number | undefined;
  let ended = false;

  const finish = () => {
    if (cancelled || ended) return;
    ended = true;
    window.clearTimeout(timer);
    onEnd?.();
  };

  const paceSilently = () => {
    timer = window.setTimeout(finish, readMs(text) / Math.max(0.75, rate));
  };

  stopAllSpeech();

  const src = !muted ? AUDIO_MAP[audioKey] : undefined;
  if (src) {
    const audio = new Audio(src);
    activeAudio = audio;
    audio.playbackRate = rate;
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      finish();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      if (!cancelled) paceSilently();
    };
    audio.play().catch((e: DOMException) => {
      if (activeAudio === audio) activeAudio = null;
      if (!cancelled && e.name !== "AbortError") paceSilently();
    });
  } else {
    paceSilently();
  }

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    if (activeAudio) {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio = null;
    }
  };
}

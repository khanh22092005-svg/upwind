// Pure VieNeu MP3 playback for teacher/peer/Q&A + exact-window English exam clip replay.
// Reuses cached HTMLAudioElement instances per exam part URL so repeated replays stay instant.

import audioMapJson from "../audio.json";

function normalizeAudioMap(raw: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, import.meta.env.BASE_URL + v.replace(/^\//, "")]),
  );
}

let AUDIO_MAP: Record<string, string> = normalizeAudioMap(audioMapJson as Record<string, string>);

export function setListeningAudioMap(raw: Record<string, string>): void {
  AUDIO_MAP = normalizeAudioMap(raw);
}

const clipAudioCache = new Map<string, HTMLAudioElement>();
let activeTeacherAudio: HTMLAudioElement | null = null;
let activeClipAudio: HTMLAudioElement | null = null;
let activeClipRaf = 0;

function getOrCreateClipAudio(resolvedUrl: string): HTMLAudioElement {
  let el = clipAudioCache.get(resolvedUrl);
  if (!el) {
    el = new Audio(resolvedUrl);
    el.preload = "metadata";
    clipAudioCache.set(resolvedUrl, el);
  }
  return el;
}

export function hasRecordedVoice(audioKey: string): boolean {
  return Boolean(AUDIO_MAP[audioKey]);
}

export function readMs(text: string): number {
  return Math.max(2800, text.length * 64);
}

export function stopTeacherVoice(): void {
  if (activeTeacherAudio) {
    activeTeacherAudio.onended = null;
    activeTeacherAudio.onerror = null;
    activeTeacherAudio.pause();
    activeTeacherAudio = null;
  }
}

export function stopExamClip(): void {
  window.cancelAnimationFrame(activeClipRaf);
  if (activeClipAudio) {
    activeClipAudio.onloadedmetadata = null;
    activeClipAudio.onended = null;
    activeClipAudio.onerror = null;
    activeClipAudio.pause();
    activeClipAudio = null;
  }
}

export function stopAllListeningAudio(): void {
  stopTeacherVoice();
  stopExamClip();
}

export function playTeacherVoice({
  audioKey,
  text,
  rate = 1,
  muted = false,
  onEnd,
  onError,
}: {
  audioKey: string;
  text: string;
  rate?: number;
  muted?: boolean;
  onEnd?: () => void;
  onError?: () => void;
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

  stopAllListeningAudio();

  const src = !muted ? AUDIO_MAP[audioKey] : undefined;
  if (src) {
    const audio = new Audio(src);
    activeTeacherAudio = audio;
    audio.playbackRate = rate;
    audio.onended = () => {
      if (activeTeacherAudio === audio) activeTeacherAudio = null;
      finish();
    };
    audio.onerror = () => {
      if (activeTeacherAudio === audio) activeTeacherAudio = null;
      onError?.();
      if (!cancelled) paceSilently();
    };
    audio.play().catch((e: DOMException) => {
      if (activeTeacherAudio === audio) activeTeacherAudio = null;
      if (!cancelled && e.name !== "AbortError") {
        onError?.();
        paceSilently();
      }
    });
  } else {
    paceSilently();
  }

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    if (activeTeacherAudio) {
      activeTeacherAudio.onended = null;
      activeTeacherAudio.onerror = null;
      activeTeacherAudio.pause();
      activeTeacherAudio = null;
    }
  };
}

/**
 * Replays an exact [startSec, endSec] slice of the English exam audio (e.g. part1.mp3),
 * reusing the cached HTMLAudioElement for that part and stopping cleanly at endSec.
 */
export function playExamClip({
  audioUrl,
  startSec,
  endSec,
  rate = 1,
  onEnd,
  onError,
}: {
  audioUrl: string;
  startSec: number;
  endSec: number;
  rate?: number;
  onEnd?: () => void;
  onError?: () => void;
}): () => void {
  let cancelled = false;
  let ended = false;
  let fallbackTimer: number | undefined;
  stopAllListeningAudio();

  const resolvedUrl = import.meta.env.BASE_URL + audioUrl.replace(/^\//, "");
  const audio = getOrCreateClipAudio(resolvedUrl);
  activeClipAudio = audio;

  const finish = () => {
    if (cancelled || ended) return;
    ended = true;
    window.clearTimeout(fallbackTimer);
    window.cancelAnimationFrame(activeClipRaf);
    if (activeClipAudio === audio) {
      audio.pause();
      activeClipAudio = null;
    }
    onEnd?.();
  };

  const watchTime = () => {
    if (cancelled || ended) return;
    if (audio.currentTime >= endSec) {
      finish();
      return;
    }
    activeClipRaf = window.requestAnimationFrame(watchTime);
  };

  const startPlayback = () => {
    if (cancelled || ended) return;
    try {
      audio.currentTime = Math.max(0, startSec);
      audio.playbackRate = rate;
    } catch {
      // ignore if seeking isn't ready yet
    }
    audio
      .play()
      .then(() => {
        if (!cancelled && !ended) activeClipRaf = window.requestAnimationFrame(watchTime);
      })
      .catch((e: DOMException) => {
        if (cancelled || ended || e.name === "AbortError") return;
        onError?.();
        fallbackTimer = window.setTimeout(
          finish,
          Math.max(2500, ((endSec - startSec) * 1000) / Math.max(0.75, rate)),
        );
      });
  };

  audio.onended = finish;
  audio.onerror = () => {
    if (cancelled || ended) return;
    onError?.();
    finish();
  };

  if (audio.readyState >= 1) {
    startPlayback();
  } else {
    audio.onloadedmetadata = startPlayback;
    audio.load();
  }

  return () => {
    cancelled = true;
    window.clearTimeout(fallbackTimer);
    window.cancelAnimationFrame(activeClipRaf);
    audio.onloadedmetadata = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    if (activeClipAudio === audio) activeClipAudio = null;
  };
}

export function formatTimeMMSS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

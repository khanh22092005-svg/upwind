// Lightweight first-party click & UTM analytics for /ielts-test/, /listening-test/, /reading-test/.
// Captures UTM parameters once on landing, stores them in localStorage across pages,
// and posts beacon events to /api/mock-test/event without blocking UI or polluting console.

export interface UtmFields {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
}

const UTM_STORAGE_KEY = "upwind-utm-v1";
const VID_STORAGE_KEY = "upwind-vid-v1";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

let pageViewSent = false;

function isDemoMode(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("demo") === "1";
  } catch {
    return false;
  }
}

function trimField(raw: string | null | undefined, max = 120): string | undefined {
  const s = (raw ?? "").trim();
  return s ? s.slice(0, max) : undefined;
}

function externalReferrer(): string | undefined {
  try {
    const ref = document.referrer?.trim();
    if (!ref) return undefined;
    const u = new URL(ref);
    if (u.origin === window.location.origin) return undefined;
    return trimField(u.hostname + u.pathname, 120);
  } catch {
    return undefined;
  }
}

export function getSavedUtm(): UtmFields {
  try {
    const raw = localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<UtmFields>;
    const out: UtmFields = {};
    for (const key of UTM_KEYS) {
      const val = trimField(parsed[key]);
      if (val) out[key] = val;
    }
    const ref = trimField(parsed.referrer);
    if (ref) out.referrer = ref;
    return out;
  } catch {
    return {};
  }
}

export function captureUtmFromUrl(): UtmFields {
  const existing = getSavedUtm();
  try {
    const params = new URLSearchParams(window.location.search);
    const incoming: UtmFields = {};
    let hasUtmParam = false;

    for (const key of UTM_KEYS) {
      const val = trimField(params.get(key));
      if (val) {
        incoming[key] = val;
        hasUtmParam = true;
      }
    }

    const ref = externalReferrer();

    if (hasUtmParam) {
      const merged: UtmFields = {
        ...incoming,
        referrer: ref ?? existing.referrer,
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }

    if (ref && !existing.referrer) {
      const merged: UtmFields = { ...existing, referrer: ref };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch {
    // ignore storage / URL errors
  }
  return existing;
}

export function getVisitorId(): string {
  try {
    const existing = localStorage.getItem(VID_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().slice(0, 16)
        : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    localStorage.setItem(VID_STORAGE_KEY, id);
    return id;
  } catch {
    return "anon";
  }
}

export function trackEvent(event: string, target?: string): void {
  if (typeof window === "undefined" || isDemoMode()) return;
  const cleanEvent = trimField(event, 48);
  if (!cleanEvent) return;

  const utm = captureUtmFromUrl();
  const payload = JSON.stringify({
    event: cleanEvent,
    page: trimField(window.location.pathname, 80) ?? "/",
    target: trimField(target, 80),
    visitorId: getVisitorId(),
    utm,
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/mock-test/event", blob)) return;
    }
  } catch {
    // fall through to fetch
  }

  try {
    void fetch("/api/mock-test/event", {
      method: "POST",
      keepalive: true,
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: payload,
    }).catch(() => {
      // silent on static preview / offline
    });
  } catch {
    // ignore
  }
}

export function trackPageView(): void {
  if (typeof window === "undefined" || pageViewSent) return;
  // Always capture UTM params even if ?demo=1 won't send events
  captureUtmFromUrl();
  pageViewSent = true;
  trackEvent("page_view");
}

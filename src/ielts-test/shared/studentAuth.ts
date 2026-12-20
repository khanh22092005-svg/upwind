// Shared student registration & attempt submission for /ielts-test/, /reading-test/, /listening-test/.
// Uses Cloudflare Worker + D1 (/api/mock-test/*) when deployed, with graceful localStorage fallback on static preview.

import { getSavedUtm } from "./analytics";

export interface MockStudent {
  id?: number;
  name: string;
  email: string;
  phone: string;
  loggedInAt: string;
}

export interface StudentFieldErrors {
  name?: string;
  email?: string;
  phone?: string;
}

export const STUDENT_STORAGE_KEY = "upwind-mock-student-v1";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanPhone(raw: string): string {
  return raw.replace(/[\s.\-()]/g, "");
}

export function validateStudentInput(input: {
  name: string;
  email: string;
  phone: string;
}): { ok: true; name: string; email: string; phone: string } | { ok: false; fieldErrors: StudentFieldErrors } {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = input.email.trim().toLowerCase();
  const phone = cleanPhone(input.phone);
  const fieldErrors: StudentFieldErrors = {};

  if (name.length < 2) {
    fieldErrors.name = "Họ và tên cần ít nhất 2 ký tự.";
  } else if (name.length > 100) {
    fieldErrors.name = "Họ và tên tối đa 100 ký tự.";
  }
  if (!EMAIL_RE.test(email)) {
    fieldErrors.email = "Email chưa đúng định dạng (ví dụ: name@example.com).";
  }
  if (!/^\+?\d{9,12}$/.test(phone)) {
    fieldErrors.phone = "Số điện thoại cần từ 9 đến 12 chữ số.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, name, email, phone };
}

export function loadStudent(): MockStudent | null {
  try {
    const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<MockStudent>;
    if (!p.name || !p.email || !p.phone) return null;
    return {
      id: typeof p.id === "number" ? p.id : undefined,
      name: String(p.name),
      email: String(p.email),
      phone: String(p.phone),
      loggedInAt: typeof p.loggedInAt === "string" ? p.loggedInAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveStudentLocal(student: MockStudent): void {
  try {
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(student));
  } catch {
    // ignore storage quota errors
  }
}

export function clearStudentLocal(): void {
  try {
    localStorage.removeItem(STUDENT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export async function registerStudent(input: {
  name: string;
  email: string;
  phone: string;
}): Promise<
  | { ok: true; student: MockStudent; synced: boolean }
  | { ok: false; fieldErrors?: StudentFieldErrors; error?: string }
> {
  const v = validateStudentInput(input);
  if (!v.ok) return { ok: false, fieldErrors: v.fieldErrors };

  const fallbackStudent: MockStudent = {
    name: v.name,
    email: v.email,
    phone: v.phone,
    loggedInAt: new Date().toISOString(),
  };

  try {
    const res = await fetch("/api/mock-test/register", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: v.name,
        email: v.email,
        phone: v.phone,
        utm: getSavedUtm(),
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        ok?: boolean;
        student?: { id?: number; name: string; email: string; phone: string };
      };
      if (data.student) {
        const saved: MockStudent = {
          id: data.student.id,
          name: data.student.name,
          email: data.student.email,
          phone: data.student.phone,
          loggedInAt: new Date().toISOString(),
        };
        saveStudentLocal(saved);
        return { ok: true, student: saved, synced: true };
      }
    }

    if (res.status === 400) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error || "Thông tin chưa hợp lệ, vui lòng kiểm tra lại." };
    }

    // Static preview (no Worker mounted): keep student flowing smoothly with localStorage.
    saveStudentLocal(fallbackStudent);
    return { ok: true, student: fallbackStudent, synced: false };
  } catch {
    saveStudentLocal(fallbackStudent);
    return { ok: true, student: fallbackStudent, synced: false };
  }
}

export async function logoutStudent(): Promise<void> {
  clearStudentLocal();
  try {
    await fetch("/api/mock-test/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {
    // ignore offline / static preview
  }
}

export async function submitMockAttempt(payload: {
  testId: string;
  skill: "reading" | "listening";
  score: number;
  total: number;
  band: number;
  timeSpentSeconds: number;
  wrongNumbers: number[];
  topTraps: { name: string; count: number; questionNumbers: number[] }[];
  answers: Record<number, string | string[] | undefined>;
  student: MockStudent | null;
}): Promise<void> {
  if (!payload.student) return;
  try {
    await fetch("/api/mock-test/submit", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Never block student from seeing diagnostic report if offline or on static preview
  }
}

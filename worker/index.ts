// API for the homework LMS (/homework/). Everything else on upwind.asia is static and served by the
// assets binding; wrangler.jsonc routes only /api/* to this Worker ("run_worker_first").
import { answerKey, gradeHomework, publicHomework } from "../src/homework/grading";
import type { Answers, Homework, ItemResult } from "../src/homework/types";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  /** Teacher password for /homework/#/giao-vien (Worker secret). */
  TEACHER_CODE: string;
  /** Key used to sign login cookies (Worker secret, any long random string). */
  SESSION_SECRET: string;
}

type Session = { r: "s"; sid: number; cid: string } | { r: "t" };

const COOKIE = "hw_session";
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const fail = (status: number, message: string) => json({ error: message }, status);
const nowIso = () => new Date().toISOString();

// ---------- crypto helpers ----------
const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
export async function hashCode(code: string) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(code.trim().toUpperCase()));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function makeCookie(env: Env, s: Session) {
  const payload = b64url(enc.encode(JSON.stringify(s)));
  const value = `${payload}.${await hmac(env.SESSION_SECRET, payload)}`;
  return `${COOKIE}=${value}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 180}`;
}
async function readSession(env: Env, req: Request): Promise<Session | null> {
  const m = (req.headers.get("cookie") || "").match(new RegExp(`${COOKIE}=([^;]+)`));
  if (!m) return null;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig || !safeEqual(sig, await hmac(env.SESSION_SECRET, payload))) return null;
  try {
    return JSON.parse(new TextDecoder().decode(fromB64url(payload)));
  } catch {
    return null;
  }
}

// ---------- data helpers ----------
const hwId = (classId: string, lesson: string) => `${classId}:${lesson}`;

async function loadHomework(env: Env, id: string): Promise<Homework | null> {
  const row = await env.DB.prepare("SELECT content FROM homeworks WHERE id = ?").bind(id).first<{ content: string }>();
  return row ? JSON.parse(row.content) : null;
}

type AnswerRow = {
  section_id: string; q: string; kind: string; value: string | null; self_reason: string | null; review_state: string | null;
  comment: string | null; is_correct: number | null; marks: number | null; max: number | null; error_code: string | null; expected: string | null; explain: string | null;
};

async function storedAnswers(env: Env, submissionId: number) {
  const { results } = await env.DB.prepare("SELECT section_id, q, kind, value, self_reason, review_state, comment, is_correct, marks, max, error_code, expected, explain FROM answers WHERE submission_id = ?")
    .bind(submissionId)
    .all<AnswerRow>();
  const answers: Answers = {};
  for (const r of results) {
    if (r.value == null) continue;
    try {
      const v = JSON.parse(r.value);
      answers[answerKey(r.section_id, r.q)] = v;
    } catch {
      answers[answerKey(r.section_id, r.q)] = r.value;
    }
  }
  return { rows: results, answers };
}

/** Marks a submission with the homework as it is now, so a corrected answer key or explanation reaches everyone.
 *  Imported submissions (results from before the site) keep their stored score and wrong answers. */
async function resultFor(env: Env, hw: Homework, submissionId: number) {
  const { rows, answers } = await storedAnswers(env, submissionId);
  const open = rows
    .filter((r) => r.kind !== "auto")
    .map((r) => ({
      sectionId: r.section_id,
      q: r.q,
      kind: r.kind,
      value: r.value ? JSON.parse(r.value) : "",
      released: r.review_state === "released",
      comment: r.review_state === "released" ? r.comment : null,
      correct: r.review_state === "released" ? r.is_correct : null,
    }));
  const sub = await env.DB.prepare("SELECT imported, summary, score, total FROM submissions WHERE id = ?")
    .bind(submissionId)
    .first<{ imported: number; summary: string | null; score: number | null; total: number | null }>();
  if (sub?.imported) {
    const items = rows
      .filter((r) => r.kind === "auto")
      .map((r) => {
        let value = "";
        try {
          value = String(JSON.parse(r.value || '""'));
        } catch {
          value = r.value || "";
        }
        return {
          sectionId: r.section_id, q: r.q, value, correct: !!r.is_correct, marks: r.marks ?? 0, max: r.max ?? 1,
          expected: r.expected || "", explain: r.explain || undefined, code: r.error_code || undefined, reason: r.self_reason || undefined,
        };
      });
    return { score: sub.score ?? 0, total: sub.total ?? 0, items, open, imported: true, summary: sub.summary ? JSON.parse(sub.summary) : [] };
  }
  const g = gradeHomework(hw, answers);
  const reasons = new Map(rows.map((r) => [answerKey(r.section_id, r.q), r.self_reason]));
  const items = g.items.map((it) => ({ ...it, reason: reasons.get(answerKey(it.sectionId, it.q)) || undefined }));
  return { score: g.score, total: g.total, items, open };
}

function lessonCodeOf(item: ItemResult & { reason?: string }) {
  return item.reason || item.code;
}

const MT_COOKIE = "mt_session";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanPhone(raw: unknown): string {
  return String(raw ?? "").replace(/[\s.\-()]/g, "");
}

function validateLeadInput(raw: { name?: unknown; email?: unknown; phone?: unknown }):
  | { ok: true; name: string; email: string; phone: string }
  | { ok: false; error: string } {
  const name = String(raw.name ?? "").trim().replace(/\s+/g, " ");
  const email = String(raw.email ?? "").trim().toLowerCase();
  const phone = cleanPhone(raw.phone);
  if (name.length < 2 || name.length > 100) return { ok: false, error: "Họ và tên cần từ 2 đến 100 ký tự" };
  if (!EMAIL_RE.test(email) || email.length > 160) return { ok: false, error: "Email chưa đúng định dạng" };
  if (!/^\+?\d{9,12}$/.test(phone)) return { ok: false, error: "Số điện thoại cần từ 9 đến 12 chữ số" };
  return { ok: true, name, email, phone };
}

async function makeMockCookie(env: Env, lid: number, secure: boolean) {
  const payload = b64url(enc.encode(JSON.stringify({ mt: 1, lid })));
  const value = `${payload}.${await hmac(env.SESSION_SECRET, payload)}`;
  return `${MT_COOKIE}=${value}; Path=/api/mock-test; HttpOnly; ${secure ? "Secure; " : ""}SameSite=Lax; Max-Age=${60 * 60 * 24 * 180}`;
}

async function readMockSession(env: Env, req: Request): Promise<number | null> {
  const m = (req.headers.get("cookie") || "").match(new RegExp(`${MT_COOKIE}=([^;]+)`));
  if (!m) return null;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig || !safeEqual(sig, await hmac(env.SESSION_SECRET, payload))) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromB64url(payload))) as { mt?: number; lid?: number };
    return parsed.mt === 1 && typeof parsed.lid === "number" ? parsed.lid : null;
  } catch {
    return null;
  }
}

interface UtmFields {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  referrer: string | null;
}

function cleanStr(raw: unknown, max = 120): string | null {
  const s = String(raw ?? "").trim();
  return s ? s.slice(0, max) : null;
}

function cleanUtm(raw: unknown): UtmFields {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    utm_source: cleanStr(obj.utm_source),
    utm_medium: cleanStr(obj.utm_medium),
    utm_campaign: cleanStr(obj.utm_campaign),
    utm_content: cleanStr(obj.utm_content),
    utm_term: cleanStr(obj.utm_term),
    referrer: cleanStr(obj.referrer),
  };
}

async function upsertMockLead(
  env: Env,
  lead: { name: string; email: string; phone: string },
  utm?: UtmFields,
) {
  const now = nowIso();
  const u = utm ?? cleanUtm(null);
  await env.DB.prepare(
    `INSERT INTO mock_leads (
       name, email, phone, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer, created_at, updated_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(email) DO UPDATE SET
       name = excluded.name,
       phone = excluded.phone,
       updated_at = excluded.updated_at,
       utm_source = COALESCE(mock_leads.utm_source, excluded.utm_source),
       utm_medium = COALESCE(mock_leads.utm_medium, excluded.utm_medium),
       utm_campaign = COALESCE(mock_leads.utm_campaign, excluded.utm_campaign),
       utm_content = COALESCE(mock_leads.utm_content, excluded.utm_content),
       utm_term = COALESCE(mock_leads.utm_term, excluded.utm_term),
       referrer = COALESCE(mock_leads.referrer, excluded.referrer)`,
  )
    .bind(
      lead.name,
      lead.email,
      lead.phone,
      u.utm_source,
      u.utm_medium,
      u.utm_campaign,
      u.utm_content,
      u.utm_term,
      u.referrer,
      now,
      now,
    )
    .run();
  return env.DB.prepare("SELECT id, name, email, phone FROM mock_leads WHERE email = ?")
    .bind(lead.email)
    .first<{ id: number; name: string; email: string; phone: string }>();
}

async function mockTestApi(
  req: Request,
  env: Env,
  url: URL,
  path: string,
  method: string,
  body: <T>() => Promise<T>,
): Promise<Response> {
  const secure = url.protocol === "https:";

  if (method === "POST" && path === "/api/mock-test/register") {
    const raw = await body<{ name?: unknown; email?: unknown; phone?: unknown; utm?: unknown }>();
    const v = validateLeadInput(raw);
    if (!v.ok) return fail(400, v.error);
    const student = await upsertMockLead(env, v, cleanUtm(raw.utm));
    if (!student) return fail(500, "Không lưu được thông tin học viên");
    return json(
      { ok: true, student },
      200,
      { "set-cookie": await makeMockCookie(env, student.id, secure) },
    );
  }

  if (method === "POST" && path === "/api/mock-test/event") {
    const b = await body<{
      event?: unknown;
      page?: unknown;
      target?: unknown;
      visitorId?: unknown;
      utm?: unknown;
    }>();
    const event = cleanStr(b.event, 48);
    if (!event) return fail(400, "Thiếu tên sự kiện");
    const page = cleanStr(b.page, 80) ?? "/";
    const target = cleanStr(b.target, 80);
    const visitorId = cleanStr(b.visitorId, 48);
    const u = cleanUtm(b.utm);
    const leadId = await readMockSession(env, req);
    await env.DB.prepare(
      `INSERT INTO mock_events (
         event, page, target, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer, visitor_id, lead_id, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        event,
        page,
        target,
        u.utm_source,
        u.utm_medium,
        u.utm_campaign,
        u.utm_content,
        u.utm_term,
        u.referrer,
        visitorId,
        leadId,
        nowIso(),
      )
      .run();
    return json({ ok: true });
  }

  if (method === "GET" && path === "/api/mock-test/me") {
    const lid = await readMockSession(env, req);
    if (!lid) return json({ student: null });
    const student = await env.DB.prepare("SELECT id, name, email, phone FROM mock_leads WHERE id = ?")
      .bind(lid)
      .first<{ id: number; name: string; email: string; phone: string }>();
    return json({ student: student ?? null });
  }

  if (method === "POST" && path === "/api/mock-test/logout") {
    return json(
      { ok: true },
      200,
      { "set-cookie": `${MT_COOKIE}=; Path=/api/mock-test; HttpOnly; ${secure ? "Secure; " : ""}SameSite=Lax; Max-Age=0` },
    );
  }

  if (method === "POST" && path === "/api/mock-test/submit") {
    const b = await body<{
      testId?: unknown;
      skill?: unknown;
      score?: unknown;
      total?: unknown;
      band?: unknown;
      timeSpentSeconds?: unknown;
      wrongNumbers?: unknown;
      topTraps?: unknown;
      answers?: unknown;
      student?: { name?: unknown; email?: unknown; phone?: unknown };
    }>();

    let leadId = await readMockSession(env, req);
    if (!leadId && b.student) {
      const v = validateLeadInput(b.student);
      if (v.ok) {
        const lead = await upsertMockLead(env, v);
        leadId = lead?.id ?? null;
      }
    }
    if (!leadId) return fail(401, "Chưa đăng nhập thông tin học viên");

    const testId = String(b.testId ?? "").slice(0, 80);
    const skill = String(b.skill ?? "").slice(0, 20);
    const score = Number(b.score ?? 0);
    const total = Number(b.total ?? 40);
    const band = Number(b.band ?? 0);
    const timeSpent = Math.max(0, Math.round(Number(b.timeSpentSeconds ?? 0)));
    if (!testId || !skill) return fail(400, "Thiếu thông tin bài thi");

    const res = await env.DB.prepare(
      `INSERT INTO mock_attempts
       (lead_id, test_id, skill, score, total, band, time_spent_seconds, wrong_numbers, top_traps, answers, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        leadId,
        testId,
        skill,
        score,
        total,
        band,
        timeSpent,
        JSON.stringify(Array.isArray(b.wrongNumbers) ? b.wrongNumbers : []),
        JSON.stringify(Array.isArray(b.topTraps) ? b.topTraps : []),
        JSON.stringify(b.answers && typeof b.answers === "object" ? b.answers : {}),
        nowIso(),
      )
      .run();

    return json({ ok: true, attemptId: res.meta.last_row_id ?? null });
  }

  return fail(404, "Không có trang này");
}

// ---------- routes ----------
async function handle(req: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, "");
  const method = req.method;
  const body = async <T>() => (await req.json().catch(() => ({}))) as T;

  if (path.startsWith("/api/mock-test/")) {
    return mockTestApi(req, env, url, path, method, body);
  }

  // Public: list students of a class once the class code is right.
  if (method === "POST" && path === "/api/class") {
    const { classId, code } = await body<{ classId?: string; code?: string }>();
    if (!classId || !code) return fail(400, "Thiếu mã lớp");
    const cls = await env.DB.prepare("SELECT id, name, code_hash FROM classes WHERE id = ?").bind(classId.toLowerCase()).first<{ id: string; name: string; code_hash: string | null }>();
    if (!cls?.code_hash || !safeEqual(cls.code_hash, await hashCode(code))) return fail(403, "Mã lớp chưa đúng");
    const { results } = await env.DB.prepare("SELECT id, name FROM students WHERE class_id = ? AND active = 1 ORDER BY name").bind(cls.id).all();
    return json({ class: { id: cls.id, name: cls.name }, students: results });
  }

  if (method === "POST" && path === "/api/login") {
    const { classId, code, studentId } = await body<{ classId?: string; code?: string; studentId?: number }>();
    const cls = await env.DB.prepare("SELECT id, code_hash FROM classes WHERE id = ?").bind(String(classId).toLowerCase()).first<{ id: string; code_hash: string | null }>();
    if (!cls?.code_hash || !code || !safeEqual(cls.code_hash, await hashCode(code))) return fail(403, "Mã lớp chưa đúng");
    const st = await env.DB.prepare("SELECT id FROM students WHERE id = ? AND class_id = ? AND active = 1").bind(studentId, cls.id).first();
    if (!st) return fail(404, "Không tìm thấy học viên");
    return json({ ok: true }, 200, { "set-cookie": await makeCookie(env, { r: "s", sid: Number(studentId), cid: cls.id }) });
  }

  if (method === "POST" && path === "/api/teacher/login") {
    const { code } = await body<{ code?: string }>();
    if (!env.TEACHER_CODE || !code || !safeEqual(code.trim(), env.TEACHER_CODE)) return fail(403, "Mã giáo viên chưa đúng");
    return json({ ok: true }, 200, { "set-cookie": await makeCookie(env, { r: "t" }) });
  }

  if (method === "POST" && path === "/api/logout")
    return json({ ok: true }, 200, { "set-cookie": `${COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });

  const session = await readSession(env, req);
  if (!session) return fail(401, "Chưa đăng nhập");

  if (path.startsWith("/api/teacher/")) {
    if (session.r !== "t") return fail(403, "Chỉ dành cho giáo viên");
    return teacher(req, env, path, method, body);
  }
  if (session.r !== "s") return fail(403, "Đăng nhập bằng tài khoản học viên");
  return student(req, env, session, path, method, body);
}

async function student(req: Request, env: Env, s: { sid: number; cid: string }, path: string, method: string, body: <T>() => Promise<T>) {
  if (method === "GET" && path === "/api/me") {
    const me = await env.DB.prepare("SELECT s.id, s.name, c.id AS class_id, c.name AS class_name FROM students s JOIN classes c ON c.id = s.class_id WHERE s.id = ?")
      .bind(s.sid)
      .first();
    if (!me) return fail(401, "Chưa đăng nhập");
    const { results } = await env.DB.prepare(
      `SELECT h.lesson, h.title, h.lesson_date, h.due_at, sub.submitted_at, sub.is_late, sub.score, sub.total, sub.draft IS NOT NULL AS has_draft
         FROM homeworks h LEFT JOIN submissions sub ON sub.homework_id = h.id AND sub.student_id = ?
        WHERE h.class_id = ? AND h.status = 'approved' ORDER BY h.lesson_date DESC`,
    )
      .bind(s.sid, s.cid)
      .all();
    return json({ me, homeworks: results });
  }

  if (method === "GET" && path === "/api/errors") {
    const { results } = await env.DB.prepare(
      `SELECT sub.id, h.id AS hid, h.lesson, h.lesson_date, sub.is_late FROM submissions sub JOIN homeworks h ON h.id = sub.homework_id
        WHERE sub.student_id = ? AND sub.submitted_at IS NOT NULL ORDER BY h.lesson_date DESC`,
    )
      .bind(s.sid)
      .all<{ id: number; hid: string; lesson: string; lesson_date: string; is_late: number }>();
    const out: unknown[] = [];
    let score = 0,
      total = 0;
    for (const sub of results) {
      const hw = await loadHomework(env, sub.hid);
      if (!hw) continue;
      const r = await resultFor(env, hw, sub.id);
      score += r.score;
      total += r.total;
      for (const it of r.items) {
        if (it.correct) continue;
        const sec = hw.sections.find((x) => x.id === it.sectionId);
        out.push({ lesson: sub.lesson, date: sub.lesson_date, late: !!sub.is_late, test: sec?.kind === "auto" ? sec.test : "", ...it, code: lessonCodeOf(it) });
      }
    }
    return json({ score, total, homeworks: results.length, errors: out });
  }

  const m = path.match(/^\/api\/hw\/([^/]+)(?:\/(draft|submit|reason))?$/);
  if (!m) return fail(404, "Không có trang này");
  const id = hwId(s.cid, decodeURIComponent(m[1]));
  const row = await env.DB.prepare("SELECT content, status, due_at FROM homeworks WHERE id = ?").bind(id).first<{ content: string; status: string; due_at: string }>();
  if (!row || row.status !== "approved") return fail(404, "Bài tập chưa mở");
  const hw: Homework = JSON.parse(row.content);
  let sub = await env.DB.prepare("SELECT id, draft, submitted_at, is_late FROM submissions WHERE homework_id = ? AND student_id = ?")
    .bind(id, s.sid)
    .first<{ id: number; draft: string | null; submitted_at: string | null; is_late: number | null }>();

  if (method === "GET" && !m[2]) {
    const result = sub?.submitted_at ? await resultFor(env, hw, sub.id) : null;
    if (hw.archived && !result) return json({ homework: publicHomework(hw), draft: {}, submittedAt: null, late: false, result: null, archived: true });
    return json({ homework: publicHomework(hw), draft: sub?.draft ? JSON.parse(sub.draft) : {}, submittedAt: sub?.submitted_at ?? null, late: !!sub?.is_late, result });
  }

  if (method === "PUT" && m[2] === "draft") {
    const { answers } = await body<{ answers?: Answers }>();
    const draft = JSON.stringify(answers ?? {});
    if (sub) await env.DB.prepare("UPDATE submissions SET draft = ? WHERE id = ?").bind(draft, sub.id).run();
    else
      await env.DB.prepare("INSERT INTO submissions (homework_id, student_id, draft, started_at, device) VALUES (?, ?, ?, ?, ?)")
        .bind(id, s.sid, draft, nowIso(), (req.headers.get("user-agent") || "").slice(0, 200))
        .run();
    return json({ ok: true });
  }

  if (method === "POST" && m[2] === "submit") {
    if (hw.archived) return fail(400, "Bài này làm trên Google Doc trước khi có trang web, không nộp lại ở đây được");
    if (sub?.submitted_at) return json({ already: true, result: await resultFor(env, hw, sub.id), late: !!sub.is_late });
    const { answers = {} } = await body<{ answers?: Answers }>();
    const at = nowIso();
    const late = new Date(at) > new Date(row.due_at) ? 1 : 0;
    if (!sub) {
      await env.DB.prepare("INSERT INTO submissions (homework_id, student_id, started_at, device) VALUES (?, ?, ?, ?)")
        .bind(id, s.sid, at, (req.headers.get("user-agent") || "").slice(0, 200))
        .run();
      sub = await env.DB.prepare("SELECT id, draft, submitted_at, is_late FROM submissions WHERE homework_id = ? AND student_id = ?").bind(id, s.sid).first();
    }
    const g = gradeHomework(hw, answers);
    const stmts: D1PreparedStatement[] = [];
    const ins = env.DB.prepare(
      "INSERT OR REPLACE INTO answers (submission_id, section_id, q, kind, value, is_correct, marks, max, error_code, review_state) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    for (const it of g.items)
      stmts.push(ins.bind(sub!.id, it.sectionId, it.q, "auto", JSON.stringify(answers[answerKey(it.sectionId, it.q)] ?? ""), it.correct ? 1 : 0, it.marks, it.max, it.code ?? null, null));
    for (const sec of hw.sections) {
      if (sec.kind === "open")
        for (const it of sec.items) stmts.push(ins.bind(sub!.id, sec.id, it.q, "open", JSON.stringify(answers[answerKey(sec.id, it.q)] ?? ""), null, null, null, null, "not_marked"));
      if (sec.kind === "writing") stmts.push(ins.bind(sub!.id, sec.id, "essay", "writing", JSON.stringify(answers[answerKey(sec.id, "essay")] ?? ""), null, null, null, null, "not_marked"));
    }
    stmts.push(
      env.DB.prepare("UPDATE submissions SET submitted_at = ?, is_late = ?, score = ?, total = ?, draft = ? WHERE id = ?").bind(at, late, g.score, g.total, JSON.stringify(answers), sub!.id),
    );
    await env.DB.batch(stmts);
    return json({ result: await resultFor(env, hw, sub!.id), late: !!late });
  }

  if (method === "PUT" && m[2] === "reason") {
    if (!sub?.submitted_at) return fail(400, "Chưa nộp bài");
    const { sectionId, q, reason } = await body<{ sectionId?: string; q?: string; reason?: string }>();
    await env.DB.prepare("UPDATE answers SET self_reason = ? WHERE submission_id = ? AND section_id = ? AND q = ?").bind(reason || null, sub.id, sectionId, q).run();
    return json({ ok: true });
  }
  return fail(405, "Không hỗ trợ");
}

async function teacher(req: Request, env: Env, path: string, method: string, body: <T>() => Promise<T>) {
  if (method === "GET" && path === "/api/teacher/classes") {
    const { results: classes } = await env.DB.prepare("SELECT id, name, code_hash IS NOT NULL AS has_code FROM classes ORDER BY id").all();
    const { results: students } = await env.DB.prepare("SELECT id, class_id, name, active FROM students ORDER BY name").all();
    return json({ classes, students });
  }

  let m = path.match(/^\/api\/teacher\/classes\/([^/]+)$/);
  if (m && method === "PUT") {
    const id = decodeURIComponent(m[1]).toLowerCase();
    const { name, code, students = [] } = await body<{ name?: string; code?: string; students?: string[] }>();
    const names = [...new Set(students.map((n) => n.trim()).filter(Boolean))];
    const stmts = [
      env.DB.prepare("INSERT INTO classes (id, name) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name").bind(id, name || id),
      env.DB.prepare("UPDATE students SET active = 0 WHERE class_id = ?").bind(id),
      ...names.map((n) => env.DB.prepare("INSERT INTO students (class_id, name) VALUES (?, ?) ON CONFLICT(class_id, name) DO UPDATE SET active = 1").bind(id, n)),
    ];
    if (code?.trim()) stmts.push(env.DB.prepare("UPDATE classes SET code_hash = ? WHERE id = ?").bind(await hashCode(code), id));
    await env.DB.batch(stmts);
    return json({ ok: true });
  }

  if (method === "GET" && path === "/api/teacher/overview") {
    const classId = new URL(req.url).searchParams.get("class") || "";
    const { results: students } = await env.DB.prepare("SELECT id, name FROM students WHERE class_id = ? AND active = 1 ORDER BY name").bind(classId).all<{ id: number; name: string }>();
    const { results: hws } = await env.DB.prepare("SELECT id, lesson, title, lesson_date, due_at, status, content FROM homeworks WHERE class_id = ? ORDER BY lesson_date").bind(classId).all<{
      id: string; lesson: string; title: string; lesson_date: string; due_at: string; status: string; content: string;
    }>();
    const { results: subs } = await env.DB.prepare(
      "SELECT sub.id, sub.homework_id, sub.student_id, sub.submitted_at, sub.is_late, sub.device FROM submissions sub JOIN homeworks h ON h.id = sub.homework_id WHERE h.class_id = ?",
    )
      .bind(classId)
      .all<{ id: number; homework_id: string; student_id: number; submitted_at: string | null; is_late: number; device: string }>();
    const parsed = new Map(hws.map((h) => [h.id, JSON.parse(h.content) as Homework]));
    const cells: unknown[] = [];
    const codes: Record<number, Record<string, number>> = {};
    for (const sub of subs) {
      const hw = parsed.get(sub.homework_id)!;
      if (!sub.submitted_at) {
        cells.push({ homeworkId: sub.homework_id, studentId: sub.student_id, started: true });
        continue;
      }
      const r = await resultFor(env, hw, sub.id);
      const pending = r.open.filter((o) => !o.released).length;
      cells.push({ id: sub.id, homeworkId: sub.homework_id, studentId: sub.student_id, submittedAt: sub.submitted_at, late: !!sub.is_late, score: r.score, total: r.total, pending, device: sub.device });
      for (const it of r.items) if (!it.correct) {
        const c = lessonCodeOf(it) || "?";
        const bucket = (codes[sub.student_id] ??= {});
        bucket[c] = (bucket[c] || 0) + 1;
      }
    }
    return json({ students, homeworks: hws.map(({ content, ...h }) => h), cells, codes });
  }

  if (method === "GET" && path === "/api/teacher/hw") {
    const classId = new URL(req.url).searchParams.get("class") || "";
    const { results } = await env.DB.prepare("SELECT id, lesson, title, lesson_date, due_at, status, updated_at FROM homeworks WHERE class_id = ? ORDER BY lesson_date DESC").bind(classId).all();
    return json({ homeworks: results });
  }

  m = path.match(/^\/api\/teacher\/hw\/([^/]+)\/([^/]+)(\/stats)?$/);
  if (m) {
    const classId = decodeURIComponent(m[1]).toLowerCase();
    const lesson = decodeURIComponent(m[2]);
    const id = hwId(classId, lesson);
    if (method === "GET" && !m[3]) {
      const row = await env.DB.prepare("SELECT content, status FROM homeworks WHERE id = ?").bind(id).first<{ content: string; status: string }>();
      // The status column is the source of truth (the content copy can lag behind).
      return row ? json({ homework: { ...JSON.parse(row.content), status: row.status } }) : fail(404, "Chưa có bài này");
    }
    if (method === "GET" && m[3]) {
      const hw = await loadHomework(env, id);
      if (!hw) return fail(404, "Chưa có bài này");
      const { results: subs } = await env.DB.prepare("SELECT id FROM submissions WHERE homework_id = ? AND submitted_at IS NOT NULL").bind(id).all<{ id: number }>();
      const stats: Record<string, { wrong: number; done: number; values: Record<string, number> }> = {};
      for (const sub of subs) {
        const r = await resultFor(env, hw, sub.id);
        for (const it of r.items) {
          const k = answerKey(it.sectionId, it.q);
          const st = (stats[k] ??= { wrong: 0, done: 0, values: {} });
          st.done++;
          if (!it.correct) {
            st.wrong++;
            const v = it.value || "(bỏ trống)";
            st.values[v] = (st.values[v] || 0) + 1;
          }
        }
      }
      return json({ submitted: subs.length, stats });
    }
    if (method === "PUT") {
      const { homework } = await body<{ homework?: Homework }>();
      if (!homework?.sections || !homework.title || !homework.due) return fail(400, "Thiếu nội dung bài");
      const hw: Homework = { ...homework, classId, lesson };
      const cls = await env.DB.prepare("SELECT id FROM classes WHERE id = ?").bind(classId).first();
      if (!cls) await env.DB.prepare("INSERT INTO classes (id, name) VALUES (?, ?)").bind(classId, classId).run();
      await env.DB.prepare(
        `INSERT INTO homeworks (id, class_id, lesson, title, lesson_date, due_at, status, content, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET title = excluded.title, lesson_date = excluded.lesson_date, due_at = excluded.due_at,
           status = excluded.status, content = excluded.content, updated_at = excluded.updated_at`,
      )
        .bind(id, classId, lesson, hw.title, hw.date, hw.due, hw.status === "approved" ? "approved" : "draft", JSON.stringify(hw), nowIso())
        .run();
      // Keep stored scores and late flags in step with the (possibly corrected) key and deadline.
      const { results: subs } = await env.DB.prepare("SELECT id, submitted_at FROM submissions WHERE homework_id = ? AND submitted_at IS NOT NULL").bind(id).all<{ id: number; submitted_at: string }>();
      for (const sub of subs) {
        const r = await resultFor(env, hw, sub.id);
        await env.DB.prepare("UPDATE submissions SET score = ?, total = ?, is_late = ? WHERE id = ?")
          .bind(r.score, r.total, new Date(sub.submitted_at) > new Date(hw.due) ? 1 : 0, sub.id)
          .run();
      }
      return json({ ok: true });
    }
  }

  // Results from before the site: one submission per student per lesson, with its score and wrong answers as graded.
  if (method === "POST" && path === "/api/teacher/import") {
    const b = await body<{
      classId: string; lesson: string; student: string; submittedAt: string; late: boolean; score: number; total: number;
      summary: unknown[]; errors: { sectionId: string; q: string; value: string; expected: string; explain?: string; code?: string }[];
    }>();
    const classId = String(b.classId || "").toLowerCase();
    const id = hwId(classId, b.lesson);
    if (!(await env.DB.prepare("SELECT id FROM homeworks WHERE id = ?").bind(id).first())) return fail(404, `Chưa có bài ${b.lesson}`);
    const st = await env.DB.prepare("SELECT id FROM students WHERE class_id = ? AND name = ?").bind(classId, b.student).first<{ id: number }>();
    if (!st) return fail(404, `Không có học viên ${b.student}`);
    const old = await env.DB.prepare("SELECT id FROM submissions WHERE homework_id = ? AND student_id = ?").bind(id, st.id).first<{ id: number }>();
    if (old) await env.DB.batch([env.DB.prepare("DELETE FROM answers WHERE submission_id = ?").bind(old.id), env.DB.prepare("DELETE FROM submissions WHERE id = ?").bind(old.id)]);
    await env.DB.prepare(
      "INSERT INTO submissions (homework_id, student_id, started_at, submitted_at, is_late, score, total, device, imported, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
    )
      .bind(id, st.id, b.submittedAt, b.submittedAt, b.late ? 1 : 0, b.score, b.total, "Google Doc (nhập từ trước)", JSON.stringify(b.summary ?? []))
      .run();
    const sub = await env.DB.prepare("SELECT id FROM submissions WHERE homework_id = ? AND student_id = ?").bind(id, st.id).first<{ id: number }>();
    const ins = env.DB.prepare(
      "INSERT OR REPLACE INTO answers (submission_id, section_id, q, kind, value, is_correct, marks, max, error_code, expected, explain) VALUES (?, ?, ?, 'auto', ?, 0, 0, 1, ?, ?, ?)",
    );
    const seen = new Set<string>();
    const stmts = [];
    for (const e of b.errors ?? []) {
      // Two wrong letters in one "choose TWO" question become q "17-18" and "17-18 (2)".
      let q = e.q;
      for (let n = 2; seen.has(`${e.sectionId}/${q}`); n++) q = `${e.q} (${n})`;
      seen.add(`${e.sectionId}/${q}`);
      stmts.push(ins.bind(sub!.id, e.sectionId, q, JSON.stringify(e.value ?? ""), e.code ?? null, e.expected ?? "", e.explain ?? null));
    }
    if (stmts.length) await env.DB.batch(stmts);
    return json({ ok: true, submissionId: sub!.id, errors: stmts.length });
  }

  if (method === "GET" && path === "/api/teacher/mock-attempts") {
    const { results } = await env.DB.prepare(
      `SELECT a.id, a.test_id, a.skill, a.score, a.total, a.band, a.time_spent_seconds,
              a.wrong_numbers, a.top_traps, a.submitted_at,
              l.id AS lead_id, l.name, l.email, l.phone, l.utm_source, l.utm_campaign
         FROM mock_attempts a
         JOIN mock_leads l ON l.id = a.lead_id
        ORDER BY a.submitted_at DESC
        LIMIT 200`,
    ).all();
    return json({ attempts: results });
  }

  if (method === "GET" && path === "/api/teacher/mock-analytics") {
    const rawDays = Number(new URL(req.url).searchParams.get("days") || "30");
    const days = Number.isFinite(rawDays) ? Math.min(365, Math.max(1, Math.round(rawDays))) : 30;
    const since = new Date(Date.now() - days * 86400_000).toISOString();

    const [totals, leadsCount, attemptsCount, byEvent, byPage, byClick, byUtm, leadsByUtm, recentEvents] =
      await Promise.all([
        env.DB.prepare(
          "SELECT COUNT(*) AS events, COUNT(DISTINCT visitor_id) AS uniqueVisitors FROM mock_events WHERE created_at >= ?",
        )
          .bind(since)
          .first<{ events: number; uniqueVisitors: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS leads FROM mock_leads WHERE created_at >= ?")
          .bind(since)
          .first<{ leads: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS attempts FROM mock_attempts WHERE submitted_at >= ?")
          .bind(since)
          .first<{ attempts: number }>(),
        env.DB.prepare(
          "SELECT event, COUNT(*) AS count FROM mock_events WHERE created_at >= ? GROUP BY event ORDER BY count DESC",
        )
          .bind(since)
          .all(),
        env.DB.prepare(
          "SELECT page, COUNT(*) AS count FROM mock_events WHERE created_at >= ? AND event = 'page_view' GROUP BY page ORDER BY count DESC",
        )
          .bind(since)
          .all(),
        env.DB.prepare(
          "SELECT event, target, COUNT(*) AS count FROM mock_events WHERE created_at >= ? AND target IS NOT NULL GROUP BY event, target ORDER BY count DESC LIMIT 40",
        )
          .bind(since)
          .all(),
        env.DB.prepare(
          `SELECT COALESCE(utm_source, '(direct)') AS utm_source,
                  COALESCE(utm_medium, '') AS utm_medium,
                  COALESCE(utm_campaign, '') AS utm_campaign,
                  COUNT(*) AS events,
                  COUNT(DISTINCT visitor_id) AS visitors,
                  SUM(CASE WHEN event = 'page_view' THEN 1 ELSE 0 END) AS pageViews
             FROM mock_events
            WHERE created_at >= ?
            GROUP BY utm_source, utm_medium, utm_campaign
            ORDER BY pageViews DESC, events DESC
            LIMIT 50`,
        )
          .bind(since)
          .all(),
        env.DB.prepare(
          `SELECT COALESCE(utm_source, '(direct)') AS utm_source,
                  COALESCE(utm_campaign, '') AS utm_campaign,
                  COUNT(*) AS leads
             FROM mock_leads
            WHERE created_at >= ?
            GROUP BY utm_source, utm_campaign
            ORDER BY leads DESC
            LIMIT 50`,
        )
          .bind(since)
          .all(),
        env.DB.prepare(
          `SELECT id, event, page, target, utm_source, utm_medium, utm_campaign, referrer, visitor_id, created_at
             FROM mock_events
            WHERE created_at >= ?
            ORDER BY created_at DESC
            LIMIT 50`,
        )
          .bind(since)
          .all(),
      ]);

    return json({
      days,
      since,
      totals: {
        events: totals?.events ?? 0,
        uniqueVisitors: totals?.uniqueVisitors ?? 0,
        leads: leadsCount?.leads ?? 0,
        attempts: attemptsCount?.attempts ?? 0,
      },
      byEvent: byEvent.results,
      byPage: byPage.results,
      byClick: byClick.results,
      byUtm: byUtm.results,
      leadsByUtm: leadsByUtm.results,
      recentEvents: recentEvents.results,
    });
  }

  m = path.match(/^\/api\/teacher\/submissions\/(\d+)\/reset$/);
  if (m && method === "POST") {
    const sid = Number(m[1]);
    await env.DB.batch([env.DB.prepare("DELETE FROM answers WHERE submission_id = ?").bind(sid), env.DB.prepare("DELETE FROM submissions WHERE id = ?").bind(sid)]);
    return json({ ok: true });
  }
  return fail(404, "Không có trang này");
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    try {
      return await handle(req, env, url);
    } catch (e) {
      console.error(e);
      return fail(500, "Lỗi máy chủ, thử lại sau ít phút");
    }
  },
} satisfies ExportedHandler<Env>;

import { useEffect, useRef, useState, type FormEvent } from "react";
import { UserIcon, XIcon } from "./Icons";
import {
  registerStudent,
  type MockStudent,
  type StudentFieldErrors,
} from "./studentAuth";

export function StudentLoginModal({
  open,
  title = "Nhập thông tin trước khi làm bài",
  subtitle = "Kết quả Band điểm và báo cáo bẫy sai sẽ được lưu theo thông tin của bạn.",
  submitLabel = "Xác nhận & Bắt đầu làm bài",
  initialStudent,
  onClose,
  onSuccess,
}: {
  open: boolean;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  initialStudent?: MockStudent | null;
  onClose: () => void;
  onSuccess: (student: MockStudent) => void;
}) {
  const [name, setName] = useState(initialStudent?.name ?? "");
  const [email, setEmail] = useState(initialStudent?.email ?? "");
  const [phone, setPhone] = useState(initialStudent?.phone ?? "");
  const [fieldErrors, setFieldErrors] = useState<StudentFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(initialStudent?.name ?? "");
    setEmail(initialStudent?.email ?? "");
    setPhone(initialStudent?.phone ?? "");
    setFieldErrors({});
    setFormError(null);
    const t = window.setTimeout(() => nameRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [open, initialStudent]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);
    const res = await registerStudent({ name, email, phone });
    setSubmitting(false);
    if (!res.ok) {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      if (res.error) setFormError(res.error);
      return;
    }
    onSuccess(res.student);
  };

  return (
    <div
      className="uw-login-backdrop"
      role="presentation"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="uw-login-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="uw-login-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="uw-login-close"
          onClick={onClose}
          disabled={submitting}
          aria-label="Đóng hộp đăng nhập"
        >
          <XIcon size={18} />
        </button>

        <div className="uw-login-head">
          <span className="uw-login-icon" aria-hidden="true">
            <UserIcon size={20} />
          </span>
          <div>
            <h2 id="uw-login-title">{title}</h2>
            <p>{subtitle}</p>
          </div>
        </div>

        <form className="uw-login-form" onSubmit={handleSubmit} noValidate>
          <div className="uw-field">
            <label htmlFor="uw-student-name">Họ và tên</label>
            <input
              ref={nameRef}
              id="uw-student-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Ví dụ: Nguyễn Minh Anh"
              value={name}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "uw-err-name" : undefined}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
              }}
            />
            {fieldErrors.name && (
              <span id="uw-err-name" className="uw-field-error" role="alert">
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div className="uw-field">
            <label htmlFor="uw-student-email">Email</label>
            <input
              id="uw-student-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              value={email}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "uw-err-email" : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
            />
            {fieldErrors.email && (
              <span id="uw-err-email" className="uw-field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="uw-field">
            <label htmlFor="uw-student-phone">Số điện thoại / Zalo</label>
            <input
              id="uw-student-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="09xx xxx xxx"
              value={phone}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? "uw-err-phone" : undefined}
              onChange={(e) => {
                setPhone(e.target.value);
                if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
              }}
            />
            {fieldErrors.phone && (
              <span id="uw-err-phone" className="uw-field-error" role="alert">
                {fieldErrors.phone}
              </span>
            )}
          </div>

          {formError && (
            <p className="uw-form-error" role="alert">
              {formError}
            </p>
          )}

          <p className="uw-login-note">
            Thông tin chỉ dùng để lưu kết quả Band và gửi nhận xét học tập từ UpWind.
          </p>

          <div className="uw-login-actions">
            <button type="button" className="uw-login-btn ghost" onClick={onClose} disabled={submitting}>
              Để sau
            </button>
            <button type="submit" className="uw-login-btn primary" disabled={submitting}>
              {submitting ? "Đang lưu..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

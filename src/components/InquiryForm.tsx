"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent, type ReactNode } from "react";
import { submitInquiry } from "@/lib/submit-inquiry";
import {
  HONEYPOT_FIELD,
  INQUIRY_FIELDS,
  LIMITS,
  PROJECT_TYPES,
  readInquiryForm,
  validateInquiry,
  type FieldErrors,
  type InquiryField,
  type InquiryState,
} from "@/lib/inquiry";
import { CheckIcon, SendIcon } from "./Icons";

const EMPTY: Record<InquiryField, string> = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  project_type: "",
  project_description: "",
};

const INITIAL_STATE: InquiryState = { status: "idle" };

export function InquiryForm() {
  const [state, formAction, pending] = useActionState(submitInquiry, INITIAL_STATE);
  const [values, setValues] = useState(EMPTY);
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const showSuccess = state.status === "success" && state.submittedAt !== dismissedAt;
  const serverErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const errors: FieldErrors = clientErrors ?? serverErrors;
  const formMessage = clientErrors
    ? Object.values(clientErrors).some(Boolean)
      ? "Some details need fixing. Check the highlighted fields."
      : null
    : state.status === "error"
      ? state.message
      : null;

  function update(field: InquiryField, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) {
      setClientErrors({ ...errors, [field]: undefined });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const check = validateInquiry(readInquiryForm(formData));

    if (!check.success) {
      setClientErrors(check.fieldErrors);
      const first = INQUIRY_FIELDS.find((f) => check.fieldErrors[f]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setClientErrors(null);
    startTransition(() => formAction(formData));
  }

  function startOver() {
    if (state.status === "success") setDismissedAt(state.submittedAt);
    setValues(EMPTY);
    setClientErrors(null);
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[name='full_name']")?.focus());
  }

  const stage = showSuccess ? 3 : pending ? 2 : 1;

  return (
    <div className="inquiry node-trigger" data-stage={stage}>
      <div className="inquiry-head">
        <span className="node-tag">
          <span className="node-glyph">
            <SendIcon />
          </span>
          New enquiry
        </span>
        <ol className="inquiry-steps" aria-label="Progress">
          <li data-on={stage >= 1}>Your details</li>
          <li data-on={stage >= 2}>Saving</li>
          <li data-on={stage >= 3}>Sent</li>
        </ol>
      </div>

      {showSuccess ? (
        <div className="inquiry-success" role="status" aria-live="polite">
          <span className="success-mark">
            <CheckIcon />
          </span>
          <h3>Thank you{state.status === "success" ? `, ${state.firstName}` : ""}.</h3>
          <p className="success-lead">We will soon reach out to you.</p>
          <p className="success-note">
            Your enquiry is saved. We&rsquo;ll get back to you using the email
            {values.phone ? " or phone number" : ""} you gave us.
          </p>
          <button type="button" className="btn btn-ghost" onClick={startOver}>
            Send another enquiry
          </button>
        </div>
      ) : (
        <form ref={formRef} className="inquiry-form" onSubmit={handleSubmit} noValidate>
          <div className="field-row">
            <Field
              id="full_name"
              label="Name"
              error={errors.full_name}
              input={
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={LIMITS.nameMax}
                  value={values.full_name}
                  onChange={(e) => update("full_name", e.target.value)}
                  aria-invalid={!!errors.full_name}
                  aria-describedby={errors.full_name ? "full_name-error" : undefined}
                />
              }
            />
            <Field
              id="email"
              label="Email"
              error={errors.email}
              input={
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  maxLength={LIMITS.emailMax}
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
              }
            />
          </div>

          <div className="field-row">
            <Field
              id="phone"
              label="Phone number"
              optional
              error={errors.phone}
              input={
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+91 98765 43210"
                  maxLength={20}
                  value={values.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                />
              }
            />
            <Field
              id="location"
              label="Location"
              error={errors.location}
              input={
                <input
                  id="location"
                  name="location"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="City, country"
                  required
                  maxLength={LIMITS.locationMax}
                  value={values.location}
                  onChange={(e) => update("location", e.target.value)}
                  aria-invalid={!!errors.location}
                  aria-describedby={errors.location ? "location-error" : undefined}
                />
              }
            />
          </div>

          <Field
            id="project_type"
            label="Project service"
            error={errors.project_type}
            input={
              <div className="select-wrap">
                <select
                  id="project_type"
                  name="project_type"
                  required
                  value={values.project_type}
                  onChange={(e) => update("project_type", e.target.value)}
                  aria-invalid={!!errors.project_type}
                  aria-describedby={errors.project_type ? "project_type-error" : undefined}
                >
                  <option value="" disabled>
                    Choose the closest match
                  </option>
                  {PROJECT_TYPES.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            }
          />

          <Field
            id="project_description"
            label="Project description"
            hint={`${values.project_description.trim().length} / ${LIMITS.descriptionMax}`}
            error={errors.project_description}
            input={
              <textarea
                id="project_description"
                name="project_description"
                rows={5}
                required
                maxLength={LIMITS.descriptionMax}
                placeholder="What do you want built, who is it for, and is there a deadline?"
                value={values.project_description}
                onChange={(e) => update("project_description", e.target.value)}
                aria-invalid={!!errors.project_description}
                aria-describedby={errors.project_description ? "project_description-error" : undefined}
              />
            }
          />

          {/* Hidden from people; bots tend to fill it. */}
          <div className="trap" aria-hidden="true">
            <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
            <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
          </div>

          {formMessage && (
            <p className="form-message" role="alert">
              {formMessage}
            </p>
          )}

          <div className="form-foot">
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending ? "Sending…" : "Send enquiry"}
            </button>
            <p className="form-privacy">We only use your details to reply about your project.</p>
          </div>
        </form>
      )}
    </div>
  );
}

function Field({
  id,
  label,
  optional,
  hint,
  error,
  input,
}: {
  id: InquiryField;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  input: ReactNode;
}) {
  return (
    <div className="field" data-invalid={!!error}>
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        {optional && <span className="field-optional">Optional</span>}
        {hint && !optional && (
          <span className="field-hint" aria-hidden>
            {hint}
          </span>
        )}
      </div>
      {input}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

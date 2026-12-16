"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import { CopyButton } from "@/components/CopyButton";
import { isEmail, type FieldErrors } from "./validation";
import { FieldError } from "./FieldError";

type Values = { name: string; email: string; subject: string; message: string };
type Handoff = {
  whatsappUrl: string;
  mailtoUrl: string;
  text: string;
  submittedViaFormspree: boolean;
};

const empty: Values = { name: "", email: "", subject: "", message: "" };
const DRAFT_KEY = "ayodex-contact-draft-v1";

export function ContactForm() {
  const uid = useId();
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [handoff, setHandoff] = useState<Handoff | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const handoffRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = window.sessionStorage.getItem(DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Values>;
          setValues({ ...empty, ...parsed });
        }
      } catch {
        /* ignore storage errors */
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  function updateDraft(next: Values) {
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      /* ignore storage errors */
    }
  }

  function set<K extends keyof Values>(key: K, value: string) {
    setValues((prev) => {
      const updated = { ...prev, [key]: value };
      updateDraft(updated);
      return updated;
    });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function clearDraft() {
    setValues(empty);
    setErrors({});
    setHandoff(null);
    setSubmitError(null);
    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  }

  function validate(v: Values): FieldErrors {
    const next: FieldErrors = {};
    if (!v.name.trim()) next.name = "Please add your name.";
    if (!v.email.trim()) next.email = "Please add an email address.";
    else if (!isEmail(v.email)) next.email = "That email doesn’t look complete.";
    if (!v.subject.trim()) next.subject = "Add a short subject line.";
    if (!v.message.trim()) next.message = "Write a message before continuing.";
    else if (v.message.trim().length < 10)
      next.message = "Please add a little more detail.";
    return next;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const next = validate(values);
    setErrors(next);
    if (Object.keys(next).length) {
      setHandoff(null);
      const order = [nameRef, emailRef, subjectRef, messageRef];
      const first = ["name", "email", "subject", "message"].findIndex(
        (key) => next[key],
      );
      order[first]?.current?.focus();
      return;
    }

    const text = [
      "Message via AYODEX Labs website",
      "",
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Subject: ${values.subject.trim()}`,
      "",
      values.message.trim(),
    ].join("\n");

    const whatsappUrl = whatsappLink(text, site.whatsapp.primaryIntl);
    const mailtoUrl = `mailto:${site.email}?subject=${encodeURIComponent(
      values.subject.trim(),
    )}&body=${encodeURIComponent(text)}`;
    const pageUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `${site.url}/contact`;

    let submittedViaFormspree = false;
    setSubmitting(true);

    try {
      const res = await fetch(site.formspreeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `[AYODEX Labs] Contact message: ${values.subject.trim()} — ${values.name.trim()}`,
          _replyto: values.email.trim(),
          formType: "General Contact (/contact)",
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          submittedFromPage: pageUrl,
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as
          | { error?: string; errors?: { message?: string }[] }
          | null;
        const msg =
          body?.errors?.map((e) => e.message).filter(Boolean).join(", ") ||
          body?.error ||
          "Could not deliver automatically right now.";
        throw new Error(msg);
      }

      submittedViaFormspree = true;
      setValues(empty);
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
    } catch (err) {
      const reason = err instanceof Error ? err.message : "";
      setSubmitError(
        `${reason ? `${reason} ` : ""}Your message is formatted below so you can still send it directly via WhatsApp, Email, or Copy.`,
      );
    } finally {
      setSubmitting(false);
    }

    setHandoff({ whatsappUrl, mailtoUrl, text, submittedViaFormspree });
    window.requestAnimationFrame(() => {
      handoffRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  const invalid = (key: keyof Values) =>
    errors[key]
      ? { "aria-invalid": true as const, "aria-describedby": `${uid}-${key}-error` }
      : {};

  const hasDraft = Boolean(
    values.name || values.email || values.subject || values.message,
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="field">
          <label className="label" htmlFor={`${uid}-name`}>
            Name <span className="req">required</span>
          </label>
          <input
            id={`${uid}-name`}
            ref={nameRef}
            className="input"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            {...invalid("name")}
          />
          <FieldError id={`${uid}-name-error`} message={errors.name} />
        </div>

        <div className="field">
          <label className="label" htmlFor={`${uid}-email`}>
            Email <span className="req">required</span>
          </label>
          <input
            id={`${uid}-email`}
            ref={emailRef}
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            {...invalid("email")}
          />
          <FieldError id={`${uid}-email-error`} message={errors.email} />
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor={`${uid}-subject`}>
          Subject <span className="req">required</span>
        </label>
        <input
          id={`${uid}-subject`}
          ref={subjectRef}
          className="input"
          type="text"
          placeholder="What is this about?"
          value={values.subject}
          onChange={(e) => set("subject", e.target.value)}
          {...invalid("subject")}
        />
        <FieldError id={`${uid}-subject-error`} message={errors.subject} />
      </div>

      <div className="field">
        <label className="label" htmlFor={`${uid}-message`}>
          Message <span className="req">required</span>
        </label>
        <textarea
          id={`${uid}-message`}
          ref={messageRef}
          className="textarea"
          rows={6}
          maxLength={1500}
          placeholder="Say what you need to say. If it’s about a project, the enquiry form on the Hire page will get you a faster answer."
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          {...invalid("message")}
        />
        <div className="flex items-baseline justify-between gap-4">
          <FieldError id={`${uid}-message-error`} message={errors.message} />
          <span className="ml-auto text-[0.75rem] tabular-nums text-ink-3">
            {values.message.length}/1500
          </span>
        </div>
      </div>

      <div
        ref={handoffRef}
        className="border-t border-hair pt-6"
        aria-live="polite"
        aria-atomic="true"
      >
        {submitError ? (
          <p className="mb-4 rounded-[var(--r-field)] border border-brand-line bg-brand-soft px-4 py-3 text-[0.85rem] text-brand-ink">
            {submitError}
          </p>
        ) : null}

        <AnimatePresence>
          {handoff ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
              className="mb-5 rounded-[var(--r-card)] border border-brand-line bg-white p-5 shadow-sm"
            >
              <p className="text-[0.95rem] font-semibold text-ink">
                {handoff.submittedViaFormspree
                  ? "Message sent — thank you."
                  : "Message prepared — choose how to send below."}
              </p>
              <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-3">
                {handoff.submittedViaFormspree
                  ? "Your message has been delivered to Ayodeji. You can also reach out on WhatsApp or save a copy below."
                  : "Review your message below, then tap WhatsApp, Email, or Copy to send it straight to AYODEX Labs."}
              </p>

              <pre className="mt-4 max-h-40 overflow-auto whitespace-pre-wrap rounded-[var(--r-field)] border border-hair bg-[var(--soft)] p-3.5 font-sans text-[0.8rem] leading-relaxed text-ink-2">
                {handoff.text}
              </pre>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={handoff.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  Send via WhatsApp ↗
                </a>
                <a href={handoff.mailtoUrl} className="btn btn-outline btn-sm">
                  Open Email app
                </a>
                <CopyButton
                  value={handoff.text}
                  label="Copy message"
                  copiedLabel="Message copied"
                  className="btn-outline"
                />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={submitting} className="btn">
            {submitting ? "Sending message…" : "Send message"}
            <span aria-hidden="true">→</span>
          </button>
          {hasDraft ? (
            <button
              type="button"
              onClick={clearDraft}
              className="link-quiet text-[0.85rem]"
            >
              Clear draft
            </button>
          ) : null}
          <p className="max-w-[42ch] text-[0.8rem] leading-relaxed text-ink-3">
            Sends straight to AYODEX Labs, with an instant WhatsApp and Email
            copy ready below.
          </p>
        </div>
      </div>
    </form>
  );
}

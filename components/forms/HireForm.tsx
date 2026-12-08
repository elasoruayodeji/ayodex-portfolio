"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import { CopyButton } from "@/components/CopyButton";
import { isEmail, isPhone, isUrl, normaliseUrl, type FieldErrors } from "./validation";
import { FieldError } from "./FieldError";

export const projectCategories = [
  "Business website",
  "Portfolio website",
  "Corporate website",
  "E-commerce",
  "Landing page",
  "Real estate website",
  "Web application",
  "Custom project",
] as const;

export const budgetRanges = [
  "Under ₦150,000",
  "₦150,000 to ₦400,000",
  "₦400,000 to ₦800,000",
  "₦800,000 and above",
  "Not sure yet",
] as const;

export const contactMethods = ["WhatsApp", "Email", "Phone call"] as const;

type Values = {
  name: string;
  email: string;
  phone: string;
  whatsappSameNumber: boolean;
  category: string;
  description: string;
  budget: string;
  contactMethod: string;
  reference: string;
};

type Handoff = {
  whatsappUrl: string;
  mailtoUrl: string;
  text: string;
  prefersEmail: boolean;
};

const empty: Values = {
  name: "",
  email: "",
  phone: "",
  whatsappSameNumber: true,
  category: "",
  description: "",
  budget: "",
  contactMethod: "WhatsApp",
  reference: "",
};

const MAX_DESCRIPTION = 1200;
const DRAFT_KEY = "ayodex-hire-draft-v1";

export function HireForm() {
  const uid = useId();
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [handoff, setHandoff] = useState<Handoff | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const budgetRef = useRef<HTMLSelectElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const referenceRef = useRef<HTMLInputElement>(null);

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

  function set<K extends keyof Values>(key: K, value: Values[K]) {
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
    if (!v.phone.trim()) next.phone = "Please add a phone number.";
    else if (!isPhone(v.phone))
      next.phone = "Use digits only, including country code if you can.";
    if (!v.category) next.category = "Choose the closest category.";
    if (!v.description.trim())
      next.description = "Tell me briefly what the project is.";
    else if (v.description.trim().length < 20)
      next.description = "A sentence or two is enough, but please add a little more.";
    if (!v.budget) next.budget = "Pick a range, even if it’s “not sure yet”.";
    if (v.reference.trim() && !isUrl(v.reference))
      next.reference = "That doesn’t look like a valid URL.";
    return next;
  }

  function focusFirst(next: FieldErrors) {
    const map: Record<string, React.RefObject<HTMLElement | null>> = {
      name: nameRef,
      email: emailRef,
      phone: phoneRef,
      category: categoryRef,
      budget: budgetRef,
      description: descriptionRef,
      reference: referenceRef,
    };
    const key = Object.keys(next)[0];
    map[key]?.current?.focus();
  }

  function buildMessage(v: Values) {
    const lines = [
      "Project enquiry: AYODEX Labs",
      "",
      `Name: ${v.name.trim()}`,
      `Email: ${v.email.trim()}`,
      `Phone: ${v.phone.trim()} (${v.whatsappSameNumber ? "WhatsApp available" : "Calls/SMS only"})`,
      `Category: ${v.category}`,
      `Budget: ${v.budget}`,
      `Preferred contact: ${v.contactMethod}`,
      v.reference.trim() ? `Reference website: ${normaliseUrl(v.reference)}` : null,
      "",
      "Project description:",
      v.description.trim(),
    ].filter((line): line is string => line !== null);
    return lines.join("\n");
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate(values);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setHandoff(null);
      focusFirst(next);
      return;
    }

    const text = buildMessage(values);
    const whatsappUrl = whatsappLink(text, site.whatsapp.primaryIntl);
    const mailtoUrl = `mailto:${site.email}?subject=${encodeURIComponent(
      `Project enquiry: ${values.category} (${values.name.trim()})`,
    )}&body=${encodeURIComponent(text)}`;
    const prefersEmail = values.contactMethod === "Email";

    setHandoff({ whatsappUrl, mailtoUrl, text, prefersEmail });

    try {
      if (prefersEmail) {
        window.location.href = mailtoUrl;
      } else {
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      /* handoff panel provides explicit buttons & copy fallback */
    }
  }

  const field = (key: keyof Values) => ({
    id: `${uid}-${key}`,
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  const hasDraft = Boolean(
    values.name ||
      values.email ||
      values.phone ||
      values.category ||
      values.budget ||
      values.description ||
      values.reference,
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="field">
          <label className="label" htmlFor={`${uid}-name`}>
            Name <span className="req">required</span>
          </label>
          <input
            {...field("name")}
            ref={nameRef}
            className="input"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
          />
          <FieldError id={`${uid}-name-error`} message={errors.name} />
        </div>

        <div className="field">
          <label className="label" htmlFor={`${uid}-email`}>
            Email <span className="req">required</span>
          </label>
          <input
            {...field("email")}
            ref={emailRef}
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
          />
          <FieldError id={`${uid}-email-error`} message={errors.email} />
        </div>

        <div className="field sm:col-span-2">
          <label className="label" htmlFor={`${uid}-phone`}>
            Phone <span className="req">required</span>
          </label>
          <input
            {...field("phone")}
            ref={phoneRef}
            className="input"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0801 234 5678"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
          <label
            htmlFor={`${uid}-whatsapp-same`}
            className="mt-1.5 inline-flex cursor-pointer items-center gap-2 text-[0.825rem] text-ink-2"
          >
            <input
              id={`${uid}-whatsapp-same`}
              type="checkbox"
              checked={values.whatsappSameNumber}
              onChange={(e) => set("whatsappSameNumber", e.target.checked)}
              className="h-4 w-4 accent-[var(--brand)]"
            />
            WhatsApp is available on this number
          </label>
          <FieldError id={`${uid}-phone-error`} message={errors.phone} />
        </div>

        <div className="field">
          <label className="label" htmlFor={`${uid}-category`}>
            Project category <span className="req">required</span>
          </label>
          <select
            {...field("category")}
            ref={categoryRef}
            className="select"
            value={values.category}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="">Select a category</option>
            {projectCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <FieldError id={`${uid}-category-error`} message={errors.category} />
        </div>

        <div className="field">
          <label className="label" htmlFor={`${uid}-budget`}>
            Budget range <span className="req">required</span>
          </label>
          <select
            {...field("budget")}
            ref={budgetRef}
            className="select"
            value={values.budget}
            onChange={(e) => set("budget", e.target.value)}
          >
            <option value="">Select a range</option>
            {budgetRanges.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
          <FieldError id={`${uid}-budget-error`} message={errors.budget} />
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor={`${uid}-description`}>
          Project description <span className="req">required</span>
        </label>
        <textarea
          {...field("description")}
          ref={descriptionRef}
          className="textarea"
          rows={6}
          maxLength={MAX_DESCRIPTION}
          placeholder="What is it, who is it for, and what does it need to do? Links to anything that already exists help."
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
        />
        <div className="flex items-baseline justify-between gap-4">
          <FieldError id={`${uid}-description-error`} message={errors.description} />
          <span className="ml-auto text-[0.75rem] tabular-nums text-ink-3">
            {values.description.length}/{MAX_DESCRIPTION}
          </span>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <fieldset className="field">
          <legend className="label mb-2">Preferred contact method</legend>
          <div className="flex flex-wrap gap-2">
            {contactMethods.map((method) => {
              const id = `${uid}-method-${method.replace(/\s/g, "-")}`;
              const active = values.contactMethod === method;
              return (
                <label
                  key={method}
                  htmlFor={id}
                  className="pill-choice"
                  data-active={active || undefined}
                >
                  <input
                    id={id}
                    type="radio"
                    name={`${uid}-contact-method`}
                    value={method}
                    checked={active}
                    onChange={() => set("contactMethod", method)}
                    className="sr-only"
                  />
                  {method}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="field">
          <label className="label" htmlFor={`${uid}-reference`}>
            Reference website <span className="req">optional</span>
          </label>
          <input
            {...field("reference")}
            ref={referenceRef}
            className="input"
            type="text"
            inputMode="url"
            placeholder="a site you like, or your current one"
            value={values.reference}
            onChange={(e) => set("reference", e.target.value)}
          />
          <FieldError id={`${uid}-reference-error`} message={errors.reference} />
        </div>
      </div>

      <div
        className="border-t border-hair pt-6"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence>
          {handoff ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
              className="mb-5 rounded-[var(--r-card)] border border-hair-strong bg-white p-5"
            >
              <p className="text-[0.95rem] font-semibold">
                {handoff.prefersEmail
                  ? "Email brief prepared — ready to send."
                  : "WhatsApp brief prepared — ready to send."}
              </p>
              <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-3">
                Your enquiry is formatted below and <strong>not sent yet</strong>.
                Send it via{" "}
                {handoff.prefersEmail ? "your email app" : "WhatsApp"}, switch
                channels, or copy the full brief to your clipboard.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {handoff.prefersEmail ? (
                  <>
                    <a href={handoff.mailtoUrl} className="btn btn-sm">
                      Open Email app
                    </a>
                    <a
                      href={handoff.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      Open WhatsApp ↗
                    </a>
                  </>
                ) : (
                  <>
                    <a
                      href={handoff.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                    >
                      Open WhatsApp ↗
                    </a>
                    <a href={handoff.mailtoUrl} className="btn btn-outline btn-sm">
                      Open Email app
                    </a>
                  </>
                )}
                <CopyButton
                  value={handoff.text}
                  label="Copy brief"
                  copiedLabel="Brief copied"
                  className="btn-outline"
                />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn">
            {values.contactMethod === "Email"
              ? "Prepare Email brief"
              : "Continue in WhatsApp"}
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
            Drafts save locally in this browser tab. Nothing leaves this page
            until you send it in WhatsApp or Email.
          </p>
        </div>
      </div>
    </form>
  );
}

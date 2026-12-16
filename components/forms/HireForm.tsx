"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import { CopyButton } from "@/components/CopyButton";
import {
  isEmail,
  isPhone,
  isUrl,
  normaliseUrl,
  phoneToWhatsAppUrl,
  type FieldErrors,
} from "./validation";
import { FieldError } from "./FieldError";

export const projectCategories = [
  "Business website",
  "Storefront / E-commerce",
  "Web application",
  "Portfolio website",
  "Corporate website",
  "Landing page",
  "Real estate website",
  "Custom project",
] as const;

export const complexityOptions = [
  {
    id: "Single page",
    title: "Single page",
    detail: "One focused page and call to action",
  },
  {
    id: "Standard (3–6 pages)",
    title: "Standard (3–6 pages)",
    detail: "Home, about, services, work, and contact",
  },
  {
    id: "Full site / Store (7+ pages)",
    title: "Full site / Store (7+ pages)",
    detail: "Product catalogue, cart, or multi-section site",
  },
  {
    id: "Web app / Custom flow",
    title: "Web app / Custom flow",
    detail: "Dashboards, accounts, APIs, or interactive tools",
  },
  {
    id: "Not sure yet",
    title: "Not sure yet",
    detail: "We can shape the structure together",
  },
] as const;

export const scopeAddons = [
  "Copy & content polish",
  "Custom motion & animation",
  "WhatsApp / payment setup",
  "Editable CMS / content file",
  "SEO & social share cards",
] as const;

export const budgetByCurrency = {
  USD: [
    "$1,500 to $3,000",
    "$3,000 to $5,000",
    "$5,000 and above",
    "Custom / Not sure yet",
  ],
  NGN: [
    "₦500,000 to ₦1,200,000",
    "₦1,200,000 to ₦2,500,000",
    "₦2,500,000 and above",
    "Custom / Not sure yet",
  ],
} as const;

export type Currency = keyof typeof budgetByCurrency;

export const contactMethods = ["WhatsApp", "Email", "Phone call"] as const;

type Values = {
  name: string;
  email: string;
  phone: string;
  whatsappSameNumber: boolean;
  category: string;
  complexity: string;
  addons: string[];
  currency: Currency;
  budget: string;
  description: string;
  contactMethod: string;
  reference: string;
};

type Handoff = {
  whatsappUrl: string;
  mailtoUrl: string;
  referenceUrl: string;
  text: string;
  prefersEmail: boolean;
  submittedViaFormspree: boolean;
};

const empty: Values = {
  name: "",
  email: "",
  phone: "",
  whatsappSameNumber: true,
  category: "",
  complexity: "",
  addons: [],
  currency: "USD",
  budget: "",
  description: "",
  contactMethod: "WhatsApp",
  reference: "",
};

const MAX_DESCRIPTION = 1200;
const DRAFT_KEY = "ayodex-hire-draft-v3";

export function HireForm() {
  const uid = useId();
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [handoff, setHandoff] = useState<Handoff | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLFieldSetElement>(null);
  const budgetRef = useRef<HTMLSelectElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const referenceRef = useRef<HTMLInputElement>(null);
  const handoffRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = window.sessionStorage.getItem(DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Values>;
          const currency: Currency =
            parsed.currency === "NGN" ? "NGN" : "USD";
          setValues({
            ...empty,
            ...parsed,
            currency,
            addons: Array.isArray(parsed.addons) ? parsed.addons : [],
          });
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

  function switchCurrency(nextCurrency: Currency) {
    setValues((prev) => {
      const updated: Values = {
        ...prev,
        currency: nextCurrency,
        budget: "",
      };
      updateDraft(updated);
      return updated;
    });
    if (errors.budget) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.budget;
        return next;
      });
    }
  }

  function toggleAddon(addon: string) {
    setValues((prev) => {
      const exists = prev.addons.includes(addon);
      const nextAddons = exists
        ? prev.addons.filter((item) => item !== addon)
        : [...prev.addons, addon];
      const updated = { ...prev, addons: nextAddons };
      updateDraft(updated);
      return updated;
    });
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
    if (!v.phone.trim()) next.phone = "Please add a phone number.";
    else if (!isPhone(v.phone))
      next.phone = "Use digits only, including country code if you can.";
    if (!v.category) next.category = "Select a site or project type.";
    if (!v.description.trim())
      next.description = "Tell me briefly what the project is.";
    else if (v.description.trim().length < 20)
      next.description = "A sentence or two is enough, but please add a little more.";
    if (!v.budget) next.budget = "Pick a range, even if it’s “Custom / Not sure yet”.";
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
    const target = map[key]?.current;
    if (target instanceof HTMLFieldSetElement) {
      target.querySelector<HTMLInputElement>("input")?.focus();
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      target?.focus();
    }
  }

  function buildMessage(v: Values) {
    const refUrl = v.reference.trim() ? normaliseUrl(v.reference) : "";
    const lines = [
      "Project enquiry: AYODEX Labs",
      "",
      `Name: ${v.name.trim()}`,
      `Email: ${v.email.trim()}`,
      `Phone: ${v.phone.trim()} (${v.whatsappSameNumber ? "WhatsApp available" : "Calls/SMS only"})`,
      `Project type: ${v.category}`,
      v.complexity ? `Page complexity: ${v.complexity}` : null,
      v.addons.length > 0 ? `Add-ons: ${v.addons.join(", ")}` : null,
      `Budget (${v.currency}): ${v.budget}`,
      `Preferred contact: ${v.contactMethod}`,
      refUrl ? `Reference website: ${refUrl}` : null,
      "",
      "Project description:",
      v.description.trim(),
    ].filter((line): line is string => line !== null);
    return lines.join("\n");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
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
    const referenceUrl = values.reference.trim()
      ? normaliseUrl(values.reference)
      : "";
    const clientWhatsAppUrl = values.whatsappSameNumber
      ? phoneToWhatsAppUrl(values.phone)
      : "";
    const pageUrl =
      typeof window !== "undefined" ? window.location.href : `${site.url}/hire`;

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
          _subject: `[AYODEX Labs] New project enquiry: ${values.category} — ${values.name.trim()}`,
          _replyto: values.email.trim(),
          formType: "Project Enquiry (/hire)",
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          whatsappAvailableOnNumber: values.whatsappSameNumber ? "Yes" : "No",
          clientWhatsAppLink: clientWhatsAppUrl || "Not applicable",
          projectType: values.category,
          pageComplexity: values.complexity || "Not specified",
          addOns:
            values.addons.length > 0 ? values.addons.join(", ") : "None selected",
          currency: values.currency,
          budgetRange: values.budget,
          preferredContact: values.contactMethod,
          referenceWebsite: referenceUrl || "None provided",
          projectDescription: values.description.trim(),
          submittedFromPage: pageUrl,
          formattedBrief: text,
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
        `${reason ? `${reason} ` : ""}Your formatted brief is ready below so you can still send it directly via WhatsApp, Email, or Copy.`,
      );
    } finally {
      setSubmitting(false);
    }

    setHandoff({
      whatsappUrl,
      mailtoUrl,
      referenceUrl,
      text,
      prefersEmail,
      submittedViaFormspree,
    });

    window.requestAnimationFrame(() => {
      handoffRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  const field = (key: keyof Values) => ({
    id: `${uid}-${key}`,
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  const hasScope = Boolean(
    values.category || values.complexity || values.addons.length > 0,
  );

  const hasDraft = Boolean(
    values.name ||
      values.email ||
      values.phone ||
      values.category ||
      values.complexity ||
      values.addons.length > 0 ||
      values.budget ||
      values.description ||
      values.reference,
  );

  const ranges = budgetByCurrency[values.currency];

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* ---------- Contact details ---------- */}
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
      </div>

      {/* ---------- Project scope builder ---------- */}
      <div className="space-y-6 rounded-[var(--r-card)] border border-hair-strong bg-white p-5 sm:p-6">
        <div className="border-b border-hair pb-3">
          <p className="eyebrow">Project scope</p>
          <p className="mt-1 text-[0.85rem] text-ink-3">
            Shape the scope below so your brief includes the right structure from
            the start.
          </p>
        </div>

        <fieldset
          ref={categoryRef}
          className="field"
          aria-describedby={errors.category ? `${uid}-category-error` : undefined}
        >
          <legend className="label mb-2">
            Type of site <span className="req">required</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {projectCategories.map((category) => {
              const id = `${uid}-cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
              const active = values.category === category;
              return (
                <label
                  key={category}
                  htmlFor={id}
                  className="pill-choice"
                  data-active={active || undefined}
                >
                  <input
                    id={id}
                    type="radio"
                    name={`${uid}-category`}
                    value={category}
                    checked={active}
                    onChange={() => set("category", category)}
                    className="sr-only"
                  />
                  {category}
                </label>
              );
            })}
          </div>
          <FieldError id={`${uid}-category-error`} message={errors.category} />
        </fieldset>

        <fieldset className="field">
          <legend className="label mb-2">
            Page complexity <span className="req">optional</span>
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {complexityOptions.map((option) => {
              const active = values.complexity === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    set("complexity", active ? "" : option.id)
                  }
                  className={`flex flex-col items-start rounded-[var(--r-field)] border px-3.5 py-3 text-left transition ${
                    active
                      ? "border-[var(--brand)] bg-[var(--brand-soft)] text-ink"
                      : "border-hair-strong bg-white text-ink hover:border-ink"
                  }`}
                >
                  <span className="text-[0.875rem] font-semibold leading-snug">
                    {option.title}
                  </span>
                  <span className="mt-0.5 text-[0.78rem] leading-snug text-ink-3">
                    {option.detail}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend className="label mb-2">
            Add-ons <span className="req">optional</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {scopeAddons.map((addon) => {
              const active = values.addons.includes(addon);
              return (
                <button
                  key={addon}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleAddon(addon)}
                  className="pill-choice"
                  data-active={active || undefined}
                >
                  {active ? (
                    <span aria-hidden="true" className="text-[0.78rem]">
                      ✓
                    </span>
                  ) : (
                    <span aria-hidden="true" className="text-[0.78rem] opacity-60">
                      +
                    </span>
                  )}
                  <span>{addon}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <AnimatePresence initial={false}>
          {hasScope ? (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="rounded-[var(--r-field)] border border-hair bg-[var(--soft)] px-4 py-3 text-[0.825rem]"
            >
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-3">
                Selected scope
              </p>
              <dl className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1 text-ink">
                {values.category ? (
                  <div className="flex gap-1.5">
                    <dt className="text-ink-3">Type:</dt>
                    <dd className="font-medium">{values.category}</dd>
                  </div>
                ) : null}
                {values.complexity ? (
                  <div className="flex gap-1.5">
                    <dt className="text-ink-3">Size:</dt>
                    <dd className="font-medium">{values.complexity}</dd>
                  </div>
                ) : null}
                {values.addons.length > 0 ? (
                  <div className="flex gap-1.5">
                    <dt className="text-ink-3">Add-ons:</dt>
                    <dd className="font-medium">{values.addons.join(", ")}</dd>
                  </div>
                ) : null}
              </dl>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* ---------- Budget & currency ---------- */}
      <div className="field">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="label" htmlFor={`${uid}-budget`}>
            Budget range <span className="req">required</span>
          </label>
          <div
            className="inline-flex rounded-full border border-hair-strong bg-white p-0.5"
            role="group"
            aria-label="Budget currency"
          >
            {(["USD", "NGN"] as const).map((curr) => {
              const active = values.currency === curr;
              return (
                <button
                  key={curr}
                  type="button"
                  aria-pressed={active}
                  onClick={() => switchCurrency(curr)}
                  className={`rounded-full px-3 py-1 text-[0.72rem] font-semibold tracking-[0.08em] transition ${
                    active
                      ? "bg-[var(--brand)] text-white"
                      : "text-ink-3 hover:text-ink"
                  }`}
                >
                  {curr === "USD" ? "USD ($)" : "NGN (₦)"}
                </button>
              );
            })}
          </div>
        </div>
        <select
          {...field("budget")}
          ref={budgetRef}
          className="select"
          value={values.budget}
          onChange={(e) => set("budget", e.target.value)}
        >
          <option value="">Select a range ({values.currency})</option>
          {ranges.map((range) => (
            <option key={range} value={range}>
              {range}
            </option>
          ))}
        </select>
        <FieldError id={`${uid}-budget-error`} message={errors.budget} />
      </div>

      <div className="field">
        <label className="label" htmlFor={`${uid}-description`}>
          Project description <span className="req">required</span>
        </label>
        <textarea
          {...field("description")}
          ref={descriptionRef}
          className="textarea"
          rows={5}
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
            placeholder="A site you like, or your current one"
            value={values.reference}
            onChange={(e) => set("reference", e.target.value)}
          />
          <FieldError id={`${uid}-reference-error`} message={errors.reference} />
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
                  ? "Project brief sent — thank you."
                  : handoff.prefersEmail
                    ? "Email brief prepared — choose how to send below."
                    : "Project brief prepared — choose how to send below."}
              </p>
              <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-3">
                {handoff.submittedViaFormspree
                  ? "Every detail from your brief has been delivered to Ayodeji. You can also start a WhatsApp chat or keep a copy below."
                  : "Review your formatted brief below, then tap WhatsApp, Email, or Copy to send it straight to AYODEX Labs."}
              </p>

              <pre className="mt-4 max-h-48 overflow-auto whitespace-pre-wrap rounded-[var(--r-field)] border border-hair bg-[var(--soft)] p-3.5 font-sans text-[0.8rem] leading-relaxed text-ink-2">
                {handoff.text}
              </pre>

              {handoff.referenceUrl ? (
                <p className="mt-3 text-[0.82rem] text-ink-3">
                  Reference link:{" "}
                  <a
                    href={handoff.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-accent font-medium"
                  >
                    {handoff.referenceUrl} ↗
                  </a>
                </p>
              ) : null}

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
                      Send via WhatsApp ↗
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
                      Send via WhatsApp ↗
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
          <button type="submit" disabled={submitting} className="btn">
            {submitting ? "Sending brief…" : "Submit project brief"}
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
          <p className="max-w-[44ch] text-[0.8rem] leading-relaxed text-ink-3">
            Sends every detail straight to AYODEX Labs, with an instant WhatsApp
            and Email copy ready below.
          </p>
        </div>
      </div>
    </form>
  );
}

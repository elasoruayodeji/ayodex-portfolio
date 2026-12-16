"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import type {
  StudioAssistantResponse,
  StudioLeadDraft,
} from "@/lib/studioKnowledge";
import { isEmail, isPhone, phoneToWhatsAppUrl } from "./forms/validation";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

const STARTER_PROMPTS = [
  "What do you build?",
  "Show me live projects",
  "What do websites cost?",
  "I want to start a project",
] as const;

const emptyDraft: StudioLeadDraft = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  budget: "",
  details: "",
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudioAssistant() {
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showBriefForm, setShowBriefForm] = useState(false);
  const [leadDraft, setLeadDraft] = useState<StudioLeadDraft>(emptyDraft);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [sendingLead, setSendingLead] = useState(false);
  const [leadSent, setLeadSent] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading, showBriefForm, leadSent, error, open]);

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { id: makeId(), role: "user", text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as Partial<StudioAssistantResponse> & {
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(
          data.error ||
            "Could not get a response right now. You can use Start a project or WhatsApp below.",
        );
        return;
      }

      const assistantMsg: ChatMessage = {
        id: makeId(),
        role: "assistant",
        text: data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (data.leadDraft) {
        setLeadDraft((prev) => ({
          name: data.leadDraft?.name || prev.name,
          email: data.leadDraft?.email || prev.email,
          phone: data.leadDraft?.phone || prev.phone,
          projectType: data.leadDraft?.projectType || prev.projectType,
          budget: data.leadDraft?.budget || prev.budget,
          details: data.leadDraft?.details || prev.details,
        }));
      }

      if (data.readyToSendLead && !leadSent) {
        setShowBriefForm(true);
      }
    } catch (err) {
      const timedOut =
        err instanceof DOMException && err.name === "AbortError";
      setError(
        timedOut
          ? "The assistant took too long to reply. Please try sending your message again, or reach Ayodeji directly via WhatsApp or Start a project."
          : "Network error reaching the assistant. You can message Ayodeji directly via WhatsApp or Start a project.",
      );
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  function openManualBrief() {
    setLeadSent(false);
    setLeadError(null);
    setShowBriefForm(true);
    setLeadDraft((prev) => {
      if (prev.details.trim()) return prev;
      const userNotes = messages
        .filter((m) => m.role === "user")
        .map((m) => m.text)
        .join("\n");
      return { ...prev, details: userNotes };
    });
  }

  async function handleSendLead(e: React.FormEvent) {
    e.preventDefault();
    if (sendingLead) return;

    const name = leadDraft.name.trim();
    const email = leadDraft.email.trim();
    const phone = leadDraft.phone.trim();
    const details = leadDraft.details.trim();

    if (!name) {
      setLeadError("Please add your name.");
      return;
    }
    if (!email && !phone) {
      setLeadError("Add an email address or a phone / WhatsApp number so Ayodeji can reply.");
      return;
    }
    if (email && !isEmail(email)) {
      setLeadError("That email address doesn’t look complete.");
      return;
    }
    if (phone && !isPhone(phone)) {
      setLeadError("Please check the phone number format.");
      return;
    }
    if (!details) {
      setLeadError("Add a short note about what you need.");
      return;
    }

    setLeadError(null);
    setSendingLead(true);

    const transcript = messages
      .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.text}`)
      .join("\n\n");

    try {
      const res = await fetch(site.formspreeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `AYODEX Labs Chat Enquiry — ${name}`,
          ...(email ? { _replyto: email } : {}),
          source: "Studio Assistant Chat",
          name,
          email: email || "Not provided",
          phone: phone || "Not provided",
          whatsappUrl: phone ? phoneToWhatsAppUrl(phone) : "",
          projectType: leadDraft.projectType || "Not specified",
          budget: leadDraft.budget || "Not specified",
          details,
          conversationSummary: transcript || details,
          submittedFromPage:
            typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          errors?: Array<{ message?: string }>;
        } | null;
        throw new Error(
          body?.errors?.[0]?.message ||
            "Could not send right now. Try WhatsApp or the Start a project form.",
        );
      }

      setLeadSent(true);
      setShowBriefForm(false);
    } catch (err) {
      setLeadError(
        err instanceof Error
          ? err.message
          : "Could not send right now. Please try WhatsApp below.",
      );
    } finally {
      setSendingLead(false);
    }
  }

  function resetConversation() {
    setMessages([]);
    setError(null);
    setShowBriefForm(false);
    setLeadDraft(emptyDraft);
    setLeadError(null);
    setLeadSent(false);
  }

  function handleFormKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  }

  const briefWhatsappHref = whatsappLink(
    [
      `Hi Ayodeji, I chatted with the AYODEX Labs assistant.`,
      leadDraft.name ? `Name: ${leadDraft.name}` : null,
      leadDraft.projectType ? `Project: ${leadDraft.projectType}` : null,
      leadDraft.budget ? `Budget: ${leadDraft.budget}` : null,
      leadDraft.details ? `Brief: ${leadDraft.details}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return (
    <>
      <AnimatePresence>
        {!open ? (
          <motion.button
            key="studio-assistant-launcher"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open AYODEX Labs assistant"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            className="fixed right-4 bottom-4 z-40 inline-flex h-11 touch-manipulation items-center gap-2 rounded-full border border-brand bg-brand px-4 text-[0.82rem] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(105,2,2,0.55)] transition-colors duration-200 hover:border-brand-hover hover:bg-brand-hover active:scale-[0.98] md:right-7 md:bottom-7"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h7A2.5 2.5 0 0 1 16 5.5v5A2.5 2.5 0 0 1 13.5 13H9l-3.75 3.25V13A2.5 2.5 0 0 1 4 10.5v-5Z" />
            </svg>
            <span>Ask AI</span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.section
            key="studio-assistant-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby={headingId}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 0.61, 0.36, 1] }}
            className="fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-[25rem] flex-col overflow-hidden rounded-[20px] border border-hair-strong bg-white shadow-[0_24px_60px_-16px_rgba(29,29,31,0.28)] md:right-7 md:bottom-7"
            style={{ maxHeight: "min(37rem, calc(100dvh - 5rem))" }}
          >
            {/* Header */}
            <header className="flex items-start justify-between gap-3 border-b border-hair bg-soft/75 px-4 py-3.5">
              <div className="min-w-0">
                <p
                  id={headingId}
                  className="text-[0.9rem] font-semibold tracking-tight text-ink"
                >
                  AYODEX Labs Assistant
                </p>
                <p className="mt-0.5 text-[0.74rem] text-ink-3">
                  Ask about services, projects, pricing, or send a brief
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {messages.length > 0 ? (
                  <button
                    type="button"
                    onClick={resetConversation}
                    className="rounded-full px-2.5 py-1 text-[0.72rem] font-medium text-ink-3 transition-colors hover:bg-white hover:text-ink"
                  >
                    Reset
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-white hover:text-ink"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  >
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
            </header>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[0.86rem] leading-relaxed"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-hair bg-soft px-3.5 py-3 text-ink-2">
                    <p>
                      Hi, I&apos;m the AYODEX Labs assistant. Ask anything about
                      what Ayodeji builds, past work, or typical pricing — or
                      tell me about your project and I&apos;ll help package your
                      brief for him.
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                      Quick questions
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="rounded-full border border-hair-strong bg-white px-3 py-1.5 text-left text-[0.76rem] font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={
                        msg.role === "user"
                          ? "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-brand px-3.5 py-2.5 text-white"
                          : "max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-bl-sm border border-hair bg-soft px-3.5 py-2.5 text-ink"
                      }
                    >
                      {msg.text}
                    </div>
                  </div>
                ))
              )}

              {loading ? (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm border border-hair bg-soft px-3.5 py-2.5 text-[0.8rem] text-ink-3">
                    Thinking...
                  </div>
                </div>
              ) : null}

              {error ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-brand/25 bg-brand-soft px-3.5 py-3 text-[0.8rem] text-ink"
                >
                  <p>{error}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <Link
                      href="/hire"
                      onClick={() => setOpen(false)}
                      className="btn btn-xs"
                    >
                      Start a project
                    </Link>
                    <a
                      href={site.whatsapp.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-xs"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              ) : null}

              {leadSent ? (
                <div className="rounded-2xl border border-hair-strong bg-warm px-3.5 py-3 text-[0.82rem] text-ink">
                  <p className="font-semibold text-brand">
                    Brief sent to Ayodeji
                  </p>
                  <p className="mt-1 text-ink-2">
                    Your details and chat summary have been forwarded directly.
                    Ayodeji will follow up via your contact info.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <a
                      href={briefWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-xs"
                    >
                      Follow up on WhatsApp
                    </a>
                  </div>
                </div>
              ) : null}

              {showBriefForm && !leadSent ? (
                <form
                  onSubmit={(e) => void handleSendLead(e)}
                  className="space-y-2.5 rounded-2xl border border-hair-strong bg-warm p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[0.78rem] font-semibold text-ink">
                      Send enquiry to Ayodeji
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowBriefForm(false)}
                      className="text-[0.72rem] text-ink-3 hover:text-ink"
                    >
                      Hide
                    </button>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Your name *"
                      value={leadDraft.name}
                      onChange={(e) =>
                        setLeadDraft((d) => ({ ...d, name: e.target.value }))
                      }
                      className="w-full rounded-lg border border-hair-strong bg-white px-2.5 py-1.5 text-[0.8rem] text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email address"
                      value={leadDraft.email}
                      onChange={(e) =>
                        setLeadDraft((d) => ({ ...d, email: e.target.value }))
                      }
                      className="w-full rounded-lg border border-hair-strong bg-white px-2.5 py-1.5 text-[0.8rem] text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="tel"
                      placeholder="WhatsApp / phone"
                      value={leadDraft.phone}
                      onChange={(e) =>
                        setLeadDraft((d) => ({ ...d, phone: e.target.value }))
                      }
                      className="w-full rounded-lg border border-hair-strong bg-white px-2.5 py-1.5 text-[0.8rem] text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Budget (optional)"
                      value={leadDraft.budget}
                      onChange={(e) =>
                        setLeadDraft((d) => ({ ...d, budget: e.target.value }))
                      }
                      className="w-full rounded-lg border border-hair-strong bg-white px-2.5 py-1.5 text-[0.8rem] text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={2}
                    placeholder="What would you like built? *"
                    value={leadDraft.details}
                    onChange={(e) =>
                      setLeadDraft((d) => ({ ...d, details: e.target.value }))
                    }
                    className="w-full resize-none rounded-lg border border-hair-strong bg-white px-2.5 py-1.5 text-[0.8rem] text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
                  />

                  {leadError ? (
                    <p className="text-[0.74rem] text-brand">{leadError}</p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={sendingLead}
                    className="btn btn-xs w-full"
                  >
                    {sendingLead ? "Sending..." : "Send brief to Ayodeji"}
                  </button>
                </form>
              ) : null}
            </div>

            {/* Composer */}
            <footer className="border-t border-hair bg-white px-3.5 py-3">
              {messages.length > 0 && !showBriefForm && !leadSent ? (
                <div className="mb-2 flex items-center justify-between gap-2 text-[0.73rem] text-ink-3">
                  <span>Ready to reach out?</span>
                  <button
                    type="button"
                    onClick={openManualBrief}
                    className="font-medium text-brand hover:underline"
                  >
                    Send details to Ayodeji →
                  </button>
                </div>
              ) : null}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(input);
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleFormKeyDown}
                  placeholder="Ask a question or describe your project..."
                  aria-label="Message the studio assistant"
                  className="max-h-24 min-h-[2.35rem] flex-1 resize-none rounded-2xl border border-hair-strong bg-soft/60 px-3.5 py-2 text-[0.84rem] text-ink placeholder:text-ink-3 focus:border-brand focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="btn btn-sm h-[2.35rem] shrink-0 px-3.5"
                >
                  Send
                </button>
              </form>
            </footer>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { whatsappLink } from "@/lib/site";

const tiers = ["₦2,000", "₦5,000", "₦10,000", "₦25,000"];

export function SupportTiers() {
  const [selected, setSelected] = useState<string | null>(null);

  const narration = selected ? `AYODEX support (${selected})` : "AYODEX support";
  const waHref = whatsappLink(
    selected
      ? `Hi Ayodeji, I just sent a voluntary ${selected} support transfer to your Moniepoint account.`
      : "Hi Ayodeji, I just sent a voluntary support transfer to your Moniepoint account.",
  );

  return (
    <div>
      <h2 className="eyebrow">Suggested amounts</h2>
      <p className="mt-2 text-[0.85rem] leading-relaxed text-ink-3">
        Select a suggested amount to prefill the transfer narration, or use any
        amount in your banking app.
      </p>

      <ul className="mt-4 grid grid-cols-2 gap-2.5">
        {tiers.map((tier) => {
          const active = selected === tier;
          return (
            <li key={tier}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(active ? null : tier)}
                className="tier-card"
                data-active={active || undefined}
              >
                <span className="font-[family-name:var(--font-display)] text-[1.4rem] font-semibold leading-none">
                  {tier}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence mode="wait">
        <motion.div
          key={narration}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-card)] border border-hair bg-white px-4 py-3"
        >
          <div className="min-w-0">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-3">
              Transfer narration
            </p>
            <p className="truncate text-[0.875rem] font-medium text-ink">
              {narration}
            </p>
          </div>
          <CopyButton
            value={narration}
            label="Copy narration"
            copiedLabel="Copied"
            className="btn-outline"
          />
        </motion.div>
      </AnimatePresence>

      <ol className="mt-7 space-y-4 border-t border-hair pt-5">
        {[
          "Open your banking app and start a transfer to the account above.",
          "Enter any amount you choose, and paste the narration above if you like.",
          "Approve the transfer as you would any other. It completes inside your bank, not here.",
          "If you want a reply, send me the reference on WhatsApp below. Otherwise it is entirely anonymous.",
        ].map((step, i) => (
          <li key={step} className="flex gap-3 text-[0.875rem] leading-relaxed text-ink-2">
            <span className="text-[0.7rem] tabular-nums text-ink-3">
              0{i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm"
        >
          Send transfer reference on WhatsApp ↗
        </a>
      </div>
    </div>
  );
}

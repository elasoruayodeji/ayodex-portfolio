"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      setVisible(window.scrollY > 320);
    };
    const raf = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
    };
  }, []);

  function scrollToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          key="back-to-top"
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.92 }}
          transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          className="fixed right-4 bottom-[4.35rem] z-30 flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-hair-strong bg-white/95 text-ink shadow-[0_10px_24px_-12px_rgba(29,29,31,0.35)] backdrop-blur-sm transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-white active:scale-95 md:right-7 md:bottom-[4.75rem]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 13V3.5" />
            <path d="M3.5 7.5 8 3l4.5 4.5" />
          </svg>
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}

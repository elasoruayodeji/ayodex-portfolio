"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/site";

const mobileNav = [{ href: "/", label: "Home" }, ...nav] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const open = openForPath === pathname;
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = headerRef.current;
    if (!bar) return;
    const onScroll = () => {
      bar.dataset.stuck = window.scrollY > 12 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpenForPath(null);
    };
    const onPopState = () => setOpenForPath(null);
    media.addEventListener("change", onMediaChange);
    window.addEventListener("popstate", onPopState);
    return () => {
      media.removeEventListener("change", onMediaChange);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenForPath(null);
        toggleRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>("a, button");
      first?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const closeMenu = () => setOpenForPath(null);

  return (
    <header className="sticky top-0 z-50">
      <div ref={headerRef} data-stuck="false" className="site-bar relative z-50">
        <div className="shell flex h-[4.5rem] items-center justify-between gap-4 sm:gap-6">
          <Link
            href="/"
            onClick={closeMenu}
            className="group flex min-h-11 shrink-0 items-center gap-2.5 no-underline"
            aria-label="AYODEX Labs home"
          >
            <span aria-hidden="true" className="brand-mark">
              AY
            </span>
            <span className="brand-word">
              AYODEX Labs<span className="brand-dot">.</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {nav.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="nav-link inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-[0.875rem] font-medium"
                    >
                      {item.label}
                    </Link>
                    {active ? (
                      <motion.span
                        layoutId="desktop-nav-active"
                        aria-hidden="true"
                        transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
                        className="pointer-events-none absolute right-0 bottom-2 left-0 h-[1.5px] rounded-full bg-brand"
                      />
                    ) : null}
                  </li>
                );
              })}
              <li>
                <Link href="/hire" className="btn btn-sm whitespace-nowrap shrink-0">
                  Start a project
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <Link
              href="/hire"
              onClick={closeMenu}
              className="btn btn-sm whitespace-nowrap shrink-0"
            >
              Hire
            </Link>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpenForPath(open ? null : pathname)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative flex h-11 w-11 shrink-0 touch-manipulation select-none items-center justify-center rounded-full border border-hair-strong bg-white text-ink transition-colors duration-200 hover:border-brand hover:text-brand active:scale-95"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300"
                style={{ transform: open ? "rotate(45deg)" : "translateY(-4px)" }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300"
                style={{ transform: open ? "rotate(-45deg)" : "translateY(4px)" }}
              />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 0.61, 0.36, 1] }}
            className="fixed inset-x-0 top-[4.5rem] z-40 h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-hair bg-white md:hidden"
          >
            <div className="shell flex min-h-full flex-col justify-between pt-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
              <nav aria-label="Mobile">
                <ul className="flex flex-col">
                  {mobileNav.map((item, idx) => {
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: 0.03 + idx * 0.03,
                          ease: [0.22, 0.61, 0.36, 1],
                        }}
                        className="border-b border-hair-soft"
                      >
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          aria-current={active ? "page" : undefined}
                          className="flex min-h-14 items-center justify-between py-3.5 no-underline"
                        >
                          <span
                            className={`display-sm text-[1.65rem] ${
                              active ? "text-brand" : "text-ink"
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className="eyebrow">0{idx + 1}</span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>
              <div className="mt-8 space-y-3">
                <Link
                  href="/hire"
                  onClick={closeMenu}
                  className="btn w-full justify-center"
                >
                  Start a project
                </Link>
                <a
                  href={site.whatsapp.primaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMenu}
                  className="btn btn-outline w-full justify-center"
                >
                  WhatsApp {site.whatsapp.primaryNumber}
                </a>
                <a
                  href={`mailto:${site.email}`}
                  onClick={closeMenu}
                  className="btn btn-outline w-full justify-center"
                >
                  {site.email}
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

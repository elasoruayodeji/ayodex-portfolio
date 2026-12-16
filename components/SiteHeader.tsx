"use client";

import Image from "next/image";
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
  const closeBtnRef = useRef<HTMLButtonElement>(null);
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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const closeMenu = () => {
    if (typeof document !== "undefined" && document.body.style.overflow === "hidden") {
      document.body.style.overflow = "";
    }
    setOpenForPath(null);
  };

  const handleNavClick = (href: string) => {
    closeMenu();
    if (typeof window !== "undefined") {
      const html = document.documentElement;
      const prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      if (pathname === href || window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        html.scrollTop = 0;
        document.body.scrollTop = 0;
      }
      html.style.scrollBehavior = prev;
    }
  };

  const handleCloseButton = () => {
    closeMenu();
    window.requestAnimationFrame(() => {
      toggleRef.current?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <header className="sticky top-0 z-50">
        <div ref={headerRef} data-stuck="false" className="site-bar relative z-50">
          <div className="shell flex h-[4.5rem] items-center justify-between gap-4 sm:gap-6">
            <Link
              href="/"
              onClick={() => handleNavClick("/")}
              className="group flex min-h-11 shrink-0 items-center gap-2.5 no-underline"
              aria-label="AYODEX Labs home"
            >
              <span aria-hidden="true" className="brand-mark">
                <Image
                  src={site.logo}
                  alt=""
                  width={96}
                  height={96}
                  priority
                />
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
                        onClick={() => handleNavClick(item.href)}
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
                  <Link
                    href="/hire"
                    onClick={() => handleNavClick("/hire")}
                    className="btn btn-sm whitespace-nowrap shrink-0"
                  >
                    Start a project
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="flex shrink-0 items-center gap-2 md:hidden">
              <Link
                href="/hire"
                onClick={() => handleNavClick("/hire")}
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
                className="flex h-11 w-11 shrink-0 touch-manipulation select-none items-center justify-center rounded-full border border-hair-strong bg-white text-ink transition-colors duration-200 hover:border-brand hover:text-brand active:scale-95"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 18 18"
                  className="pointer-events-none h-[18px] w-[18px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  <path d="M2.5 4.5h13" />
                  <path d="M2.5 9h13" />
                  <path d="M2.5 13.5h13" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
            className="fixed inset-0 z-[100] flex flex-col bg-white md:hidden"
          >
            <div className="shrink-0 border-b border-hair bg-white">
              <div className="shell flex h-[4.5rem] items-center justify-between gap-4">
                <Link
                  href="/"
                  onClick={() => handleNavClick("/")}
                  className="group flex min-h-11 shrink-0 items-center gap-2.5 no-underline"
                  aria-label="AYODEX Labs home"
                >
                  <span aria-hidden="true" className="brand-mark">
                    <Image
                      src={site.logo}
                      alt=""
                      width={96}
                      height={96}
                    />
                  </span>
                  <span className="brand-word">
                    AYODEX Labs<span className="brand-dot">.</span>
                  </span>
                </Link>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={handleCloseButton}
                  aria-label="Close menu"
                  className="flex h-11 w-11 shrink-0 touch-manipulation select-none items-center justify-center rounded-full border border-hair-strong bg-white text-ink transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-white active:scale-95"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 18 18"
                    className="pointer-events-none h-[18px] w-[18px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                  >
                    <path d="M4.25 4.25l9.5 9.5" />
                    <path d="M13.75 4.25l-9.5 9.5" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">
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
                            duration: 0.2,
                            delay: 0.02 + idx * 0.025,
                            ease: [0.22, 0.61, 0.36, 1],
                          }}
                          className="border-b border-hair-soft"
                        >
                          <Link
                            href={item.href}
                            onClick={() => handleNavClick(item.href)}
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
                    onClick={() => handleNavClick("/hire")}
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
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

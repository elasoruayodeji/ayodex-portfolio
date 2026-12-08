"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { ProjectShot } from "@/lib/projects";

/**
 * Case study screenshot gallery with constrained portrait frames for mobile
 * captures and an accessible Framer Motion lightbox viewer.
 */
export function CaseStudyGallery({ gallery }: { gallery: ProjectShot[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeShot = activeIndex !== null ? gallery[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight" && gallery.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % gallery.length,
        );
      } else if (e.key === "ArrowLeft" && gallery.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + gallery.length) % gallery.length,
        );
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [activeIndex, gallery.length]);

  if (!gallery.length) return null;

  return (
    <>
      <section className="shell pb-16" aria-label="Project screenshots">
        <div className="space-y-10 border-t border-hair pt-10">
          {gallery.map((shot, idx) => {
            const isPortrait = shot.ratio < 1;
            return (
              <figure
                key={shot.src}
                className={isPortrait ? "mx-auto max-w-[24rem]" : undefined}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="group block w-full cursor-zoom-in text-left"
                  aria-label={`Inspect screenshot: ${shot.caption ?? shot.alt}`}
                >
                  <div className="frame frame-hover">
                    <div style={{ aspectRatio: shot.ratio }}>
                      <Image
                        src={shot.src}
                        alt={shot.alt}
                        width={isPortrait ? 828 : 1600}
                        height={Math.round(
                          (isPortrait ? 828 : 1600) / shot.ratio,
                        )}
                        sizes={
                          isPortrait
                            ? "(min-width: 640px) 24rem, 90vw"
                            : "(min-width: 1280px) 1200px, 95vw"
                        }
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </button>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.8rem] text-ink-3">
                  <span>{shot.caption ?? shot.alt}</span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="link-quiet text-[0.78rem]"
                  >
                    Expand image ↗
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      <AnimatePresence>
        {activeShot ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeShot.caption ?? activeShot.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-xs md:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-5xl flex-col items-center"
            >
              <div className="mb-3 flex w-full items-center justify-between gap-4 text-white">
                <p className="text-[0.85rem] text-white/85">
                  {activeShot.caption ?? activeShot.alt}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  {gallery.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((prev) =>
                            prev === null
                              ? 0
                              : (prev - 1 + gallery.length) % gallery.length,
                          )
                        }
                        className="rounded-full border border-white/25 px-3 py-1 text-[0.8rem] text-white hover:border-white"
                        aria-label="Previous screenshot"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((prev) =>
                            prev === null ? 0 : (prev + 1) % gallery.length,
                          )
                        }
                        className="rounded-full border border-white/25 px-3 py-1 text-[0.8rem] text-white hover:border-white"
                        aria-label="Next screenshot"
                      >
                        →
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    className="rounded-full border border-white/30 bg-white/10 px-3.5 py-1 text-[0.8rem] font-medium text-white hover:bg-white/20"
                  >
                    Close (Esc)
                  </button>
                </div>
              </div>

              <div className="relative max-h-[80vh] w-auto overflow-hidden rounded-[var(--r-card)] bg-black shadow-2xl">
                <Image
                  src={activeShot.src}
                  alt={activeShot.alt}
                  width={activeShot.ratio < 1 ? 828 : 1600}
                  height={Math.round(
                    (activeShot.ratio < 1 ? 828 : 1600) / activeShot.ratio,
                  )}
                  sizes="95vw"
                  className="max-h-[80vh] w-auto object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

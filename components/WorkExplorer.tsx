"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import type { Project } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";
import { StatusPill } from "./StatusPill";

export function WorkExplorer({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.tag)))],
    [projects],
  );

  const rawTag = searchParams.get("tag") ?? "All";
  const activeTag = categories.includes(rawTag) ? rawTag : "All";
  const liveOnly = searchParams.get("live") === "1";

  function updateQuery(nextTag: string, nextLive: boolean) {
    const params = new URLSearchParams();
    if (nextTag !== "All") params.set("tag", nextTag);
    if (nextLive) params.set("live", "1");
    const qs = params.toString();
    router.replace(qs ? `/work?${qs}` : "/work", { scroll: false });
  }

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (activeTag !== "All" && p.tag !== activeTag) return false;
      if (liveOnly && !p.liveUrl) return false;
      return true;
    });
  }, [projects, activeTag, liveOnly]);

  const flagship = useMemo(
    () => filtered.filter((p) => !p.archive),
    [filtered],
  );
  const archive = useMemo(
    () => filtered.filter((p) => Boolean(p.archive)),
    [filtered],
  );

  const showLeadPair =
    activeTag === "All" && !liveOnly && flagship.length >= 2;
  const lead = showLeadPair ? flagship.slice(0, 2) : [];
  const remainingFlagship = showLeadPair ? flagship.slice(2) : flagship;

  return (
    <>
      <section className="page-head shell">
        <p className="eyebrow">Work</p>
        <div className="mt-4 grid items-end gap-6 md:grid-cols-12">
          <h1 className="display md:col-span-8">Selected work.</h1>
          <p className="lede md:col-span-4 md:pb-2">
            Websites, storefronts, and full-stack products—each paired with its
            live status and underlying stack.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hair pt-5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by discipline"
          >
            <span className="mr-1 text-[0.75rem] uppercase tracking-[0.12em] text-ink-3">
              Disciplines
            </span>
            {categories.map((category) => {
              const count =
                category === "All"
                  ? projects.length
                  : projects.filter((p) => p.tag === category).length;
              const active = activeTag === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateQuery(category, liveOnly)}
                  className="pill-choice"
                  data-active={active || undefined}
                >
                  <span>{category}</span>
                  <span className="tabular-nums opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={liveOnly}
            onClick={() => updateQuery(activeTag, !liveOnly)}
            className="pill-choice"
            data-active={liveOnly || undefined}
          >
            Live URLs only
          </button>
        </div>

        <p className="mt-3 text-[0.78rem] text-ink-3" aria-live="polite">
          Showing {filtered.length} of {projects.length} projects
          {activeTag !== "All" ? ` in ${activeTag}` : ""}
          {liveOnly ? " with a live URL" : ""}.
        </p>
      </section>

      {filtered.length === 0 ? (
        <section className="shell pb-16">
          <div className="border-t border-hair py-12 text-center">
            <p className="title">No projects match that filter.</p>
            <p className="mt-2 text-[0.9rem] text-ink-3">
              Try clearing the live-URL filter or viewing all disciplines.
            </p>
            <button
              type="button"
              onClick={() => updateQuery("All", false)}
              className="btn btn-outline btn-sm mt-5"
            >
              Reset filters
            </button>
          </div>
        </section>
      ) : null}

      {showLeadPair ? (
        <section className="shell pb-16" aria-label="Featured projects">
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <ProjectCard
                project={lead[0]}
                priority
                sizes="(min-width: 768px) 54vw, 100vw"
              />
            </div>
            <div className="md:col-span-5 md:pt-28">
              <ProjectCard
                project={lead[1]}
                sizes="(min-width: 768px) 38vw, 100vw"
              />
            </div>
          </div>
        </section>
      ) : null}

      {remainingFlagship.length > 0 ? (
        <section
          className="band-ivory py-14 md:py-20"
          aria-label={showLeadPair ? "More flagship builds" : "Filtered projects"}
        >
          <div className="shell">
            {showLeadPair ? (
              <p className="eyebrow mb-6">More flagship builds</p>
            ) : null}
            <ul className="border-t border-hair">
              <AnimatePresence mode="popLayout" initial={false}>
                {remainingFlagship.map((project, idx) => (
                  <motion.li
                    key={project.slug}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 0.61, 0.36, 1] }}
                    className="border-b border-hair py-7"
                  >
                    <div className="grid gap-5 md:grid-cols-12 md:items-center md:gap-7">
                      <Link
                        href={`/work/${project.slug}`}
                        className="group block md:col-span-3"
                      >
                        <div className="frame frame-hover">
                          <div style={{ aspectRatio: 16 / 10 }}>
                            <Image
                              src={project.cover.src}
                              alt={project.cover.alt}
                              width={640}
                              height={400}
                              sizes="(min-width: 768px) 22vw, 92vw"
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </div>
                      </Link>

                      <div className="md:col-span-3">
                        <span className="index-num">
                          {String(
                            (showLeadPair ? lead.length : 0) + idx + 1,
                          ).padStart(2, "0")}
                        </span>
                        <h2 className="title mt-1">
                          <Link
                            href={`/work/${project.slug}`}
                            className="link-underline no-underline"
                          >
                            {project.name}
                          </Link>
                        </h2>
                        <p className="mt-1.5 text-[0.75rem] uppercase tracking-[0.1em] text-ink-3">
                          {project.tag}
                        </p>
                      </div>

                      <p className="max-w-[46ch] text-[0.9rem] leading-relaxed text-ink-3 md:col-span-4">
                        {project.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 md:col-span-2 md:flex-col md:items-end">
                        <StatusPill status={project.status} />
                        <div className="flex flex-wrap items-center gap-3 text-[0.82rem] font-medium">
                          <Link
                            href={`/work/${project.slug}`}
                            className="link-accent"
                          >
                            Case study →
                          </Link>
                          {project.liveUrl ? (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-quiet"
                            >
                              Live ↗
                            </a>
                          ) : null}
                          {project.repoUrl ? (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-quiet"
                            >
                              Code ↗
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </section>
      ) : null}

      {archive.length > 0 ? (
        <section
          className="shell pt-14 pb-6 md:pt-18"
          aria-labelledby="archive-heading"
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="eyebrow">Archive &amp; experiments</p>
              <h2 id="archive-heading" className="heading mt-2">
                Earlier builds &amp; visual prototypes.
              </h2>
            </div>
            <p className="max-w-[40ch] text-[0.85rem] text-ink-3">
              Internal tools, desktop experiments, and motion tests kept for
              technical reference.
            </p>
          </div>

          <ul className="border-t border-hair">
            {archive.map((project) => (
              <li
                key={project.slug}
                className="flex flex-col justify-between gap-4 border-b border-hair py-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="title text-[1.05rem]">
                      <Link
                        href={`/work/${project.slug}`}
                        className="link-underline no-underline"
                      >
                        {project.name}
                      </Link>
                    </h3>
                    <span className="text-[0.72rem] uppercase tracking-[0.1em] text-ink-3">
                      {project.tag}
                    </span>
                  </div>
                  <p className="mt-1 max-w-[60ch] text-[0.875rem] leading-relaxed text-ink-3">
                    {project.summary}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-4">
                  <StatusPill status={project.status} />
                  <Link
                    href={`/work/${project.slug}`}
                    className="link-accent text-[0.84rem] font-medium"
                  >
                    Details →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

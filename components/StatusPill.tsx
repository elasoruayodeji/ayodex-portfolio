import type { ProjectStatus } from "@/lib/projects";

const styles: Record<ProjectStatus, string> = {
  Live: "border-brand-line bg-brand-soft text-brand-ink",
  "Live prototype": "border-brand-line bg-brand-soft text-brand-ink",
  "Concept build": "border-hair-strong bg-white text-ink-3",
  "Not deployed": "border-hair-strong bg-white text-ink-3",
  Paused: "border-hair-strong bg-white text-ink-3",
};

const dot: Record<ProjectStatus, string> = {
  Live: "bg-[var(--live)]",
  "Live prototype": "bg-[var(--live)]",
  "Concept build": "bg-[var(--concept)]",
  "Not deployed": "bg-[var(--ink-3)]",
  Paused: "bg-[var(--ink-3)]",
};

export function StatusPill({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] ${styles[status]}`}
      style={{ borderRadius: "var(--r-pill)" }}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${dot[status]}`}
      />
      {status}
    </span>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { WorkExplorer } from "@/components/WorkExplorer";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Case studies from AYODEX Labs: a stock research platform, a streetwear storefront, a corporate concept site, an apartment website, a desktop AI experiment and more.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Work | AYODEX Labs",
    description:
      "Selected projects: what each one does, how it was built, and where it stands.",
    url: "/work",
    images: ["/og.png"],
  },
};

export default function WorkPage() {
  return (
    <>
      <Suspense fallback={<div className="shell py-20 text-ink-3">Loading projects…</div>}>
        <WorkExplorer projects={projects} />
      </Suspense>

      <section className="shell py-16 md:py-20">
        <div className="cta-panel flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="display-sm max-w-[24ch]">
              Have a project in mind?
            </h2>
            <p className="mt-3 max-w-[46ch] text-[0.925rem] text-ink-3">
              I take on a focused number of builds at a time. Share what you
              need and I&apos;ll help scope it cleanly.
            </p>
          </div>
          <Link href="/hire" className="btn shrink-0">
            Start a project
          </Link>
        </div>
      </section>
    </>
  );
}

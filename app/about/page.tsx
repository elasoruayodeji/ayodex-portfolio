import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Portrait } from "@/components/Portrait";
import { Reveal } from "@/components/Reveal";
import { StatusPill } from "@/components/StatusPill";
import { projects, projectStats } from "@/lib/projects";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Elasoru Solomon Ayodeji, independent developer and creative technologist in Nigeria. How I work, what I build, and the technology behind it.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About | AYODEX Labs",
    description:
      "Independent developer and creative technologist. Design, front end, and the systems behind the screen.",
    url: "/about",
    images: ["/og.png"],
  },
};

const capabilities = [
  {
    title: "Front end",
    items: [
      "React & Next.js",
      "TypeScript",
      "Semantic HTML & modern CSS",
      "Tailwind CSS",
      "Responsive layout",
      "Accessibility fundamentals",
    ],
  },
  {
    title: "Interfaces & motion",
    items: [
      "Design systems",
      "Typography & hierarchy",
      "Component architecture",
      "Motion & micro-interaction",
      "Form design & validation",
      "Reduced-motion support",
    ],
  },
  {
    title: "Data & integration",
    items: [
      "REST APIs",
      "Express proxies",
      "Supabase auth",
      "Google Apps Script",
      "localStorage state",
      "CSV & JSON data",
    ],
  },
  {
    title: "Tools & delivery",
    items: [
      "Git & GitHub",
      "Vite",
      "Vercel deployment",
      "Performance budgeting",
      "SEO metadata",
      "Technical writing",
    ],
  },
];

const timeline = [
  {
    stage: "Stage 01",
    title: "Systems & foundations",
    body: "Started with zero-infrastructure tooling and desktop software—from an automated student feedback system to a voice-controlled desktop assistant.",
  },
  {
    stage: "Stage 02",
    title: "Storefronts & commercial builds",
    body: "ICEEIT: cart, wishlist, product video, nine routes, and an interactive checkout flow, alongside promotional creative direction.",
  },
  {
    stage: "Stage 03",
    title: "Full-stack products & hospitality",
    body: "PREDICTA, a stock forecasting workspace with Express API proxying and backtesting; VANTAGE, a corporate concept; and Tolu's Space, a photography-led hospitality site.",
  },
  {
    stage: "Current",
    title: "AYODEX Labs Studio",
    body: "Designing and engineering high-speed storefronts, brand websites, and custom web applications for founders and growing businesses.",
  },
];

const exploring = [
  {
    title: "Static-first Next.js architecture",
    body: "Keeping public routes fast and self-contained without unnecessary server complexity.",
  },
  {
    title: "Restrained motion & accessibility",
    body: "Using layout transitions and micro-interactions that respect reduced-motion preferences.",
  },
  {
    title: "Practical commerce tooling",
    body: "Building lightweight storefront and enquiry workflows tailored for Nigerian businesses.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero shell">
        <p className="eyebrow">About</p>
        <div className="about-hero-grid">
          <h1 className="display">
            Design, front end, and everything in between.
          </h1>
          <div className="about-hero-figure">
            <Portrait />
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="lede">
              {site.name}, a developer and creative technologist based in{" "}
              {site.location}. My work sits between design and engineering—layout,
              typography, components, and the state logic underneath.
            </p>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <dl className="space-y-3 border-t border-hair pt-4 text-[0.85rem]">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-3">Based</dt>
                <dd>{site.location}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-3">Working</dt>
                <dd>Remotely, worldwide</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-3">Focus</dt>
                <dd className="text-right">Web products</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="band-ivory py-16 md:py-20">
        <div className="shell grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <h2 className="eyebrow">The short version</h2>
            <p className="display-sm mt-3 max-w-[16ch]">
              Built through real constraints.
            </p>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <div className="prose-block text-[0.975rem]">
              <p>
                I learned software by shipping projects with real limits rather
                than following endless tutorials: an online storefront built
                around product video, a stock research tool that shows forecast
                error margins, and a school feedback portal designed to work
                with zero server cost.
              </p>
              <p>
                Each project forced practical trade-offs—trimming unnecessary
                features, picking lighter tools, and keeping the interface
                straightforward for the people using it.
              </p>
              <p>
                Working independently means I handle design, front-end code,
                integrations, and copy together. It also means I only take on
                work I can finish cleanly and support properly.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-16 md:py-20">
        <Reveal>
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="eyebrow">Approach</h2>
              <p className="display-sm mt-3 max-w-[16ch]">
                How I approach a build.
              </p>
            </div>
            <div className="md:col-span-7 md:col-start-6">
              <ol className="border-t border-hair">
                {[
                  {
                    title: "Start with the core job",
                    body: "Once the main goal is clear, the layout and structure fall into place naturally.",
                  },
                  {
                    title: "Design in the browser",
                    body: "Type scale, spacing, and breakpoints are tested with real content on phones and laptops, not left to static mocks.",
                  },
                  {
                    title: "Choose the simpler tool",
                    body: "Static pages and focused scripts beat heavy infrastructure that adds maintenance without value.",
                  },
                  {
                    title: "Document limits clearly",
                    body: "Demo checkouts, unconfigured keys, and paused builds are stated plainly on each case study.",
                  },
                ].map((item, i) => (
                  <li
                    key={item.title}
                    className="grid gap-2 border-b border-hair py-5 sm:grid-cols-[2rem_1fr] sm:gap-4"
                  >
                    <span className="text-[0.7rem] tabular-nums text-ink-3">
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="title text-[1.1rem]">{item.title}</h3>
                      <p className="mt-1 max-w-[54ch] text-[0.9rem] leading-relaxed text-ink-3">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="band-warm py-16 md:py-20">
        <div className="shell">
          <Reveal>
            <h2 className="eyebrow">Capabilities</h2>
            <p className="display-sm mt-3 max-w-[24ch]">
              Tools and technologies used across the projects on this site.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((group, i) => (
              <Reveal key={group.title} delay={i * 60}>
                <div className="border-t border-hair pt-4">
                  <h3 className="title text-[1.05rem]">{group.title}</h3>
                  <ul className="mt-3 space-y-1.5">
                    {group.items.map((item) => (
                      <li key={item} className="text-[0.85rem] text-ink-3">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 max-w-[62ch] text-[0.85rem] leading-relaxed text-ink-3">
            Outside the web stack listed above, Python powers the desktop voice
            pipeline for DEX. Every tool listed here is actively used across the
            projects in this portfolio.
          </p>
        </div>
      </section>

      <section className="shell py-16 md:py-20">
        <Reveal>
          <div className="grid gap-12 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-7">
              <h2 className="eyebrow">Progression</h2>
              <ol className="mt-6 border-t border-hair">
                {timeline.map((item) => (
                  <li
                    key={item.stage}
                    className="grid gap-2 border-b border-hair py-6 md:grid-cols-12 md:gap-6"
                  >
                    <span className="text-[0.8rem] tabular-nums text-ink-3 md:col-span-3">
                      {item.stage}
                    </span>
                    <div className="md:col-span-9">
                      <h3 className="title text-[1.15rem]">{item.title}</h3>
                      <p className="mt-1.5 max-w-[54ch] text-[0.9rem] leading-relaxed text-ink-3">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="md:col-span-4 md:col-start-9">
              <h2 className="eyebrow">Currently exploring</h2>
              <ul className="mt-6 space-y-5 border-t border-hair pt-6">
                {exploring.map((item) => (
                  <li key={item.title}>
                    <h3 className="title text-[1.05rem]">{item.title}</h3>
                    <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-3">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="band-ivory py-16 md:py-20">
        <div className="shell">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="display-sm max-w-[24ch]">
                  Selected work.
                </h2>
                <p className="mt-3 max-w-[46ch] text-[0.925rem] text-ink-3">
                  {projectStats.total} projects across web apps, storefronts, and
                  concepts.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/work" className="btn">
                  See all {projectStats.total} projects
                </Link>
                <Link href="/hire" className="btn btn-outline">
                  Start a project
                </Link>
              </div>
            </div>
          </Reveal>

          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {projects.slice(4).concat(projects.slice(0, 1)).map((project) => (
              <li key={project.slug}>
                <Link href={`/work/${project.slug}`} className="group block no-underline">
                  <div className="frame frame-hover">
                    <div style={{ aspectRatio: 16 / 10 }}>
                      <Image
                        src={project.cover.src}
                        alt={project.cover.alt}
                        width={800}
                        height={500}
                        sizes="(min-width: 1024px) 22vw, 45vw"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="title text-[1.05rem]">
                      <span className="link-underline">{project.name}</span>
                    </h3>
                    <StatusPill status={project.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

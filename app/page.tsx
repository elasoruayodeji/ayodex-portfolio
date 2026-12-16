import Link from "next/link";
import { Portrait } from "@/components/Portrait";
import { TechMarquee } from "@/components/TechMarquee";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { LocalTime } from "@/components/LocalTime";
import { featuredProjects, projectStats } from "@/lib/projects";
import { site, whatsappLink } from "@/lib/site";

const services = [
  {
    n: "01",
    title: "Websites",
    body: "Business, corporate, personal and landing pages, designed around your content, built to load fast and hold up on a phone.",
    tags: ["Marketing sites", "Portfolios", "Landing pages"],
  },
  {
    n: "02",
    title: "Storefronts",
    body: "E-commerce experiences with clear product presentation, persistent cart and wishlist state, and checkout flows built around how your customers pay.",
    tags: ["Product grids", "Cart & wishlist", "WhatsApp orders"],
  },
  {
    n: "03",
    title: "Web applications",
    body: "Interfaces for tools that need more than static pages: data views, multi-step forms, dashboards, and the state behind them.",
    tags: ["React & Next.js", "TypeScript", "Dashboards"],
  },
  {
    n: "04",
    title: "Redesigns & fixes",
    body: "Updates for existing sites that no longer fit the business—improved typography, layout, and mobile behaviour without rebuilding from zero.",
    tags: ["Visual refresh", "Responsive repair", "Performance"],
  },
];

const approach = [
  {
    title: "Design is part of the build",
    body: "Type, spacing, and hierarchy are shaped alongside the components. Clean code still needs clear presentation.",
  },
  {
    title: "Clear scope and real status",
    body: "Every project shows what it actually does today—whether it is a live product, an interactive prototype, or a concept build.",
  },
  {
    title: "Light by default",
    body: "Fast-loading pages, compressed media, restrained motion, and minimal dependencies.",
  },
];

export default function HomePage() {
  /* Exactly three: the homepage is a showcase, not an index. */
  const showcase = featuredProjects.slice(0, 3);

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="hero-shell shell">
        <span aria-hidden="true" className="hero-wash" />

        <div className="hero-grid">
          <div className="hero-copy">
            <h1 className="display hero-title">
              Websites and products
              <br className="hidden sm:block" /> built to{" "}
              <em className="accent-phrase">perform.</em>
            </h1>

            <p className="lede">
              <strong className="font-semibold text-ink">AYODEX Labs</strong>{" "}
              partners with founders and businesses to design and engineer fast
              storefronts, corporate websites, and custom web applications.
            </p>

            <div className="hero-actions">
              <Link href="/work" className="btn hero-btn">
                See selected work
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/hire" className="btn btn-outline hero-btn">
                Start a project
              </Link>
            </div>
          </div>

          <div className="hero-figure">
            <Portrait priority />
          </div>
        </div>

        <div className="hero-foot">
          <p className="accent text-[1.35rem] leading-tight text-brand">
            {site.tagline}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] text-ink-3">
            <span>Currently available for select projects</span>
            <span aria-hidden="true">·</span>
            <LocalTime />
            <span aria-hidden="true">·</span>
            <a
              href={site.whatsapp.primaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-accent"
            >
              WhatsApp
            </a>
          </p>
        </div>
      </section>

      <TechMarquee />

      {/* ---------- selected work ---------- */}
      <section className="shell py-20 md:py-28" aria-labelledby="work-heading">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Selected work</p>
              <h2 id="work-heading" className="display-sm mt-3 max-w-[24ch]">
                Recent builds across web, commerce, and product.
              </h2>
            </div>
            <Link href="/work" className="btn btn-quiet btn-sm shrink-0">
              View all projects
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>

        {/* One per row on phones, three even columns on wide screens. */}
        <div className="hero-work-grid">
          {showcase.map((project, i) => (
            <Reveal key={project.slug} delay={i * 70}>
              <ProjectCard
                project={project}
                priority={i === 0}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 88vw, 92vw"
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- about ---------- */}
      <section
        className="band-warm py-20 md:py-28"
        aria-labelledby="about-heading"
      >
        <div className="shell grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Reveal>
              <p className="eyebrow">About</p>
              <h2 id="about-heading" className="display-sm mt-3 max-w-[18ch]">
                One studio. Built end to end.
              </h2>
              <Link href="/about" className="btn btn-outline btn-sm mt-7">
                More about me
              </Link>
            </Reveal>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <Reveal delay={80}>
              <div className="prose-block text-[0.975rem]">
                <p>
                  I work across the full front end of a product: layout,
                  typography, components, state, and the edge cases where an
                  interface usually breaks. Most of what I build runs in the
                  browser; some connects to APIs, spreadsheets, or desktop voice
                  tools.
                </p>
                <p>
                  I learned by shipping work with real constraints: a fashion
                  storefront built around product video, a market research
                  workspace that shows model uncertainty, and a school feedback
                  portal designed to run without a server budget.
                </p>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-hair pt-6 sm:grid-cols-4">
                {[
                  [String(projectStats.liveUrls), "Live deployments"],
                  ["Full-stack", "Design & build"],
                  ["Next.js", "Core platform"],
                  ["Global", "Remote delivery"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd>
                      <span className="note block text-[1.75rem] leading-none text-brand sm:text-[1.9rem]">
                        {value}
                      </span>
                      <span className="mt-1.5 block text-[0.75rem] uppercase tracking-[0.1em] text-ink-3">
                        {label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- services ---------- */}
      <section className="shell py-20 md:py-28" aria-labelledby="services-heading">
        <Reveal>
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="eyebrow">Services</p>
              <h2 id="services-heading" className="display-sm mt-3 max-w-[20ch]">
                What I can build for you.
              </h2>
            </div>
            <p className="lede md:col-span-6 md:col-start-7 md:pt-2">
              Every build starts with what the product needs to do. Scope stays
              focused so the finished work holds up.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 border-t border-line">
          {services.map((service) => (
            <Reveal key={service.n}>
              <div className="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-1">
                  <span className="index-num">{service.n}</span>
                </div>
                <h3 className="title md:col-span-4">
                  {service.title}
                </h3>
                <p className="text-[0.925rem] leading-relaxed text-muted md:col-span-5">
                  {service.body}
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem] uppercase tracking-[0.08em] text-muted-soft md:col-span-2 md:justify-end">
                  {service.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="mt-8 text-[0.875rem] text-muted">
            Not sure which category fits?{" "}
            <Link href="/hire" className="link-accent font-medium">
              Describe your project anyway
            </Link>{" "}
            — the enquiry form handles custom work.
          </p>
        </Reveal>
      </section>

      {/* ---------- approach ---------- */}
      <section
        className="band-forest py-20 md:py-28"
        aria-labelledby="approach-heading"
      >
        <div className="shell">
          <Reveal>
            <p className="eyebrow eyebrow-invert">How I work</p>
            <h2 id="approach-heading" className="display-sm mt-3 max-w-[22ch] text-white">
              Three rules that shape everything I ship.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {approach.map((item, i) => (
              <Reveal key={item.title} delay={i * 70}>
                <div className="border-t border-white/20 pt-5">
                  <span className="index-num text-[var(--brand-tint)]">
                    0{i + 1}
                  </span>
                  <h3 className="title mt-2.5 text-[1.25rem] text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-white/75">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- contact ---------- */}
      <section className="shell py-20 md:py-28" aria-labelledby="contact-heading">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <Reveal>
              <p className="eyebrow">Contact</p>
              <h2 id="contact-heading" className="display mt-4 max-w-[16ch]">
                Have something worth building?
              </h2>
              <p className="lede mt-6">
                Tell me what you need built and who it&apos;s for. I&apos;ll
                reply with clear questions, scope options, and pricing before
                any work starts.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/hire" className="btn">
                  Start a project
                </Link>
                <a
                  href={whatsappLink(
                    "Hi Ayodeji, I found AYODEX Labs and wanted to ask about a project.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  Message on WhatsApp
                </a>
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <Reveal delay={80}>
              <dl className="space-y-4 border-t border-line pt-6 text-[0.9rem]">
                <div>
                  <dt className="eyebrow">Email</dt>
                  <dd className="mt-1">
                    <a href={`mailto:${site.email}`} className="link-underline">
                      {site.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">WhatsApp</dt>
                  <dd className="mt-1">
                    <a
                      href={site.whatsapp.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline"
                    >
                      {site.whatsapp.primaryNumber}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Elsewhere</dt>
                  <dd className="mt-1">
                    <a
                      href={site.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline"
                    >
                      github.com/{site.githubHandle}
                    </a>
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

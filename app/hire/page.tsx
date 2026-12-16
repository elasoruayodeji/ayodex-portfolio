import type { Metadata } from "next";
import Link from "next/link";
import { HireForm } from "@/components/forms/HireForm";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Hire me",
  description:
    "Commission a website, storefront or web application from AYODEX Labs. Send a project enquiry with your name, category, budget and what the project needs to do.",
  alternates: { canonical: "/hire" },
  openGraph: {
    title: "Hire AYODEX Labs.",
    description:
      "Project enquiries for websites, storefronts and web applications. Send the brief through a structured form that opens in WhatsApp.",
    url: "/hire",
    images: ["/og.png"],
  },
};

const steps = [
  {
    n: "01",
    title: "Select your scope and submit",
    body: "Choose the site type, complexity, add-ons, and budget below. Submitting sends your full brief straight to AYODEX Labs.",
  },
  {
    n: "02",
    title: "I reply with questions or a plan",
    body: "Usually within 24–48 hours. If anything in the brief needs clarity, I ask upfront rather than guessing.",
  },
  {
    n: "03",
    title: "Agreed scope and pricing",
    body: "Nothing starts until we agree on deliverables, pricing, and communication milestones.",
  },
  {
    n: "04",
    title: "Build, review, hand over",
    body: "You see progress along the way. Handover includes the source code, deployment, and a short walkthrough.",
  },
];

export default function HirePage() {
  return (
    <>
      <section className="shell pt-12 pb-12 md:pt-16">
        <p className="eyebrow">Hire me</p>
        <div className="mt-4 grid gap-8 md:grid-cols-12">
          <h1 className="display md:col-span-7">
            Tell me about your project.
          </h1>
          <div className="md:col-span-4 md:col-start-9 md:pb-2">
            <p className="lede">
              Pick the project scope, budget range, and preferred contact method
              below to send a structured brief.
            </p>
            <p className="mt-4 text-[0.85rem] leading-relaxed text-muted">
              For anything else, whether a question, a correction or a hello, the{" "}
              <Link href="/contact" className="link-underline text-ink">
                contact page
              </Link>{" "}
              is the right door.
            </p>
          </div>
        </div>
      </section>

      <section className="band-ivory band-y">
        <div className="shell grid gap-10 py-14 md:grid-cols-12 md:gap-8 md:py-16">
          <div className="md:col-span-7">
            <h2 className="heading">Project enquiry</h2>
            <p className="mt-2 max-w-[52ch] text-[0.9rem] leading-relaxed text-muted">
              Required fields are marked. Optional fields help me answer
              properly the first time.
            </p>
            <div className="mt-8">
              <HireForm />
            </div>
          </div>

          <aside className="md:col-span-4 md:col-start-9">
            <div className="border-t border-line pt-5">
              <h2 className="eyebrow">What happens next</h2>
              <ol className="mt-4 space-y-5">
                {steps.map((step) => (
                  <li key={step.n} className="flex gap-4">
                    <span className="mt-0.5 text-[0.7rem] tabular-nums text-muted-soft">
                      {step.n}
                    </span>
                    <div>
                      <h3 className="title text-[1.05rem]">{step.title}</h3>
                      <p className="mt-1 text-[0.85rem] leading-relaxed text-muted">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-10 border-t border-line pt-5">
              <h2 className="eyebrow">Direct</h2>
              <ul className="mt-3 space-y-2 text-[0.875rem]">
                <li>
                  <a
                    href={site.whatsapp.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline"
                  >
                    WhatsApp {site.whatsapp.primaryNumber}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:+${site.whatsapp.primaryIntl}`}
                    className="link-underline"
                  >
                    Call +{site.whatsapp.primaryIntl}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`} className="link-underline">
                    {site.email}
                  </a>
                </li>
              </ul>
              <p className="mt-4 text-[0.8rem] leading-relaxed text-muted">
                Based in {site.location}. Working remotely with clients
                anywhere the time difference allows.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="shell py-16 md:py-20">
        <Reveal>
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2 className="display-sm max-w-[22ch]">
                Best-fit projects.
              </h2>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <div className="prose-block text-[0.95rem]">
                <p>
                  I take on a focused number of builds at a time—mainly business
                  sites, storefronts, and custom web applications that I can
                  design, build, and hand over cleanly.
                </p>
                <p>
                  Projects move smoothest when there is a clear decision-maker,
                  a defined goal, and a budget matched to the requested scope.
                </p>
              </div>
              <Link href="/work" className="link-quiet mt-6 inline-block text-[0.9rem] font-medium">
                See what that looks like in practice →
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

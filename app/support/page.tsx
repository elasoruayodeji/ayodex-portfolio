import type { Metadata } from "next";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { Reveal } from "@/components/Reveal";
import { SupportTiers } from "@/components/SupportTiers";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sponsor Open Work",
  description:
    "Back open-source tools, research prototypes, and technical resources at AYODEX Labs.",
  alternates: { canonical: "/support" },
  openGraph: {
    title: "Sponsor Open Work | AYODEX Labs",
    description:
      "Voluntary sponsorship for open-source tooling and independent software research at AYODEX Labs.",
    url: "/support",
    images: ["/og.png"],
  },
};

const copyValue = `${site.bank.name} | ${site.bank.accountNumber} | ${site.bank.accountName}`;

export default function SupportPage() {
  return (
    <>
      <section className="shell pt-12 pb-10 md:pt-16">
        <p className="eyebrow">Patronage &amp; sponsorship</p>
        <div className="mt-4 grid gap-8 md:grid-cols-12">
          <h1 className="display md:col-span-7">
            Back open tools &amp; independent research.
          </h1>
          <div className="md:col-span-4 md:col-start-9 md:pb-2">
            <p className="lede">
              Alongside client engagements, AYODEX Labs releases public
              repositories, forecasting prototypes, and educational tools.
              Organizations and individuals who value that work can sponsor it
              here.
            </p>
          </div>
        </div>
      </section>

      <section className="band-ivory">
        <div className="shell grid gap-12 py-14 md:grid-cols-12 md:gap-8 md:py-16">
          <div className="md:col-span-6">
            <h2 className="heading">Direct sponsorship transfer</h2>
            <p className="mt-2 max-w-[50ch] text-[0.9rem] leading-relaxed text-ink-3">
              Available for Nigerian sponsors via direct bank transfer. For
              international patronage or recurring partnerships, reach out by
              email.
            </p>

            <dl className="mt-8 border-t border-hair">
              <div className="flex items-baseline justify-between gap-6 border-b border-hair py-4">
                <dt className="eyebrow">Bank</dt>
                <dd className="text-[0.95rem] font-medium">{site.bank.name}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-b border-hair py-4">
                <dt className="eyebrow">Account name</dt>
                <dd className="text-right text-[0.95rem] font-medium">
                  {site.bank.accountName}
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-hair py-4">
                <dt className="eyebrow">Account number</dt>
                <dd className="flex flex-wrap items-center gap-2.5">
                  <span className="note shrink-0 whitespace-nowrap text-[1.15rem] tabular-nums tracking-[0.04em] text-brand-ink">
                    {site.bank.accountNumber}
                  </span>
                  <CopyButton
                    value={site.bank.accountNumber}
                    label="Copy number"
                    size="xs"
                  />
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <CopyButton
                value={copyValue}
                label="Copy all bank details"
                copiedLabel="Details copied"
                className="btn-outline"
              />
            </div>

            <p className="mt-8 border-l-2 border-hair-strong pl-4 text-[0.8rem] leading-relaxed text-ink-3">
              Sponsorship goes directly toward API hosting, tooling upkeep, and
              open-source research releases—with zero platform fees.
            </p>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            <SupportTiers />
          </div>
        </div>
      </section>

      <section className="shell py-16 md:py-20">
        <Reveal>
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2 className="display-sm max-w-[22ch]">
                Other ways to back the studio.
              </h2>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <ul className="space-y-4 border-t border-hair pt-5 text-[0.925rem] leading-relaxed text-ink-2">
                <li className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-1 w-3 shrink-0 bg-hair-strong" />
                  <span>
                    Introduce a founder or organization looking for a reliable
                    web design and engineering partner.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-1 w-3 shrink-0 bg-hair-strong" />
                  <span>
                    Commission AYODEX Labs directly for an upcoming product,
                    storefront, or website build.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-1 w-3 shrink-0 bg-hair-strong" />
                  <span>
                    Explore and star open-source builds on{" "}
                    <a
                      href={site.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline text-ink"
                    >
                      GitHub
                    </a>{" "}
                    or share feedback on live prototypes.
                  </span>
                </li>
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/hire" className="btn btn-sm">
                  Start a project
                </Link>
                <Link href="/work" className="btn btn-outline btn-sm">
                  View selected work
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

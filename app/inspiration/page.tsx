import type { Metadata } from "next";
import { InspirationTree } from "@/components/InspirationTree";
import { Reveal } from "@/components/Reveal";
import { profilePhotoSrc } from "@/lib/profilePhoto";

export const metadata: Metadata = {
  title: "Inspiration",
  description:
    "The people whose work shapes how AYODEX Labs builds: craft, ambition, and engineering excellence. Growth rooted in curiosity, learning and building.",
  alternates: { canonical: "/inspiration" },
  openGraph: {
    title: "Inspiration | AYODEX Labs",
    description:
      "A tree of influences: the people and ideas that shape how I build, rooted in curiosity, learning and building.",
    url: "/inspiration",
    images: ["/og.png"],
  },
};

export default function InspirationPage() {
  // Resolved on the server: the tree is a client component and cannot read the
  // filesystem itself.
  const me = profilePhotoSrc() ?? "/images/profile/profile.jpg";

  return (
    <>
      <section
        className="band-ivory pt-5 pb-8 md:pt-7 md:pb-10"
        aria-labelledby="tree-page-heading"
      >
        <div className="shell">
          <div className="flex flex-col gap-2 border-b border-hair pb-4 md:flex-row md:items-end md:justify-between md:gap-6">
            <div>
              <p className="eyebrow">Inspiration</p>
              <h1
                id="tree-page-heading"
                className="display-sm mt-1.5 text-[clamp(1.45rem,2.6vw,2.15rem)]"
              >
                A map of what shaped the work.
              </h1>
            </div>
            <p className="max-w-[36ch] text-[0.875rem] leading-snug text-ink-3 md:text-right">
              Rooted in curiosity, shaped by craft. Select any portrait on the
              tree to read more.
            </p>
          </div>

          <div className="mt-3 md:mt-4">
            <InspirationTree me={me} />
          </div>
        </div>
      </section>

      <section className="shell py-14 md:py-20">
        <Reveal>
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2 className="display-sm max-w-[18ch]">What I look for.</h2>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <div className="prose-block text-[0.95rem]">
                <p>
                  Work that is edited. A page with three things on it, each one
                  necessary, says more than a page with thirty. The same is true
                  of code: the best version of a component is usually the
                  smaller one.
                </p>
                <p>
                  People who stay focused and go deep. A developer who has
                  shipped one hard problem properly sets a stronger standard
                  than twelve rushed demos.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <p className="accent mt-12 border-t border-line pt-6 text-[1.5rem] leading-tight text-brand md:mt-16 md:text-[1.8rem]">
          Still learning. Still building. Still growing.
        </p>
      </section>
    </>
  );
}

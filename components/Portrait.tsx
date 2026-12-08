import Image from "next/image";
import { site } from "@/lib/site";
import { profilePhotoSrc } from "@/lib/profilePhoto";

/**
 * Minimal single-ring circular portrait.
 *
 * The photograph (or designed placeholder) fills a true circle framed by a
 * single hairline ring and subtle elevation. Driven by `--size`, so the frame
 * stays circular at every breakpoint.
 *
 * To use the real photo: drop it at `public/images/profile.jpg` (or .png /
 * .webp, or inside `public/images/profile/`). `lib/profilePhoto.ts` detects
 * it at build time and both this component and the inspiration tree switch
 * over with no further edits.
 */
export function Portrait({
  hasPortrait,
  className = "",
  priority = false,
  sizes = "(min-width: 1024px) 26rem, (min-width: 640px) 60vw, 78vw",
}: {
  hasPortrait?: boolean;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const src = profilePhotoSrc();
  const showPhoto = hasPortrait ?? Boolean(src);
  const initials = "EA";

  return (
    <div className={`portrait ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        fill="none"
        className="portrait-halo"
      >
        {/* faint concentric guide ring */}
        <circle
          cx="120"
          cy="120"
          r="116"
          stroke="rgba(29, 29, 31, 0.08)"
          strokeWidth="0.75"
        />

        {/* cardinal precision ticks */}
        <g stroke="rgba(29, 29, 31, 0.22)" strokeWidth="0.9" strokeLinecap="round">
          <line x1="120" y1="1" x2="120" y2="7.5" />
          <line x1="232.5" y1="120" x2="239" y2="120" />
          <line x1="120" y1="232.5" x2="120" y2="239" />
          <line x1="1" y1="120" x2="7.5" y2="120" />
        </g>

        {/* opposing architectural arcs */}
        <g className="portrait-orbit">
          <path
            d="M 155.8 9.7 A 116 116 0 0 1 232.6 91.9"
            stroke="var(--brand)"
            strokeOpacity="0.62"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="155.8"
            cy="9.7"
            r="2"
            fill="var(--brand)"
            fillOpacity="0.8"
          />
          <path
            d="M 84.2 230.3 A 116 116 0 0 1 7.4 148.1"
            stroke="rgba(29, 29, 31, 0.26)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <div className="portrait-disc" data-empty={!showPhoto || undefined}>
        {showPhoto && src ? (
          <Image
            src={src}
            alt={`${site.name}, portrait`}
            width={1000}
            height={1000}
            sizes={sizes}
            priority={priority}
            className="h-full w-full object-cover"
            style={{ objectPosition: "50% 42%" }}
          />
        ) : (
          <div className="portrait-placeholder">
            <span aria-hidden="true" className="portrait-initials">
              {initials}
            </span>
            <span className="portrait-caption">
              <span className="portrait-caption-name">{site.name}</span>
              <span className="portrait-caption-meta">
                Portrait forthcoming · {site.location}
              </span>
            </span>
          </div>
        )}
      </div>

      {!showPhoto ? (
        <span className="sr-only">
          Portrait photograph of {site.name} to be added. The circular frame is
          ready for it.
        </span>
      ) : null}
    </div>
  );
}

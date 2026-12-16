"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { branches, type InfluenceEntry } from "@/lib/inspiration";

/**
 * The inspiration tree, inspired by expressive ink-and-botanical tree art:
 * wide flared trunk base, calligraphic looping roots with fine grass tufts,
 * interwoven main boughs, a central arched canopy crown, and fine forked twigs
 * fanning into three portrait tips.
 */

type Tip = {
  entry: InfluenceEntry;
  align: "left" | "right" | "centre";
  /** Desktop anchor, in 1000x560 viewBox units. */
  x: number;
  y: number;
  /** Mobile anchor, in 420x680 viewBox units. */
  mx: number;
  my: number;
  delay: number;
};

const LEAF_BODY = "M 0 0 C 7 -8, 18 -7, 22 0 C 18 7, 7 8, 0 0 Z";
const LEAF_VEIN = "M 2 0 Q 11 -0.6 19 0";

/* ---------- desktop geometry: 1000x560 expressive ink canopy ---------- */

const TRUNK_X = 500;
const TRUNK_BASE = 442;

/** Wide organic flare at the root collar tapering into interwoven upper forks. */
const trunkPath = `M 442 ${TRUNK_BASE}
  C 474 414, 484 372, 486 322
  C 488 296, 492 276, 500 264
  C 508 276, 512 296, 514 322
  C 516 372, 526 414, 558 ${TRUNK_BASE}
  C 528 434, 472 434, 442 ${TRUNK_BASE} Z`;

const woodgrainPaths = [
  "M 474 432 C 486 396, 490 356, 493 296",
  "M 500 434 C 499 390, 501 344, 500 278",
  "M 526 432 C 514 396, 510 356, 507 296",
];

/** Calligraphic looping root scroll + delicate ground rootlets. */
const roots = [
  "M 442 442 C 390 464, 342 470, 352 454 C 360 440, 404 452, 450 470",
  "M 558 442 C 610 464, 658 470, 648 454 C 640 440, 596 452, 550 470",
  "M 450 470 C 482 480, 518 480, 550 470",
  "M 468 446 C 446 468, 418 482, 386 492",
  "M 532 446 C 554 468, 582 482, 614 492",
];

/** Short angled ink tufts along both sides of the root flare. */
const groundTufts = [
  "M 344 446 L 334 432",
  "M 360 442 L 354 426",
  "M 378 440 L 376 422",
  "M 398 438 L 400 422",
  "M 418 434 L 424 418",
  "M 582 434 L 576 418",
  "M 602 438 L 600 422",
  "M 622 440 L 624 422",
  "M 640 442 L 646 426",
  "M 656 446 L 666 432",
];

/**
 * Primary interwoven boughs and cascading forked twigs.
 * Left tip: (205, 236), Centre tip: (500, 128), Right tip: (795, 218).
 */
const limbs = [
  {
    id: "left",
    d: `M ${TRUNK_X + 6} 308 C 464 282, 340 278, 205 236`,
    tip: { x: 205, y: 236 },
    twigs: [
      /* Lower left sweeping bough + fine forks */
      "M 486 336 C 412 336, 326 322, 236 306",
      "M 366 328 C 330 338, 294 344, 258 342",
      "M 310 318 C 284 306, 258 292, 232 276",
      /* Upper-left fanned canopy branches */
      "M 402 280 C 362 246, 326 206, 286 154",
      "M 346 232 C 314 218, 286 204, 260 184",
      "M 314 190 C 296 172, 276 156, 250 142",
      "M 364 252 C 366 218, 376 188, 392 158",
      "M 378 194 C 360 176, 346 160, 336 140",
      "M 264 252 C 242 232, 224 210, 214 188",
    ],
  },
  {
    id: "right",
    d: `M ${TRUNK_X - 6} 316 C 536 284, 660 268, 795 218`,
    tip: { x: 795, y: 218 },
    twigs: [
      /* Lower right sweeping bough + fine forks */
      "M 514 332 C 588 334, 678 318, 766 298",
      "M 634 324 C 670 334, 706 340, 742 338",
      "M 690 314 C 718 302, 744 288, 770 272",
      /* Upper-right fanned canopy branches */
      "M 598 272 C 638 238, 674 198, 714 146",
      "M 654 224 C 686 210, 714 196, 740 176",
      "M 686 182 C 704 164, 724 148, 750 134",
      "M 636 244 C 634 210, 624 180, 608 150",
      "M 622 186 C 640 168, 654 152, 664 132",
      "M 736 240 C 758 220, 776 198, 786 176",
    ],
  },
  {
    id: "centre",
    /* Left half of interwoven centre heart-arch rising to Addy's crown tip */
    d: "M 496 284 C 462 246, 444 210, 468 182 C 482 166, 496 164, 500 128",
    tip: { x: 500, y: 128 },
    twigs: [
      /* Right half of interwoven centre heart-arch */
      "M 504 284 C 538 246, 556 210, 532 182 C 518 166, 504 164, 500 128",
      /* Crown offshoots */
      "M 462 214 C 434 192, 416 170, 404 144",
      "M 538 214 C 566 192, 584 170, 596 144",
      "M 476 174 C 458 154, 444 136, 434 114",
      "M 524 174 C 542 154, 556 136, 566 114",
    ],
  },
] as const;

const canopyWashes = [
  { cx: 292, cy: 232, rx: 145, ry: 92 },
  { cx: 500, cy: 152, rx: 162, ry: 98 },
  { cx: 708, cy: 218, rx: 145, ry: 92 },
];

const leaves: [number, number, number, number][] = [
  [286, 154, -135, 0.88],
  [260, 184, -148, 0.78],
  [250, 142, -162, 0.74],
  [392, 158, -72, 0.82],
  [336, 140, -118, 0.76],
  [236, 306, 172, 0.84],
  [258, 342, 160, 0.72],
  [232, 276, -154, 0.76],
  [214, 188, -114, 0.74],
  [714, 146, -45, 0.88],
  [740, 176, -32, 0.78],
  [750, 134, -18, 0.74],
  [608, 150, -108, 0.82],
  [664, 132, -62, 0.76],
  [766, 298, 8, 0.84],
  [742, 338, 20, 0.72],
  [770, 272, -26, 0.76],
  [786, 176, -66, 0.74],
  [404, 144, -124, 0.84],
  [434, 114, -112, 0.78],
  [596, 144, -56, 0.84],
  [566, 114, -68, 0.78],
];

const blossomBuds: [number, number, number][] = [
  [276, 146, 3.0],
  [242, 136, 2.7],
  [398, 148, 2.8],
  [248, 344, 2.8],
  [724, 138, 3.0],
  [758, 128, 2.7],
  [602, 140, 2.8],
  [752, 340, 2.8],
  [396, 136, 2.8],
  [604, 136, 2.8],
];

/* ---------- mobile geometry: 420x680 expressive ink canopy ---------- */

const M_BASE = 548;

const mobileTrunkPath = `M 176 ${M_BASE}
  C 194 500, 200 426, 202 354
  C 203 298, 205 256, 210 226
  C 215 256, 217 298, 218 354
  C 220 426, 226 500, 244 ${M_BASE}
  C 224 542, 196 542, 176 ${M_BASE} Z`;

const mobileWoodgrain = [
  "M 196 538 C 204 474, 206 408, 208 264",
  "M 224 538 C 216 474, 214 408, 212 264",
];

const mobileRoots = [
  "M 176 548 C 142 566, 108 572, 116 558 C 122 548, 152 558, 184 574",
  "M 244 548 C 278 566, 312 572, 304 558 C 298 548, 268 558, 236 574",
  "M 184 574 C 202 582, 218 582, 236 574",
  "M 188 554 C 166 574, 136 592, 104 606",
  "M 232 554 C 254 574, 284 592, 316 606",
];

const mobileTufts = [
  "M 110 548 L 102 536",
  "M 128 544 L 124 530",
  "M 148 540 L 146 526",
  "M 272 540 L 274 526",
  "M 292 544 L 296 530",
  "M 310 548 L 318 536",
];

const mobileLimbs = [
  {
    id: "top",
    d: "M 208 238 C 244 214, 280 178, 298 124",
    tip: { x: 298, y: 124 },
    twigs: [
      "M 212 238 C 246 204, 238 176, 210 156",
      "M 208 238 C 174 204, 182 176, 210 156",
      "M 248 216 C 276 196, 298 182, 326 170",
      "M 186 218 C 162 198, 144 180, 128 158",
    ],
  },
  {
    id: "middle",
    d: "M 214 342 C 168 324, 134 294, 118 248",
    tip: { x: 118, y: 248 },
    twigs: [
      "M 176 326 C 146 310, 122 298, 90 292",
      "M 188 332 C 176 300, 164 280, 148 258",
      "M 142 308 C 122 320, 102 326, 82 324",
    ],
  },
  {
    id: "low",
    d: "M 206 444 C 252 426, 286 400, 298 362",
    tip: { x: 298, y: 362 },
    twigs: [
      "M 244 428 C 274 414, 300 404, 330 402",
      "M 232 434 C 246 406, 260 388, 276 372",
      "M 278 414 C 296 424, 316 428, 336 426",
    ],
  },
] as const;

const mobileCanopyWashes = [
  { cx: 256, cy: 148, rx: 105, ry: 72 },
  { cx: 145, cy: 266, rx: 95, ry: 68 },
  { cx: 268, cy: 378, rx: 95, ry: 64 },
];

const mobileLeaves: [number, number, number, number][] = [
  [326, 170, -18, 0.8],
  [128, 158, -138, 0.84],
  [90, 292, 174, 0.8],
  [148, 258, -116, 0.74],
  [82, 324, 166, 0.7],
  [330, 402, 8, 0.8],
  [276, 372, -52, 0.72],
  [336, 426, 18, 0.7],
];

const mobileBuds: [number, number, number][] = [
  [334, 168, 2.7],
  [120, 152, 2.7],
  [82, 290, 2.7],
  [338, 400, 2.7],
];

export function InspirationTree({ me }: { me?: string | null }) {
  const uid = useId().replace(/[:]/g, "");
  const [open, setOpen] = useState<string | null>(null);
  const treeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (treeRef.current && !treeRef.current.contains(e.target as Node)) {
        setOpen(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const mobileLimbsFor = { craft: 0, ideas: 1, people: 2 } as const;

  const tips: Tip[] = branches.map((branch) => {
    const limb = limbs.find((l) => l.id === branch.side)!;
    const mobile =
      mobileLimbs[mobileLimbsFor[branch.id as keyof typeof mobileLimbsFor]];
    return {
      entry: branch.entries[0],
      align: branch.side,
      x: limb.tip.x,
      y: limb.tip.y,
      mx: mobile.tip.x,
      my: mobile.tip.y,
      delay:
        branch.side === "centre" ? 1.2 : branch.side === "left" ? 1.4 : 1.6,
    };
  });

  const openEntry = tips.find((t) => t.entry.id === open)?.entry ?? null;

  return (
    <div ref={treeRef} className={`tree tree--${uid}`}>
      <div className="tree-frame">
        {/* ---------- desktop drawing (1000x560) ---------- */}
        <div className="tree-canvas tree-canvas--desktop" aria-hidden="true">
          <svg
            viewBox="0 0 1000 560"
            className="tree-svg"
            preserveAspectRatio="xMidYMid meet"
            role="presentation"
          >
            <defs>
              <linearGradient id={`${uid}-trunk`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.92" />
                <stop offset="0.6" stopColor="var(--brand)" stopOpacity="0.98" />
                <stop offset="1" stopColor="var(--brand-ink)" stopOpacity="0.94" />
              </linearGradient>
              <radialGradient id={`${uid}-ground`} cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.11" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-canopy`} cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.06" />
                <stop offset="0.65" stopColor="var(--brand)" stopOpacity="0.025" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* canopy silhouettes + ground shadow */}
            <g className="tree-ground">
              {canopyWashes.map((wash) => (
                <ellipse
                  key={`${wash.cx}-${wash.cy}`}
                  cx={wash.cx}
                  cy={wash.cy}
                  rx={wash.rx}
                  ry={wash.ry}
                  fill={`url(#${uid}-canopy)`}
                />
              ))}
              <ellipse
                cx="500"
                cy="476"
                rx="255"
                ry="42"
                fill={`url(#${uid}-ground)`}
              />
            </g>

            {/* calligraphic roots + grass tufts */}
            <g className="tree-limbs tree-limbs--roots">
              {roots.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1}
                  className="tree-stroke tree-stroke--root"
                  style={{ animationDelay: `${0.04 + i * 0.06}s` }}
                />
              ))}
              {groundTufts.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1}
                  className="tree-stroke tree-stroke--tuft"
                  style={{ animationDelay: `${0.32 + i * 0.025}s` }}
                />
              ))}
            </g>

            {/* flared trunk + woodgrain */}
            <path
              d={trunkPath}
              fill={`url(#${uid}-trunk)`}
              className="tree-trunk"
              style={{ animationDelay: "0.35s" }}
            />
            <g className="tree-limbs">
              {woodgrainPaths.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1}
                  className="tree-stroke tree-stroke--grain"
                  style={{ animationDelay: `${0.62 + i * 0.07}s` }}
                />
              ))}
            </g>

            {/* interwoven boughs + twigs */}
            <g className="tree-limbs">
              {limbs.map((limb, i) => (
                <g key={limb.id}>
                  <path
                    d={limb.d}
                    pathLength={1}
                    className="tree-stroke tree-stroke--branch"
                    style={{ animationDelay: `${0.74 + i * 0.14}s` }}
                  />
                  {limb.twigs.map((d, j) => (
                    <path
                      key={d}
                      d={d}
                      pathLength={1}
                      className="tree-stroke tree-stroke--twig"
                      style={{
                        animationDelay: `${1.02 + i * 0.1 + j * 0.04}s`,
                      }}
                    />
                  ))}
                </g>
              ))}
            </g>

            {/* veined leaves + buds */}
            <g className="tree-leaves">
              {leaves.map(([x, y, rot, scale], i) => (
                <g
                  key={`${x}-${y}`}
                  transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}
                  className="tree-leaf"
                  style={{ animationDelay: `${1.32 + i * 0.028}s` }}
                >
                  <path d={LEAF_BODY} className="tree-leaf-body" />
                  <path d={LEAF_VEIN} className="tree-leaf-vein" />
                </g>
              ))}
              {blossomBuds.map(([cx, cy, r], i) => (
                <circle
                  key={`${cx}-${cy}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  className="tree-bud"
                  style={{ animationDelay: `${1.6 + i * 0.035}s` }}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* ---------- mobile drawing (420x680) ---------- */}
        <div className="tree-canvas tree-canvas--mobile" aria-hidden="true">
          <svg
            viewBox="0 0 420 680"
            className="tree-svg"
            preserveAspectRatio="xMidYMid meet"
            role="presentation"
          >
            <defs>
              <linearGradient id={`${uid}-m-trunk`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.92" />
                <stop offset="1" stopColor="var(--brand-ink)" stopOpacity="0.95" />
              </linearGradient>
              <radialGradient id={`${uid}-m-ground`} cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.12" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-m-canopy`} cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.06" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g className="tree-ground">
              {mobileCanopyWashes.map((wash) => (
                <ellipse
                  key={`${wash.cx}-${wash.cy}`}
                  cx={wash.cx}
                  cy={wash.cy}
                  rx={wash.rx}
                  ry={wash.ry}
                  fill={`url(#${uid}-m-canopy)`}
                />
              ))}
              <ellipse
                cx="210"
                cy="584"
                rx="168"
                ry="40"
                fill={`url(#${uid}-m-ground)`}
              />
            </g>

            <g className="tree-limbs">
              {mobileRoots.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1}
                  className="tree-stroke tree-stroke--root"
                  style={{ animationDelay: `${0.04 + i * 0.06}s` }}
                />
              ))}
              {mobileTufts.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1}
                  className="tree-stroke tree-stroke--tuft"
                  style={{ animationDelay: `${0.32 + i * 0.03}s` }}
                />
              ))}
            </g>

            <path
              d={mobileTrunkPath}
              fill={`url(#${uid}-m-trunk)`}
              className="tree-trunk"
              style={{ animationDelay: "0.35s" }}
            />
            <g className="tree-limbs">
              {mobileWoodgrain.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1}
                  className="tree-stroke tree-stroke--grain"
                  style={{ animationDelay: `${0.62 + i * 0.07}s` }}
                />
              ))}
            </g>

            <g className="tree-limbs">
              {mobileLimbs.map((limb, i) => (
                <g key={limb.id}>
                  <path
                    d={limb.d}
                    pathLength={1}
                    className="tree-stroke tree-stroke--branch"
                    style={{ animationDelay: `${0.74 + i * 0.14}s` }}
                  />
                  {limb.twigs.map((d, j) => (
                    <path
                      key={d}
                      d={d}
                      pathLength={1}
                      className="tree-stroke tree-stroke--twig"
                      style={{
                        animationDelay: `${1.02 + i * 0.1 + j * 0.05}s`,
                      }}
                    />
                  ))}
                </g>
              ))}
            </g>

            <g className="tree-leaves">
              {mobileLeaves.map(([x, y, rot, scale], i) => (
                <g
                  key={`${x}-${y}`}
                  transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}
                  className="tree-leaf"
                  style={{ animationDelay: `${1.32 + i * 0.03}s` }}
                >
                  <path d={LEAF_BODY} className="tree-leaf-body" />
                  <path d={LEAF_VEIN} className="tree-leaf-vein" />
                </g>
              ))}
              {mobileBuds.map(([cx, cy, r], i) => (
                <circle
                  key={`${cx}-${cy}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  className="tree-bud"
                  style={{ animationDelay: `${1.6 + i * 0.04}s` }}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* ---------- root: me ---------- */}
        <div className="tree-root">
          <div className="tree-root-badge" aria-hidden="true">
            {me ? (
              <Image
                src={me}
                alt=""
                fill
                sizes="48px"
                className="tree-root-photo"
              />
            ) : (
              "ESG"
            )}
          </div>
          <p className="tree-root-label">Where it begins</p>
          <p className="tree-root-words">Curiosity · Learning · Building</p>
        </div>

        {/* ---------- the three inspirations ---------- */}
        <ul className="tree-tips">
          {tips.map((tip) => {
            const isOpen = open === tip.entry.id;
            const panelId = `${uid}-panel-${tip.entry.id}`;
            return (
              <li
                key={tip.entry.id}
                data-open={isOpen ? "true" : undefined}
                className={`tree-tip tree-tip--${tip.align}`}
                style={
                  {
                    "--x": `${(tip.x / 1000) * 100}%`,
                    "--y": `${(tip.y / 560) * 100}%`,
                    "--mx": `${(tip.mx / 420) * 100}%`,
                    "--my": `${(tip.my / 680) * 100}%`,
                    "--delay": `${tip.delay}s`,
                  } as React.CSSProperties
                }
              >
                <button
                  type="button"
                  className="tree-portrait"
                  data-filled={tip.entry.image ? "" : undefined}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : tip.entry.id)}
                >
                  {tip.entry.image ? (
                    <Image
                      src={tip.entry.image}
                      alt={tip.entry.imageAlt ?? tip.entry.name}
                      fill
                      sizes="(min-width: 900px) 118px, 84px"
                      className="tree-portrait-img"
                    />
                  ) : (
                    <span className="tree-portrait-fallback">
                      {tip.entry.name.charAt(0)}
                    </span>
                  )}
                  <span className="sr-only">
                    {isOpen ? "Hide details for" : "Show details for"}{" "}
                    {tip.entry.name}
                  </span>
                </button>

                <div className="tree-tip-text">
                  <p className="tree-tip-name">{tip.entry.name}</p>
                  <p className="tree-tip-role">{tip.entry.role}</p>
                </div>

                <AnimatePresence>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      className="tree-tip-panel"
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
                    >
                      <p className="tree-tip-note">{tip.entry.note}</p>
                      {tip.entry.link ? (
                        <a
                          href={tip.entry.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tree-tip-link"
                        >
                          {tip.entry.linkLabel ?? tip.entry.link}
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                      {tip.entry.imageCredit ? (
                        <p className="tree-tip-credit">{tip.entry.imageCredit}</p>
                      ) : null}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Mobile detail card */}
      <div className="tree-detail" aria-live="polite">
        <AnimatePresence mode="wait">
          {openEntry ? (
            <motion.div
              key={openEntry.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <div className="tree-detail-head">
                <div>
                  <p className="tree-detail-name">{openEntry.name}</p>
                  <p className="tree-detail-role">{openEntry.role}</p>
                </div>
                <button
                  type="button"
                  className="tree-detail-close"
                  onClick={() => setOpen(null)}
                  aria-label={`Close details for ${openEntry.name}`}
                >
                  Close
                </button>
              </div>
              <p className="tree-tip-note">{openEntry.note}</p>
              {openEntry.link ? (
                <a
                  href={openEntry.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tree-tip-link"
                >
                  {openEntry.linkLabel ?? openEntry.link}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {openEntry.imageCredit ? (
                <p className="tree-tip-credit">{openEntry.imageCredit}</p>
              ) : null}
            </motion.div>
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="tree-detail-empty"
            >
              Tap a portrait to read why their work sits on the tree.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

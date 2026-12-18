"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

/**
 * Slide 6: "How We Built Aurelia Jewel AI"
 *
 * This is the slide BODY only. The deck's own header and footer stay as they are.
 * Logos are read from /public/logos. If a file is missing, the tool's name shows instead.
 */

const GOLD = "#c8a873";
const GREEN = "#7cc49a";
const INK = "#f1ece0";
const MUTE = "#a9b4b3";

type Step = {
  label: string;
  tool: string;
  logo: string;
  text: string;
  picture: ReactNode;
};

/* ---------- Pictures: one ring, from sketch to live website ---------- */

function Ring({
  x,
  y,
  scale = 0.92,
  sketch = false,
  gemFill = "none",
  gemLine = "#dff3ea",
}: {
  x: number;
  y: number;
  scale?: number;
  sketch?: boolean;
  gemFill?: string;
  gemLine?: string;
}) {
  const dash = sketch ? "4 4" : undefined;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeDasharray={dash}>
      <circle cx="0" cy="10" r="24" stroke={GOLD} strokeWidth="5" />
      <path
        d="M-15 -31 L-9 -40 L9 -40 L15 -31 L0 -14 Z"
        fill={gemFill}
        stroke={gemLine}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M-15 -31 L15 -31 M-5 -31 L0 -14 L5 -31 M-5 -31 L-3 -40 M5 -31 L3 -40"
        stroke={gemLine}
        strokeWidth="1.3"
      />
    </g>
  );
}

function Picture({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="18 4 184 124"
      className="mx-auto block h-auto max-h-[120px] xl:max-h-[156px] w-full max-w-[260px] lg:max-w-none"
    >
      {children}
    </svg>
  );
}

const planPicture = (
  <Picture label="Sketch of a ring on a plan">
    <rect x="38" y="10" width="144" height="112" rx="8" fill="#17262c" stroke={GOLD} strokeWidth="1.6" />
    <path d="M38 38H182M38 66H182M38 94H182M74 10V122M110 10V122M146 10V122" stroke="#2c434b" fill="none" />
    <Ring x={88} y={78} sketch />
    <path d="M132 50h36M132 64h28M132 78h36M132 92h22" stroke={MUTE} strokeWidth="3" strokeLinecap="round" />
    <g transform="translate(160 120) rotate(-42)">
      <rect x="0" y="-6" width="44" height="12" rx="2" fill={GOLD} />
      <path d="M0 -6L-13 0L0 6Z" fill={INK} />
      <path d="M-8.5 -2L-13 0L-8.5 2Z" fill="#121c1f" />
    </g>
  </Picture>
);

const codePicture = (
  <Picture label="Ring being built in a code window">
    <rect x="26" y="10" width="168" height="112" rx="10" fill="#0b1214" stroke={GOLD} strokeWidth="1.6" />
    <path d="M26 32H194" stroke={GOLD} strokeWidth="1.2" opacity="0.6" />
    <circle cx="40" cy="21" r="3.5" fill={GOLD} />
    <circle cx="52" cy="21" r="3.5" fill={MUTE} />
    <circle cx="64" cy="21" r="3.5" fill={GREEN} />
    <g strokeWidth="4" strokeLinecap="round">
      <path d="M42 48h22M42 88h16" stroke={GOLD} />
      <path d="M72 48h26M54 61h34M66 88h28" stroke={MUTE} />
      <path d="M54 74h46M42 102h40" stroke={GREEN} />
    </g>
    <Ring x={150} y={84} />
  </Picture>
);

const aiPicture = (
  <Picture label="Chat about a ring">
    <path
      d="M30 20a12 12 0 0 1 12 -12h84a12 12 0 0 1 12 12v64a12 12 0 0 1 -12 12h-58l-18 18v-18h-8a12 12 0 0 1 -12 -12z"
      fill="#1d1a12"
      stroke={GOLD}
      strokeWidth="1.6"
    />
    <Ring x={84} y={62} gemFill="#274a3c" />
    <path d="M118 22v14M111 29h14M52 64v10M47 69h10" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    <rect x="124" y="74" width="76" height="46" rx="11" fill="#16352a" stroke={GREEN} strokeWidth="1.6" />
    <path d="M138 89h48M138 103h30" stroke={GREEN} strokeWidth="3.5" strokeLinecap="round" />
  </Picture>
);

const savePicture = (
  <Picture label="Ring kept safe in a box">
    <path d="M58 58 L70 14 H150 L162 58 Z" fill="#241f15" stroke={GOLD} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M74 50 L82 22 H138 L146 50 Z" fill="#17120b" />
    <Ring x={110} y={56} scale={0.86} gemFill="#274a3c" />
    <path
      d="M48 66H172V112a8 8 0 0 1 -8 8H56a8 8 0 0 1 -8 -8Z"
      fill="#2c2518"
      stroke={GOLD}
      strokeWidth="1.6"
    />
    <path d="M48 78H172" stroke={GOLD} strokeWidth="1.2" opacity="0.55" />
    <circle cx="110" cy="97" r="12" fill="#16352a" stroke={GREEN} strokeWidth="1.6" />
    <path
      d="M104.5 97.5l4 4l7.5 -8"
      fill="none"
      stroke={GREEN}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Picture>
);

const livePicture = (
  <Picture label="Finished ring live on a website">
    <rect x="22" y="10" width="176" height="112" rx="10" fill="#10251d" stroke={GREEN} strokeWidth="1.8" />
    <path d="M22 34H198" stroke={GREEN} strokeWidth="1.2" opacity="0.6" />
    <rect x="54" y="16.5" width="112" height="11" rx="5.5" fill="#1e4233" />
    <circle cx="37" cy="22" r="4" fill={GREEN} />
    <path d="M78 112 L92 44 H128 L142 112 Z" fill="#1c4635" opacity="0.7" />
    <Ring x={110} y={78} scale={1} gemFill="#3d7a62" gemLine="#eafff5" />
    <path d="M68 112H152" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
    <path d="M58 56v14M51 63h14M164 70v12M158 76h12" stroke={INK} strokeWidth="2" strokeLinecap="round" />
  </Picture>
);

/* ---------- Words and logos: edit here ---------- */

const STEPS: Step[] = [
  {
    label: "1. Plan",
    tool: "Claude",
    logo: "/logos/claude.svg",
    text: "We told Claude our idea. It wrote the full plan for the app, step by step.",
    picture: planPicture,
  },
  {
    label: "2. Code",
    tool: "Antigravity",
    logo: "/logos/antigravity.svg",
    text: "Google Antigravity followed the plan and wrote the code for every page.",
    picture: codePicture,
  },
  {
    label: "3. Add the AI",
    tool: "GPT API",
    logo: "/logos/openai.svg",
    text: "OpenAI’s GPT API is the brain. It chats, reads lab reports and redesigns jewellery photos.",
    picture: aiPicture,
  },
  {
    label: "4. Save",
    tool: "GitHub",
    logo: "/logos/github.svg",
    text: "All our code is kept safe on GitHub, with a history of every change.",
    picture: savePicture,
  },
  {
    label: "5. Go live",
    tool: "Vercel",
    logo: "/logos/vercel.svg",
    text: "Vercel puts the app online and gives us a live link to share.",
    picture: livePicture,
  },
];

/* ---------- Layout ---------- */

function ToolLogo({ src, tool }: { src: string; tool: string }) {
  const [missing, setMissing] = useState(false);

  // The server-rendered <img> can fail before React is ready, so check the file once here.
  useEffect(() => {
    const probe = new Image();
    probe.onerror = () => setMissing(true);
    probe.src = src;
    return () => {
      probe.onerror = null;
    };
  }, [src]);

  return (
    <div className="flex size-[76px] shrink-0 items-center justify-center rounded-2xl bg-[#f1ece0] p-3 text-center text-[11px] font-semibold leading-tight text-[#57503f]">
      {missing ? (
        <span aria-hidden="true">{tool}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${tool} logo`}
          className="size-full object-contain"
        />
      )}
    </div>
  );
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 26 20"
      className="h-5 w-[26px] shrink-0 rotate-90 self-center lg:rotate-0"
    >
      <path
        d="M2 10H20M14 3l8 7l-8 7"
        fill="none"
        stroke={GOLD}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HowWeMadeItSlide() {
  return (
    <section className="flex min-h-full w-full flex-col gap-5 xl:gap-[30px] rounded-2xl bg-[#121c1f] px-5 pb-5 pt-6 xl:pb-[30px] xl:pt-[34px] text-[#f1ece0] lg:px-10 xl:px-12">
      <div className="flex flex-col gap-2">
        {/* Same heading font class as the deck's other slides (Cormorant Garamond 600). */}
        <h1 className="font-display text-[40px] font-semibold leading-[1.08] lg:text-[54px]">
          How We Built Aurelia Jewel AI
        </h1>
        <p className="text-xl leading-7 text-[#a9b4b3]">Five tools took us from an idea to a live website.</p>
      </div>

      <div className="flex flex-1 flex-col items-stretch gap-2.5 lg:flex-row">
        {STEPS.map((step, i) => {
          const last = i === STEPS.length - 1;
          return (
            <Fragment key={step.tool}>
              {i > 0 && <Arrow />}
              <article
                className={`flex min-w-0 flex-col gap-3.5 xl:gap-[18px] rounded-[18px] border-[1.5px] px-[19px] pb-5 pt-[18px] lg:flex-1 lg:basis-0 ${
                  last ? "border-[#5d9a7a] bg-[#10211b]" : "border-[#4b4433] bg-[#0f181b]"
                }`}
              >
                {step.picture}
                <ToolLogo src={step.logo} tool={step.tool} />
                <div className="flex flex-col gap-1">
                  <p className={`text-[17px] font-semibold leading-[22px] ${last ? "text-[#7cc49a]" : "text-[#c8a873]"}`}>
                    {step.label}
                  </p>
                  <h2 className="text-[29px] font-semibold leading-[35px] tracking-[-0.015em]">{step.tool}</h2>
                </div>
                <p className="text-[18px] leading-[26px] text-[#c3cccb]">{step.text}</p>
              </article>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

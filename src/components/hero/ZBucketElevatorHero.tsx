import { Link } from "wouter";

const BUCKET_OFFSETS = Array.from({ length: 12 }, (_, i) => `${-(i * (7.2 / 12)).toFixed(2)}s`);

/**
 * Transparent, GPU-accelerated animated SVG of a Z Bucket Elevator
 * showing continuous chain travel, rotating sprockets, infeed granules,
 * and top discharge flow for the homepage hero section.
 */
export default function ZBucketElevatorHero() {
  // Closed Z-shaped loop path for buckets:
  // Bottom horizontal infeed -> up vertical shaft -> top horizontal discharge -> return loop
  const bucketLoopPath =
    "M 68 354 L 185 354 L 185 96 L 348 96 L 348 124 L 213 124 L 213 382 L 68 382 Z";

  return (
    <div className="relative w-full max-w-[540px] mx-auto select-none">
      {/* Subtle radial glow behind machine */}
      <div className="absolute inset-8 rounded-full bg-[#2E7AF9]/15 blur-3xl pointer-events-none" />

      <svg
        viewBox="0 0 430 430"
        className="w-full h-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.45)]"
        role="img"
        aria-label="Working Z Bucket Elevator animation"
      >
        <defs>
          <linearGradient id="ss-casing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#1e293b" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="ss-rim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <linearGradient id="bucket-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="motor-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f3d8f" />
          </linearGradient>
        </defs>

        {/* Floor reference line */}
        <line x1="25" y1="402" x2="405" y2="402" stroke="#2E7AF9" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Support Frame Legs */}
        <g stroke="#64748b" strokeWidth="4" strokeLinecap="round">
          <line x1="85" y1="392" x2="85" y2="402" />
          <line x1="215" y1="392" x2="215" y2="402" />
          <line x1="330" y1="138" x2="330" y2="402" strokeOpacity="0.35" strokeDasharray="6 4" />
          <line x1="312" y1="402" x2="348" y2="402" strokeOpacity="0.45" />
        </g>

        {/* Outer Z-Shaped Stainless Steel Casing */}
        <path
          d="M 48 338 L 166 338 L 166 78 L 368 78 L 368 140 L 230 140 L 230 395 L 48 395 Z"
          fill="url(#ss-casing)"
          stroke="url(#ss-rim)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Inner Window Cutout showing moving chain & buckets */}
        <path
          d="M 60 348 L 178 348 L 178 90 L 355 90 L 355 130 L 219 130 L 219 386 L 60 386 Z"
          fill="#091322"
          fillOpacity="0.88"
          stroke="#2E7AF9"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Infeed Hopper (Bottom Left) */}
        <polygon
          points="56,282 126,282 110,338 72,338"
          fill="url(#ss-casing)"
          stroke="url(#ss-rim)"
          strokeWidth="2"
        />
        <line x1="52" y1="282" x2="130" y2="282" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />

        {/* Animated Falling Material into Infeed Hopper */}
        <g fill="#f59e0b">
          {[0, 0.35, 0.7, 1.05].map((delay, idx) => (
            <circle key={`in-${idx}`} cx={84 + (idx % 3) * 7} cy="272" r="2.8">
              <animate
                attributeName="cy"
                values="266;334"
                dur="1.4s"
                begin={`${delay}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                dur="1.4s"
                begin={`${delay}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </g>

        {/* Top Discharge Chute (Top Right) */}
        <polygon
          points="334,140 368,140 382,196 348,196"
          fill="url(#ss-casing)"
          stroke="url(#ss-rim)"
          strokeWidth="2"
        />

        {/* Animated Discharging Material from Top Chute */}
        <g fill="#f59e0b">
          {[0, 0.25, 0.5, 0.75, 1.0].map((delay, idx) => (
            <circle key={`out-${idx}`} cx={356 + (idx % 3) * 6} cy="196" r="3">
              <animate
                attributeName="cy"
                values="192;290"
                dur="1.25s"
                begin={`${delay}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="cx"
                values={`${356 + (idx % 3) * 5};${364 + (idx % 3) * 6}`}
                dur="1.25s"
                begin={`${delay}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                dur="1.25s"
                begin={`${delay}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </g>

        {/* Moving Chain Track */}
        <path
          id="z-bucket-track"
          d={bucketLoopPath}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="6 4"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-40"
            dur="1.2s"
            repeatCount="indefinite"
          />
        </path>

        {/* Sprocket Wheels (4 corners) */}
        {[
          { cx: 74, cy: 368 },
          { cx: 199, cy: 368 },
          { cx: 199, cy: 110 },
          { cx: 344, cy: 110 },
        ].map((sp, i) => (
          <g key={`sp-${i}`} transform={`translate(${sp.cx}, ${sp.cy})`}>
            <circle r="11" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <g>
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#2E7AF9" strokeWidth="2" />
              <line x1="0" y1="-8" x2="0" y2="8" stroke="#2E7AF9" strokeWidth="2" />
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0"
                to="360"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </g>
            <circle r="3" fill="#e2e8f0" />
          </g>
        ))}

        {/* Top Drive Motor Assembly */}
        <g transform="translate(348, 52)">
          <rect x="0" y="0" width="38" height="24" rx="5" fill="url(#motor-grad)" stroke="#60a5fa" strokeWidth="1.5" />
          <line x1="8" y1="5" x2="8" y2="19" stroke="#93c5fd" strokeWidth="1.5" />
          <line x1="14" y1="5" x2="14" y2="19" stroke="#93c5fd" strokeWidth="1.5" />
          <line x1="20" y1="5" x2="20" y2="19" stroke="#93c5fd" strokeWidth="1.5" />
          <circle cx="30" cy="12" r="3" fill="#22c55e">
            <animate attributeName="opacity" values="1;0.35;1" dur="1.4s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* 12 Animated Food-Grade Buckets travelling along Z-Path */}
        {BUCKET_OFFSETS.map((beginOffset, idx) => (
          <g key={`bucket-${idx}`}>
            <path
              d="M -9 -6 L 9 -6 L 7 6 L -7 6 Z"
              fill="url(#bucket-grad)"
              stroke="#e2e8f0"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="-1" r="2.2" fill="#f59e0b" />
            <animateMotion
              dur="7.2s"
              begin={beginOffset}
              repeatCount="indefinite"
              rotate="auto"
              path={bucketLoopPath}
            />
          </g>
        ))}

        {/* Direction Arrows */}
        <g fill="#2E7AF9" opacity="0.85">
          <polygon points="150,235 156,222 162,235" />
          <polygon points="150,185 156,172 162,185" />
          <polygon points="270,66 283,72 270,78" />
        </g>
      </svg>

      {/* Live Engineering Spec Pill */}
      <div className="mt-2 flex justify-center">
        <Link href="/products/z-bucket-elevator">
          <span className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-[#2E7AF9]/30 backdrop-blur-sm text-xs text-[#BFC5CC] transition-colors cursor-pointer">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <strong className="text-white">Z Bucket Elevator</strong>
            <span>· 5–6 TPH · 11.5 ft Lift · SS 304</span>
          </span>
        </Link>
      </div>
    </div>
  );
}

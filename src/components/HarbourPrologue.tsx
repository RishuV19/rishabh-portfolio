import { useEffect, useState } from 'react';
import { ArrowDown, Compass } from 'lucide-react';

export function HarbourPrologue({ onEnterCasebook }: { onEnterCasebook: () => void }) {
  const [waveTick, setWaveTick] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setWaveTick((now - start) * 0.0014);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      id="story"
      aria-label="Sunset Harbour Prologue"
      className="relative w-full min-h-[calc(100vh-4rem)] overflow-clip flex flex-col justify-between bg-[#F6F1E7] text-[#1C1817] border-b border-[#1C1817]/10"
    >
      {/* ===================== HAND-ILLUSTRATED EXTENDED HARBOUR LANDSCAPE ===================== */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {/* 1. Painted Sunset Sky -> Golden Horizon -> Slate-Blue Sea Base */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #D5D9E4 0%, #E7D2C0 24%, #F2D8B8 46%, #8F99A8 56%, #6B7888 68%, #9AA0A6 80%, #EFE6D5 96%, #F6F1E7 100%)',
          }}
        />

        {/* 2. Illustrated Storybook Sunset Clouds, Coastal Cliffs, Gulls & Rolling Sea */}
        <svg
          viewBox="0 0 1440 760"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="harbourCloudSun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF1E4" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#F0CBA3" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#C9A89B" stopOpacity="0.58" />
            </linearGradient>
            <linearGradient id="harbourSeaDeep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C8999" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#606E7E" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#D7C7B2" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="harbourCliffGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B8A99B" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#8B7E78" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="harbourCreamFadeL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.96" />
              <stop offset="32%" stopColor="#F6F1E7" stopOpacity="0.82" />
              <stop offset="56%" stopColor="#F6F1E7" stopOpacity="0.24" />
              <stop offset="76%" stopColor="#F6F1E7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="harbourCreamFadeV" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.78" />
              <stop offset="22%" stopColor="#F6F1E7" stopOpacity="0" />
              <stop offset="76%" stopColor="#F6F1E7" stopOpacity="0" />
              <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0.92" />
            </linearGradient>
          </defs>

          {/* Layered Sunset Cloud Banks Across Full Sky */}
          <path
            d="M-40 165 Q60 112 165 138 Q265 88 380 128 Q490 105 570 148 Q640 175 560 205 L-40 205 Z"
            fill="url(#harbourCloudSun)"
          />
          <path
            d="M420 120 Q530 62 660 95 Q765 55 890 108 Q980 86 1050 132 L1050 198 L420 198 Z"
            fill="url(#harbourCloudSun)"
            opacity="0.85"
          />
          <path
            d="M920 138 Q1030 78 1155 112 Q1265 68 1390 118 Q1445 104 1480 132 L1480 218 L920 218 Z"
            fill="url(#harbourCloudSun)"
            opacity="0.9"
          />
          {/* High wispy cloud ribbons */}
          <path
            d="M680 232 Q810 196 955 224 Q1090 186 1235 228 Q1345 206 1465 232 L1465 268 L680 268 Z"
            fill="#F4DFC4"
            opacity="0.65"
          />
          <path
            d="M120 250 Q260 212 410 245 Q540 220 675 258 L675 292 L120 292 Z"
            fill="#F6E5CF"
            opacity="0.62"
          />

          {/* Distant Seabirds matching the GIF */}
          <g fill="none" stroke="#4D423D" strokeWidth="2.2" strokeLinecap="round" opacity="0.55">
            <path d="M510 158 Q522 146 534 156 Q544 146 558 158" />
            <path d="M625 184 Q634 175 643 183 Q652 175 662 184" />
            <path d="M1238 168 Q1250 155 1262 166 Q1274 154 1288 168" />
            <path d="M1315 208 Q1324 198 1333 206 Q1342 197 1352 208" />
          </g>

          {/* Faint Distant Coastal Cliffs along the Horizon */}
          <path
            d="M0 432 L0 390 Q65 370 135 384 Q205 342 295 368 Q350 385 415 410 L460 432 Z"
            fill="url(#harbourCliffGrad)"
          />
          <path
            d="M1110 432 Q1185 376 1255 360 Q1315 344 1368 378 Q1410 356 1440 368 L1440 432 Z"
            fill="url(#harbourCliffGrad)"
          />

          {/* Horizon Golden Shimmer Band */}
          <rect x="0" y="424" width="1440" height="16" fill="#F2D9B3" opacity="0.45" />

          {/* Continuous Painted Sea & Hand-Inked Swell Lines matching GIF horizon */}
          <path
            d="M0 434 Q180 426 360 436 T720 432 T1080 438 T1440 432 L1440 760 L0 760 Z"
            fill="url(#harbourSeaDeep)"
          />
          <g fill="none" stroke="#FAF2E4" strokeLinecap="round" opacity="0.34">
            <path
              d={`M0 462 Q${220 + Math.sin(waveTick) * 14} 452 460 464 T960 460 T1440 464`}
              strokeWidth="2.5"
            />
            <path
              d={`M60 498 Q${310 + Math.cos(waveTick * 0.9) * 18} 486 580 502 T1120 496 T1440 504`}
              strokeWidth="3"
            />
            <path
              d={`M0 546 Q${260 + Math.sin(waveTick * 0.8) * 16} 532 560 550 T1080 542 T1440 552`}
              strokeWidth="3.5"
            />
            <path
              d={`M120 598 Q${400 + Math.cos(waveTick * 0.7) * 16} 584 720 604 T1260 596 T1440 606`}
              strokeWidth="2.8"
            />
          </g>
          <g fill="none" stroke="#1C1817" strokeLinecap="round" opacity="0.16">
            <path d="M0 480 Q240 468 500 482 T1020 478 T1440 484" strokeWidth="1.8" />
            <path d="M0 526 Q280 512 560 528 T1120 520 T1440 530" strokeWidth="2" />
            <path d="M0 578 Q320 564 640 582 T1240 574 T1440 584" strokeWidth="2.2" />
          </g>

          {/* Warm Wooden Dock Perspective Planks Fading Softly Along Right Lower Edge */}
          <path d="M580 658 L1440 638 L1440 760 L540 760 Z" fill="#A6744C" opacity="0.26" />
          <g stroke="#4E2F1B" strokeOpacity="0.22" strokeWidth="1.8">
            <line x1="600" y1="680" x2="1440" y2="664" />
            <line x1="580" y1="708" x2="1440" y2="696" />
            <line x1="560" y1="738" x2="1440" y2="730" />
          </g>

          {/* Smooth Atmospheric Cream Dissolve on Left (for Headline), Top, & Bottom */}
          <rect x="0" y="0" width="1440" height="760" fill="url(#harbourCreamFadeL)" />
          <rect x="0" y="0" width="1440" height="760" fill="url(#harbourCreamFadeV)" />
        </svg>
      </div>

      {/* Top Subtle Label Bar */}
      <div className="relative z-30 mx-auto w-full max-w-7xl px-5 sm:px-10 pt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border border-[#1C1817]/20 bg-[#FAF6EE]/95 flex items-center justify-center text-[#7A1626] shadow-sm">
            <Compass className="w-4 h-4" />
          </div>
          <div className="rounded-full border border-[#1C1817]/15 bg-[#FAF6EE]/95 px-4 py-1 shadow-sm">
            <div className="font-bebas text-lg tracking-wider leading-none text-[#1C1817]">
              04 / THE JOURNEY · PROLOGUE
            </div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#7A1626]">
              Sunset Harbour · Chandigarh
            </div>
          </div>
        </div>
      </div>

      {/* Main Harbour Stage */}
      <div className="relative z-20 flex-1 flex items-center justify-center w-full max-w-7xl mx-auto px-5 sm:px-10 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 w-full">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block rounded-full border border-[#7A1626]/25 bg-[#FAF6EE]/95 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A1626] shadow-sm">
              Prologue · Sunset Harbour
            </span>
            <h2 className="font-bebas text-5xl sm:text-7xl leading-[0.88] text-[#1C1817]">
              CHANDIGARH TO NATIONAL STAGES.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#1C1817]/85 max-w-lg">
              Step into my field journal below. Inspect the open sepia casebook, tilt it in 3D,
              flip through the spreads, and sweep the brass magnifying glass across each page to
              uncover hidden cyan clues.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onEnterCasebook}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#FAF6EE] shadow-[0_4px_0_#1C1817] hover:translate-y-[2px] hover:shadow-[0_2px_0_#1C1817] transition-all cursor-pointer"
              >
                <span>Open Casebook</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative flex flex-col items-center lg:items-end justify-center lg:pr-2 xl:-mr-6">
            {/* Torn-Parchment Compass Rose Speech Banner Right Above Rishabh */}
            <div className="relative z-20 -mb-8 sm:-mb-10 w-[92%] max-w-[390px] drop-shadow-[0_12px_20px_rgba(28,24,23,0.28)]">
              <svg viewBox="0 0 420 156" className="w-full h-auto block" aria-hidden="true">
                <defs>
                  <linearGradient id="parchmentBannerGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F3DCB5" />
                    <stop offset="52%" stopColor="#E6C592" />
                    <stop offset="100%" stopColor="#D7AE76" />
                  </linearGradient>
                </defs>
                <path
                  d="M26 22 L42 15 L64 20 L88 13 L122 18 L156 12 L195 17 L232 11 L268 17 L305 12 L344 18 L374 14 L394 24 L388 46 L396 68 L389 92 L397 116 L388 135 L356 138 L322 132 L286 140 L248 134 L212 141 L176 135 L138 140 L102 133 L64 139 L30 132 L22 112 L29 88 L20 66 L28 44 Z"
                  fill="url(#parchmentBannerGrad)"
                  stroke="#1C1817"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M36 28 L380 26 M34 128 L376 128"
                  stroke="#7A4F25"
                  strokeOpacity="0.25"
                  strokeWidth="1.5"
                  strokeDasharray="10 6 4 8"
                />
                <path
                  d="M31 54 L23 56 M29 98 L22 99 M391 58 L384 59 M393 102 L385 103"
                  stroke="#1C1817"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 pb-2 text-center">
                <p className="font-serif text-[14.5px] sm:text-[17px] leading-[1.28] font-medium text-[#1C1817]">
                  Hey! I am Rishabh.
                  <br />
                  Want to know my adventure?
                  <br />
                  Come&mdash;let&apos;s go on an adventure!
                </p>
              </div>

              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute -bottom-5 -right-3 w-16 h-16 sm:w-[74px] sm:h-[74px] drop-shadow-[0_6px_10px_rgba(28,24,23,0.4)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="compassBrass" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#F6D98B" />
                    <stop offset="60%" stopColor="#C8943A" />
                    <stop offset="100%" stopColor="#7C5318" />
                  </radialGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="url(#compassBrass)"
                  stroke="#1C1817"
                  strokeWidth="3.5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="33"
                  fill="#2A1F14"
                  fillOpacity="0.18"
                  stroke="#1C1817"
                  strokeWidth="2"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="24"
                  fill="none"
                  stroke="#F6E6BC"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <polygon
                  points="50,50 76,24 56,50"
                  fill="#E8C268"
                  stroke="#1C1817"
                  strokeWidth="1.4"
                />
                <polygon
                  points="50,50 76,76 50,56"
                  fill="#9E6E24"
                  stroke="#1C1817"
                  strokeWidth="1.4"
                />
                <polygon
                  points="50,50 24,76 44,50"
                  fill="#E8C268"
                  stroke="#1C1817"
                  strokeWidth="1.4"
                />
                <polygon
                  points="50,50 24,24 50,44"
                  fill="#9E6E24"
                  stroke="#1C1817"
                  strokeWidth="1.4"
                />
                <polygon
                  points="50,6 59,41 94,50 59,59 50,94 41,59 6,50 41,41"
                  fill="url(#compassBrass)"
                  stroke="#1C1817"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="7"
                  fill="#F6D98B"
                  stroke="#1C1817"
                  strokeWidth="2.2"
                />
                <circle cx="50" cy="50" r="2.6" fill="#1C1817" />
              </svg>
            </div>

            {/* Soft warm sunset glow dissolving into the extended harbour backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 w-[560px] h-[560px] rounded-full opacity-45 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(242,199,138,0.55) 0%, rgba(164,178,196,0.22) 48%, rgba(246,241,231,0) 74%)',
              }}
            />
            {/* Unboxed borderless Sunset Harbor Wave GIF */}
            <div
              className="relative w-full max-w-[500px] aspect-square"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 48% 48% at 50% 50%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.88) 60%, rgba(0,0,0,0.44) 77%, rgba(0,0,0,0.12) 90%, rgba(0,0,0,0) 100%)',
                maskImage:
                  'radial-gradient(ellipse 48% 48% at 50% 50%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.88) 60%, rgba(0,0,0,0.44) 77%, rgba(0,0,0,0.12) 90%, rgba(0,0,0,0) 100%)',
              }}
            >
              <img
                src="/assets/Sunset Harbor Wave Animation.gif"
                alt="Rishabh welcoming you aboard at Sunset Harbour"
                className="w-full h-full object-cover block"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom breathing spacer */}
      <div className="h-4" />
    </section>
  );
}

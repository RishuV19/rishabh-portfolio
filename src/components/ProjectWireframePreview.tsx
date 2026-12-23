import type { ProjectItem } from '../data/portfolioData';

/**
 * Editorial cream-paper UI wireframe illustrations modeled directly after the archival gallery cards:
 * warm cream paper surface, crisp hairline charcoal strokes, diagonal hatch bars, and deep burgundy highlights.
 */
export function ProjectWireframePreview({ visualType }: { visualType: ProjectItem['visualType'] }) {
  switch (visualType) {
    case 'globe':
      // 01 Bharat Intelligence — Multi-LLM Governance & Crisis Telemetry UI (mirrors card 01 layout)
      return (
        <div className="w-full h-full bg-[#FAF6EE] border border-[#1C1817]/[0.18] grid grid-cols-12 text-[#1C1817] font-mono select-none overflow-hidden">
          {/* Left Sidebar */}
          <div className="col-span-3 border-r border-[#1C1817]/[0.12] p-2.5 flex flex-col justify-between">
            <div>
              <div className="text-[9px] font-bold tracking-tight">BharatOS</div>
              <span className="mt-1 inline-block border border-[#1C1817]/40 px-1 py-0.5 text-[7px] uppercase tracking-wider">
                MULTI-LLM
              </span>
              <div className="mt-3 space-y-1.5 text-[7.5px] text-[#635954]">
                <div className="font-semibold text-[#6E1423]">Governance</div>
                <div>Crisis Map</div>
                <div>Schemes</div>
                <div>ARIA Bot</div>
              </div>
            </div>
            <div className="text-[6.5px] text-[#635954]/70">6 DOMAINS</div>
          </div>

          {/* Center Multi-LLM Route Conversation */}
          <div className="col-span-6 border-r border-[#1C1817]/[0.12] p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#1C1817]/10 pb-1.5 text-[7.5px]">
              <span className="font-semibold">ARIA</span>
              <span className="text-[#635954]">Groq · Gemini · NIM</span>
            </div>

            <div className="space-y-2 my-auto py-2">
              <div className="ml-auto max-w-[85%] rounded border border-[#1C1817]/25 bg-[#F6F1E7] px-2 py-1 text-[7.5px]">
                Show monsoon flood risk &amp; relief allocation
              </div>
              <div className="max-w-[88%] rounded bg-[#231C1B] text-[#FAF6EE] px-2 py-1.5 text-[7.5px] leading-snug">
                Verified 6 state corridors. Failover routed via Gemini 2.0 + World Bank feed.
              </div>
            </div>

            <div className="rounded border border-dashed border-[#1C1817]/25 px-2 py-1 text-[7px] text-[#635954]">
              Query national telemetry...
            </div>
          </div>

          {/* Right Live Telemetry Column */}
          <div className="col-span-3 p-2.5 flex flex-col justify-between">
            <div>
              <div className="text-[6.5px] uppercase tracking-wider text-[#635954]">
                FAILOVER NODES
              </div>
              <div className="font-bebas text-2xl leading-none text-[#6E1423] mt-0.5">99.4%</div>
              <svg viewBox="0 0 80 24" className="w-full h-5 mt-1">
                <polyline
                  points="2,18 16,14 28,16 42,9 56,11 76,3"
                  fill="none"
                  stroke="#6E1423"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="space-y-1 text-[6.5px] text-[#635954]">
              <div className="flex justify-between">
                <span>#01 Groq</span>
                <span className="text-[#1C1817]">14ms</span>
              </div>
              <div className="flex justify-between">
                <span>#02 Gemini</span>
                <span className="text-[#1C1817]">Ready</span>
              </div>
              <div className="flex justify-between">
                <span>#03 NIM</span>
                <span className="text-[#1C1817]">Sync</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'salary':
      // 02 CapAble Platform — Placement Intelligence + Phone Predictor (mirrors card 02 layout)
      return (
        <div className="w-full h-full bg-[#FAF6EE] border border-[#1C1817]/[0.18] p-3 text-[#1C1817] flex flex-col justify-between select-none overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#1C1817]/[0.12] pb-1.5 font-mono text-[7.5px]">
            <span className="font-semibold">CapAble AI</span>
            <div className="flex gap-2.5 text-[#635954]">
              <span>Portals</span>
              <span>ArcLight ML</span>
              <span>Assess</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-2.5 items-center my-auto pt-1">
            <div className="col-span-6 space-y-1.5">
              <span className="inline-block border border-[#1C1817]/30 px-1.5 py-0.5 font-mono text-[6.5px] uppercase tracking-wider">
                ML + PROCTORED
              </span>
              <div className="font-bebas text-lg leading-[0.95] text-[#1C1817]">
                SKILLS, VERIFIED FAIRLY.
              </div>
              <p className="text-[7.5px] leading-tight text-[#635954]">
                Trained on 12,000+ hiring records with live code telemetry.
              </p>
              <span className="inline-block rounded-sm bg-[#231C1B] px-2.5 py-1 font-mono text-[7px] text-[#FAF6EE]">
                Predict Tier
              </span>
            </div>

            <div className="col-span-6 flex justify-center">
              <div className="w-full max-w-[126px] rounded-xl border border-[#1C1817]/65 bg-[#FFFDF8] p-2 shadow-sm -rotate-2">
                <div className="rounded border border-[#1C1817]/[0.12] bg-[#FAF6EE] p-1.5 text-[7px] leading-tight text-[#1C1817]">
                  ArcLight Score: Top 4% Systems Fit · Salary Band Verified
                </div>
                <div className="mt-1.5 rounded-sm bg-[#6E1423] py-1 text-center font-mono text-[7px] text-[#FAF6EE]">
                  Match 94.2%
                </div>
                <div className="mt-1.5 mx-auto w-16 border border-dashed border-[#1C1817]/30 text-center font-mono text-[6px] text-[#635954]">
                  Proctor Active
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'drift':
      // 03 CogniFlow AI — RuleGPT + Hatched PSI Drift Bar Chart (mirrors card 03 layout)
      return (
        <div className="w-full h-full bg-[#FAF6EE] border border-[#1C1817]/[0.18] p-3 text-[#1C1817] flex flex-col justify-between select-none overflow-hidden">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[8px] font-semibold">CogniFlow</span>
                <span className="font-bebas text-lg text-[#6E1423] leading-none">PSI 0.042</span>
              </div>
              <div className="font-mono text-[6.5px] uppercase tracking-wider text-[#635954]">
                RULE DRIFT THIS CYCLE
              </div>
            </div>
            <span className="font-mono text-[7px] text-[#635954]">70B JSON-AST</span>
          </div>

          {/* Hatched vertical bar chart with burgundy hero bar */}
          <svg viewBox="0 0 280 76" className="w-full h-16 my-1">
            <defs>
              <pattern
                id="hatchBarsCogni"
                width="4"
                height="4"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <line x1="0" y1="0" x2="0" y2="4" stroke="#1C1817" strokeWidth="1.4" />
              </pattern>
            </defs>
            {[28, 42, 34, 48, 38, 54, 44, 58, 40, 52, 46, 62].map((h, i, arr) => {
              const isLast = i === arr.length - 1;
              return (
                <rect
                  key={i}
                  x={6 + i * 22.5}
                  y={70 - h}
                  width="14"
                  height={h}
                  fill={isLast ? '#6E1423' : 'url(#hatchBarsCogni)'}
                  stroke="#1C1817"
                  strokeWidth="0.9"
                />
              );
            })}
            <line x1="4" y1="70" x2="276" y2="70" stroke="#1C1817" strokeWidth="1" />
          </svg>

          <div className="space-y-1 border-t border-[#1C1817]/[0.12] pt-1.5 font-mono text-[7px] text-[#635954]">
            <div className="flex justify-between">
              <span className="text-[#1C1817]">RuleGPT Compiler</span>
              <span>KS 0.08 · PASS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#1C1817]">Monte Carlo Risk</span>
              <span className="text-[#6E1423]">Audit 100%</span>
            </div>
          </div>
        </div>
      );

    case 'orbital':
      // 04 Aether Orbital — Trajectory & Conjunction Telemetry Wireframe
      return (
        <div className="w-full h-full bg-[#FAF6EE] border border-[#1C1817]/[0.18] p-3 text-[#1C1817] flex flex-col justify-between select-none overflow-hidden">
          <div className="flex items-center justify-between font-mono text-[7.5px]">
            <span className="font-semibold">Aether LEO</span>
            <span className="border border-[#6E1423]/40 px-1.5 py-0.5 text-[6.5px] text-[#6E1423]">
              Δv COMPUTED
            </span>
          </div>

          <svg viewBox="0 0 260 110" className="w-full h-24 my-auto">
            <ellipse
              cx="130"
              cy="55"
              rx="105"
              ry="34"
              fill="none"
              stroke="#1C1817"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <ellipse
              cx="130"
              cy="55"
              rx="82"
              ry="42"
              transform="rotate(-16 130 55)"
              fill="none"
              stroke="#6E1423"
              strokeWidth="1.4"
            />
            <circle cx="130" cy="55" r="22" fill="#EDE4D3" stroke="#1C1817" strokeWidth="1.2" />
            <circle cx="130" cy="55" r="22" fill="none" stroke="#1C1817" strokeDasharray="2 3" />
            <circle cx="204" cy="36" r="4" fill="#6E1423" />
            <circle cx="62" cy="74" r="3.5" fill="#1C1817" />
          </svg>

          <div className="flex justify-between border-t border-[#1C1817]/[0.12] pt-1.5 font-mono text-[7px] text-[#635954]">
            <span>MISS DIST: 14.2 km</span>
            <span className="text-[#6E1423] font-semibold">BURN +0.84 m/s</span>
          </div>
        </div>
      );

    case 'twin':
      // 05 ArcLight Urban OS — Civic Grid & AQI Wireframe
      return (
        <div className="w-full h-full bg-[#FAF6EE] border border-[#1C1817]/[0.18] p-3 text-[#1C1817] flex flex-col justify-between select-none overflow-hidden">
          <div className="flex items-center justify-between font-mono text-[7.5px]">
            <span className="font-semibold">ArcLight Urban OS</span>
            <span className="text-[#6E1423]">WASTE · GRID · AQI</span>
          </div>

          <svg viewBox="0 0 260 104" className="w-full h-24 my-auto">
            {/* Isometric grid wireframe blocks */}
            <g stroke="#1C1817" strokeWidth="1" fill="#F6F1E7">
              <polygon points="45,58 75,42 105,58 75,74" />
              <polygon points="45,58 75,74 75,92 45,76" fill="#EDE4D3" />
              <polygon points="105,58 75,74 75,92 105,76" />

              <polygon points="108,34 142,16 176,34 142,52" />
              <polygon points="108,34 142,52 142,84 108,66" fill="#6E1423" fillOpacity="0.16" />
              <polygon points="176,34 142,52 142,84 176,66" />

              <polygon points="165,58 195,42 225,58 195,74" />
              <polygon points="165,58 195,74 195,90 165,74" fill="#EDE4D3" />
            </g>
            {/* Route artery in deep burgundy */}
            <path
              d="M 22 80 Q 110 92, 142 58 T 242 46"
              fill="none"
              stroke="#6E1423"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <div className="flex justify-between border-t border-[#1C1817]/[0.12] pt-1.5 font-mono text-[7px] text-[#635954]">
            <span>SECTOR AQI: 41</span>
            <span className="text-[#1C1817]">GRID LOAD 68%</span>
          </div>
        </div>
      );

    case 'triage':
    default:
      // 06 MailIQ Triage — Gemini Email Extraction & Twilio Voice Escalation Wireframe
      return (
        <div className="w-full h-full bg-[#FAF6EE] border border-[#1C1817]/[0.18] p-3 text-[#1C1817] flex flex-col justify-between select-none overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#1C1817]/[0.12] pb-1.5 font-mono text-[7.5px]">
            <span className="font-semibold">MailIQ Triage</span>
            <span className="rounded bg-[#6E1423] px-1.5 py-0.5 text-[6.5px] text-[#FAF6EE]">
              TWILIO CALL
            </span>
          </div>

          <div className="space-y-1.5 my-auto py-1 font-mono text-[7px]">
            <div className="flex items-center justify-between border border-[#1C1817]/15 bg-[#F6F1E7] px-2 py-1.5">
              <span>[URGENT] Patent Office Filing</span>
              <span className="text-[#6E1423] font-semibold">Today 18:00</span>
            </div>
            <div className="flex items-center justify-between border border-[#1C1817]/[0.12] px-2 py-1.5 text-[#635954]">
              <span>IIT Ropar Demo Schedule</span>
              <span>Extracted</span>
            </div>
            <div className="flex items-center justify-between border border-[#6E1423]/40 bg-[#6E1423]/[0.08] px-2 py-1.5">
              <span className="text-[#6E1423] font-semibold">Voice Alert Triggered (+91)</span>
              <span>00:14</span>
            </div>
          </div>

          <div className="font-mono text-[6.5px] text-[#635954] flex justify-between">
            <span>GEMINI 2.5 FLASH ENGINE</span>
            <span>POSTGRES RATE-GUARD</span>
          </div>
        </div>
      );
  }
}

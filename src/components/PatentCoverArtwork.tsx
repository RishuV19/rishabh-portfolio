import type { DossierShelfItem } from '../data/portfolioData';

/**
 * Editorial patent schematic & archival plate SVGs rendered on warm cream paper (#FAF6EE)
 * with charcoal ink drafting lines (#1C1817) and deep burgundy callouts (#6E1423).
 */
export function PatentCoverArtwork({
  style,
  variant = 'cover',
}: {
  style: DossierShelfItem['illustrationStyle'];
  variant?: 'cover' | 'sheet';
}) {
  const strokeColor = '#1C1817';
  const accent = '#6E1423';
  const warmFill = '#EDE4D3';

  return (
    <div
      className={`w-full h-full bg-[#FAF6EE] flex items-center justify-center overflow-hidden select-none ${
        variant === 'sheet' ? 'p-8 sm:p-12' : 'p-2.5'
      }`}
    >
      <svg
        viewBox="0 0 260 320"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle patent drafting border & corner registration marks */}
        <rect
          x="10"
          y="10"
          width="240"
          height="300"
          stroke={strokeColor}
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <line x1="130" y1="22" x2="130" y2="298" stroke={strokeColor} strokeOpacity="0.1" strokeDasharray="4 6" />
        <line x1="22" y1="160" x2="238" y2="160" stroke={strokeColor} strokeOpacity="0.1" strokeDasharray="4 6" />

        {style === 'neuro' && (
          <g>
            {/* NeuroSync: Ergonomic Sleep Mask + EEG Waveforms + SpO2 Sensor */}
            <path
              d="M46 132 C60 104, 200 104, 214 132 C222 156, 206 184, 174 184 C154 184, 146 168, 130 168 C114 168, 106 184, 86 184 C54 184, 38 156, 46 132 Z"
              fill={warmFill}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            <circle cx="88" cy="144" r="14" stroke={accent} strokeWidth="1.8" strokeDasharray="3 3" />
            <circle cx="172" cy="144" r="14" stroke={accent} strokeWidth="1.8" strokeDasharray="3 3" />
            <circle cx="88" cy="144" r="4" fill={accent} />
            <circle cx="172" cy="144" r="4" fill={accent} />
            {/* EEG / Circadian telemetry trace */}
            <path
              d="M36 226 L66 226 L78 202 L92 248 L108 194 L124 236 L138 226 L168 226 L180 212 L192 238 L204 226 L224 226"
              stroke={accent}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="130" cy="76" r="16" stroke={strokeColor} strokeWidth="1.4" />
            <path d="M130 56 V66 M130 86 V96 M110 76 H120 M140 76 H150" stroke={accent} strokeWidth="1.6" />
          </g>
        )}

        {style === 'solar' && (
          <g>
            {/* Photonic Sleep Mask: Adaptive Sunrise Optics & Arc Array */}
            <circle cx="130" cy="136" r="56" fill={warmFill} stroke={strokeColor} strokeWidth="1.8" />
            <circle cx="130" cy="136" r="38" stroke={accent} strokeWidth="2" strokeDasharray="5 4" />
            <circle cx="130" cy="136" r="16" fill={accent} fillOpacity="0.88" />
            {/* Optical rays */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="130"
                y1="62"
                x2="130"
                y2="46"
                stroke={deg % 60 === 0 ? accent : strokeColor}
                strokeWidth={deg % 60 === 0 ? '2' : '1.2'}
                transform={`rotate(${deg} 130 136)`}
              />
            ))}
            <path d="M44 234 Q130 198 216 234" stroke={strokeColor} strokeWidth="1.8" />
            <path d="M62 252 Q130 226 198 252" stroke={accent} strokeWidth="1.6" strokeDasharray="4 4" />
          </g>
        )}

        {style === 'hydro' && (
          <g>
            {/* AquaCool Skin: Multi-Layer Microfluidic Envelope & Condensation Channels */}
            <path
              d="M130 62 C156 104, 182 132, 182 162 C182 191, 159 214, 130 214 C101 214, 78 191, 78 162 C78 132, 104 104, 130 62 Z"
              fill={warmFill}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            <path d="M102 156 Q130 136 158 156" stroke={accent} strokeWidth="2" />
            <path d="M96 176 Q130 156 164 176" stroke={accent} strokeWidth="1.6" strokeDasharray="3 3" />
            {/* Layered facade cross-section */}
            <rect x="46" y="232" width="168" height="14" stroke={strokeColor} strokeWidth="1.5" fill="#FAF6EE" />
            <rect x="46" y="250" width="168" height="12" stroke={accent} strokeWidth="1.5" fill={accent} fillOpacity="0.14" />
            <rect x="46" y="266" width="168" height="14" stroke={strokeColor} strokeWidth="1.5" fill={warmFill} />
          </g>
        )}

        {style === 'window' && (
          <g>
            {/* ENERGIVIEW: Electrochromic Smart Window + Solar Grid + Rain/Sun Sensors */}
            <rect x="52" y="64" width="156" height="184" fill={warmFill} stroke={strokeColor} strokeWidth="2.4" />
            <rect x="64" y="76" width="132" height="160" fill="#FAF6EE" stroke={strokeColor} strokeWidth="1.4" />
            {/* Electrochromic cell grid */}
            <line x1="130" y1="76" x2="130" y2="236" stroke={strokeColor} strokeWidth="1.4" />
            <line x1="64" y1="156" x2="196" y2="156" stroke={strokeColor} strokeWidth="1.4" />
            <rect x="64" y="76" width="66" height="80" fill={accent} fillOpacity="0.18" />
            <rect x="130" y="156" width="66" height="80" fill={accent} fillOpacity="0.3" />
            {/* Sunburst sensor rays */}
            <circle cx="97" cy="116" r="14" stroke={accent} strokeWidth="2" />
            <path d="M148 100 L180 132 M148 122 L170 144" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M52 268 H208" stroke={accent} strokeWidth="2" strokeDasharray="4 4" />
          </g>
        )}

        {style === 'jack' && (
          <g>
            {/* SafeLift AI Jack: Diamond Scissor Frame + 4-Chamber Air Cushion Base */}
            <polygon
              points="130,72 192,138 130,204 68,138"
              fill={warmFill}
              stroke={strokeColor}
              strokeWidth="2.4"
            />
            <line x1="68" y1="138" x2="192" y2="138" stroke={accent} strokeWidth="2.4" />
            <circle cx="130" cy="72" r="7" fill={accent} />
            <circle cx="130" cy="204" r="7" fill={strokeColor} />
            <circle cx="68" cy="138" r="6" fill="#FAF6EE" stroke={strokeColor} strokeWidth="2" />
            <circle cx="192" cy="138" r="6" fill="#FAF6EE" stroke={strokeColor} strokeWidth="2" />
            {/* Stabilizer arms & 4-chamber pneumatic cushion */}
            <path d="M68 214 L40 242 M192 214 L220 242" stroke={accent} strokeWidth="2" />
            <rect x="52" y="242" width="38" height="22" rx="6" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.6" />
            <rect x="92" y="242" width="38" height="22" rx="6" fill={warmFill} stroke={strokeColor} strokeWidth="1.6" />
            <rect x="132" y="242" width="38" height="22" rx="6" fill={warmFill} stroke={strokeColor} strokeWidth="1.6" />
            <rect x="172" y="242" width="38" height="22" rx="6" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.6" />
          </g>
        )}

        {style === 'vault' && (
          <g>
            {/* DevoidX: Hardware-Enforced Dual-Mode Device Architecture */}
            <rect x="76" y="54" width="108" height="202" rx="14" fill={warmFill} stroke={strokeColor} strokeWidth="2.4" />
            <rect x="86" y="72" width="88" height="162" rx="6" fill="#FAF6EE" stroke={strokeColor} strokeWidth="1.4" />
            {/* Hardware partition toggle line */}
            <line x1="86" y1="154" x2="174" y2="154" stroke={accent} strokeWidth="2" strokeDasharray="4 3" />
            {/* Monk Shield vs Smart Core */}
            <path
              d="M130 92 L152 102 V120 C152 134 130 144 130 144 C130 144 108 134 108 120 V102 L130 92 Z"
              fill={accent}
              fillOpacity="0.88"
            />
            <circle cx="130" cy="192" r="18" stroke={strokeColor} strokeWidth="1.6" />
            <circle cx="130" cy="192" r="6" fill={strokeColor} />
            <rect x="116" y="241" width="28" height="5" rx="2.5" fill={strokeColor} />
          </g>
        )}

        {style === 'fire' && (
          <g>
            {/* ThermaVent: Zero-Power Bi-Metal Thermal Fire Escape Frame */}
            <rect x="54" y="62" width="152" height="184" stroke={strokeColor} strokeWidth="2.4" fill={warmFill} />
            {/* Pivoting hinged escape panel */}
            <polygon
              points="54,62 178,94 178,246 54,246"
              fill="#FAF6EE"
              stroke={accent}
              strokeWidth="2.2"
            />
            {/* Spiral bi-metal thermal coil */}
            <path
              d="M142 154 C142 142, 158 142, 158 154 C158 168, 134 168, 134 154 C134 134, 166 134, 166 154"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Thermal swing arc */}
            <path d="M178 94 Q208 74 206 62" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="3 3" />
            <path d="M104 266 H198" stroke={accent} strokeWidth="2" />
          </g>
        )}

        {style === 'mri' && (
          <g>
            {/* IIT Ropar 3D MRI Alzheimer's Classifier */}
            <rect x="48" y="66" width="164" height="180" rx="8" fill={warmFill} stroke={strokeColor} strokeWidth="2" />
            <circle cx="130" cy="148" r="56" fill="#FAF6EE" stroke={strokeColor} strokeWidth="1.8" />
            <path
              d="M130 98 C100 98 86 122 86 148 C86 174 104 196 130 196 C156 196 174 174 174 148 C174 122 160 98 130 98 Z"
              stroke={accent}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <line x1="130" y1="98" x2="130" y2="196" stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="114" cy="142" r="9" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.6" />
            <circle cx="146" cy="156" r="11" fill={accent} fillOpacity="0.45" stroke={accent} strokeWidth="1.6" />
            <path d="M56 266 H204" stroke={strokeColor} strokeWidth="1.4" strokeDasharray="3 4" />
          </g>
        )}

        {style === 'trophy' && (
          <g>
            {/* National Hackathon Podium Laurels & Geometric Cup */}
            <path
              d="M84 82 H176 V136 C176 168, 156 190, 130 190 C104 190, 84 168, 84 136 Z"
              fill={warmFill}
              stroke={strokeColor}
              strokeWidth="2.4"
            />
            <path d="M84 96 H60 C60 128, 72 142, 84 142" stroke={accent} strokeWidth="2.2" />
            <path d="M176 96 H200 C200 128, 188 142, 176 142" stroke={accent} strokeWidth="2.2" />
            <rect x="122" y="190" width="16" height="34" fill={accent} />
            <rect x="92" y="224" width="76" height="18" fill={strokeColor} />
            <polygon
              points="130,104 136,120 153,120 139,130 144,146 130,136 116,146 121,130 107,120 124,120"
              fill={accent}
            />
          </g>
        )}

        {style === 'ai' && (
          <g>
            {/* RuleGPT / STACK SPRINT Autonomous Decision Lattice */}
            <circle cx="130" cy="146" r="58" fill={warmFill} stroke={strokeColor} strokeWidth="1.8" />
            <line x1="78" y1="146" x2="182" y2="146" stroke={strokeColor} strokeWidth="1.4" />
            <line x1="130" y1="94" x2="130" y2="198" stroke={strokeColor} strokeWidth="1.4" />
            <line x1="92" y1="108" x2="168" y2="184" stroke={accent} strokeWidth="1.8" />
            <line x1="168" y1="108" x2="92" y2="184" stroke={accent} strokeWidth="1.8" />
            <circle cx="130" cy="146" r="20" fill="#FAF6EE" stroke={accent} strokeWidth="2.4" />
            <circle cx="130" cy="146" r="7" fill={accent} />
            <circle cx="92" cy="108" r="6" fill={strokeColor} />
            <circle cx="168" cy="108" r="6" fill={accent} />
            <circle cx="92" cy="184" r="6" fill={accent} />
            <circle cx="168" cy="184" r="6" fill={strokeColor} />
            <rect x="64" y="232" width="132" height="16" stroke={strokeColor} strokeWidth="1.4" fill="#FAF6EE" />
            <rect x="68" y="236" width="84" height="8" fill={accent} />
          </g>
        )}
      </svg>
    </div>
  );
}

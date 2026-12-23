import type { CSSProperties } from 'react';

export type CharacterSpriteId =
  | 'c01_wave'
  | 'c02_steer'
  | 'c03_point'
  | 'c_telescope'
  | 'c04_fist'
  | 'c06_grip'
  | 'c13_victory'
  | 'c14_bow'
  | 'c15_climb'
  | 'c16_walk_0'
  | 'c16_walk_1'
  | 'c16_walk_2'
  | 'c16_walk_3';

const PNG_MAP: Record<CharacterSpriteId, string> = {
  c01_wave: '/assets/voyage/c01_wave.png',
  c02_steer: '/assets/voyage/c02_steer.png',
  c03_point: '/assets/voyage/c03_point.png',
  c_telescope: '/assets/voyage/c_telescope.png',
  c04_fist: '/assets/voyage/c04_fist.png',
  c06_grip: '/assets/voyage/c06_grip.png',
  c13_victory: '/assets/voyage/c13_victory.png',
  c14_bow: '/assets/voyage/c14_bow.png',
  c15_climb: '/assets/voyage/c15_climb.png',
  c16_walk_0: '/assets/voyage/c16_walk_a.png',
  c16_walk_1: '/assets/voyage/c16_walk_b.png',
  c16_walk_2: '/assets/voyage/c16_walk_a.png',
  c16_walk_3: '/assets/voyage/c16_walk_b.png',
};

/**
 * Renders 100% authentic studio-painted transparent PNG character sprites (`public/assets/voyage/`).
 */
export function CharacterSprite({
  id,
  className = '',
  style,
}: {
  id: CharacterSpriteId;
  className?: string;
  style?: CSSProperties;
}) {
  const png = PNG_MAP[id];
  const mirror = id === 'c16_walk_2' || id === 'c16_walk_3';
  return (
    <img
      data-sprite-id={id}
      src={png}
      alt={id}
      className={`object-contain select-none ${mirror ? 'scale-x-[0.98]' : ''} ${className}`}
      style={style}
    />
  );
}

/**
 * High-detail painted empty-deck explorer galleon (`ship_empty.png`) enhanced with:
 * - Mounted dynamic hero Rishabh (`deckCharacterId`) standing cleanly behind the forecastle balustrade
 * - Optional deck comic speech bubble (`deckSpeech`), counter-flipped when heading West (`!facingRight`)
 * - Animated dropping iron anchor & water splash ripple (`anchorDepth`)
 * - 5 rising burgundy & gold victory pennants along mainmast & foremast (`flagsCount`)
 * - Silver medal hung proudly on mainmast (`silverMedalOnMast`)
 * - Rope ladder drop for Finale disembark (`ladderVisible`)
 */
export function VoyageGalleonDeck({
  sailMode,
  anchorDepth,
  flagsCount,
  silverMedalOnMast,
  ladderVisible,
  deckCharacterId = 'c02_steer',
  deckSpeech = null,
  facingRight = true,
}: {
  sailMode: 'flapping' | 'settled' | 'full';
  anchorDepth: number;
  flagsCount: number;
  silverMedalOnMast: boolean;
  ladderVisible: boolean;
  deckCharacterId?: CharacterSpriteId | null;
  deckSpeech?: string | null;
  facingRight?: boolean;
}) {
  const ropeLen = 8 + anchorDepth * 44;
  const sailScaleX = sailMode === 'full' ? 1.03 : sailMode === 'flapping' ? 0.99 : 1;

  return (
    <div
      data-sprite-id="ship_right"
      className="relative w-full h-full select-none transition-transform duration-500"
      style={{ transform: `scaleX(${sailScaleX})` }}
    >
      <img
        src="/assets/voyage/ship_empty.png"
        alt="Explorer Galleon"
        className="w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(28,24,23,0.18)]"
      />

      {/* Dynamic Hero Sprite Standing Onboard at the Forecastle Railing */}
      {deckCharacterId && (
        <div
          className="pointer-events-none absolute left-[58.5%] bottom-[21.5%] h-[42%] aspect-square z-[4]"
          style={{
            clipPath: 'inset(0 0 38% 0)',
          }}
        >
          <CharacterSprite
            id={deckCharacterId}
            className="h-full w-full drop-shadow-[0_4px_8px_rgba(28,24,23,0.2)]"
          />
        </div>
      )}

      {/* Optional Onboard Comic Speech Bubble Floating Right Above the Ship's Deck Captain */}
      {deckCharacterId && deckSpeech && (
        <div
          className="pointer-events-none absolute left-[52%] bottom-[66%] -translate-x-1/2 z-[8] w-max max-w-[175px]"
          style={{
            transform: `translateX(-50%) rotateY(${facingRight ? '0deg' : '180deg'})`,
          }}
        >
          <div className="relative rounded-2xl border-[1.8px] border-[#1C1817] bg-[#FAF6EE] px-2.5 py-1.5 shadow-[0_6px_16px_rgba(28,24,23,0.16)]">
            <p className="font-serif italic text-[11px] sm:text-[12px] leading-tight text-center text-[#7A1626]">
              &ldquo;{deckSpeech}&rdquo;
            </p>
            <span
              aria-hidden="true"
              className={`absolute -bottom-1.5 h-3 w-3 rotate-45 border-r-[1.8px] border-b-[1.8px] border-[#1C1817] bg-[#FAF6EE] ${
                facingRight ? 'left-10' : 'right-10'
              }`}
            />
          </div>
        </div>
      )}

      {/* Interactive Anchor Rope, Silver Medal, 5 Rising Victory Pennants & Rope Ladder */}
      <svg
        viewBox="0 0 560 400"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        fill="none"
      >
        {/* Anchor dropping from bow into water + splash */}
        {anchorDepth > 0.04 && (
          <g transform="translate(420, 268)">
            <line x1="0" y1="0" x2="0" y2={ropeLen} stroke="#1C1817" strokeWidth="2.4" />
            <g transform={`translate(0, ${ropeLen})`}>
              <circle cx="0" cy="-3" r="3.5" stroke="#1C1817" strokeWidth="2" fill="#E6DFCE" />
              <line x1="0" y1="0" x2="0" y2="16" stroke="#1C1817" strokeWidth="2.6" />
              <path d="M-9 11 Q0 21 9 11" stroke="#1C1817" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            </g>
            {anchorDepth > 0.55 && (
              <ellipse
                cx="0"
                cy={ropeLen + 11}
                rx={14 + (anchorDepth - 0.55) * 26}
                ry="4"
                stroke="#1C1817"
                strokeOpacity={(1 - (anchorDepth - 0.55)) * 0.7}
                strokeWidth="1.8"
                fill="none"
              />
            )}
          </g>
        )}

        {/* Festive 5-Pennant Achievement String along Mainmast & Foremast Rigging (Stop 6) */}
        {[
          { x: 205, y: 88, c: '#7A1626' },
          { x: 238, y: 98, c: '#F3B562' },
          { x: 270, y: 108, c: '#7A1626' },
          { x: 302, y: 118, c: '#F3B562' },
          { x: 334, y: 128, c: '#7A1626' },
        ].map((f, fIdx) => {
          const shown = fIdx < flagsCount;
          return (
            <g key={fIdx} style={{ opacity: shown ? 1 : 0, transition: 'opacity 0.35s ease' }}>
              <path
                d={`M${f.x} ${f.y} L${f.x + 24} ${f.y + 7} L${f.x + 5} ${f.y + 22} Z`}
                fill={f.c}
                stroke="#1C1817"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* Silver Medal Hung on Mainmast (Stop 5 -> 6) */}
        {silverMedalOnMast && (
          <g transform="translate(232, 165)">
            <path d="M-7 0 L0 16 L7 0" stroke="#7A1626" strokeWidth="3" fill="none" />
            <circle cx="0" cy="20" r="9.5" fill="#D7E2EA" stroke="#1C1817" strokeWidth="2.1" />
            <circle cx="0" cy="20" r="4.5" fill="#FAF6EE" stroke="#7A1626" strokeWidth="1.3" />
          </g>
        )}

        {/* Rope Ladder over hull rail when disembarking in Finale */}
        {ladderVisible && (
          <g transform="translate(310, 224)">
            <line x1="0" y1="0" x2="5" y2="86" stroke="#6D4124" strokeWidth="2.8" />
            <line x1="20" y1="0" x2="25" y2="86" stroke="#6D4124" strokeWidth="2.8" />
            {[15, 32, 49, 66, 81].map((ry, ri) => (
              <line
                key={ri}
                x1={ri}
                y1={ry}
                x2={20 + ri}
                y2={ry}
                stroke="#1C1817"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import { EXPERIENCE } from '../data/portfolioData';

export function ExperienceColorStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const navigate = (dir: 'next' | 'prev') => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActiveIndex((prev) =>
      dir === 'next' ? (prev + 1) % EXPERIENCE.length : (prev + EXPERIENCE.length - 1) % EXPERIENCE.length
    );
    setTimeout(() => setIsAnimating(false), 650);
  };

  const active = EXPERIENCE[activeIndex];

  return (
    <div
      className="relative w-full rounded-[36px] sm:rounded-[48px] overflow-hidden border border-white/15 py-12 sm:py-16 px-6 sm:px-12 transition-colors duration-[650ms]"
      style={{
        backgroundColor: active.panelColor,
        transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Subtle SVG noise grain (TOONHUB style) */}
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-45" />

      {/* Giant ghost background text */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none select-none overflow-hidden"
      >
        <span
          className="font-oswald font-bold uppercase text-white/[0.06] whitespace-nowrap leading-none tracking-tight"
          style={{ fontSize: 'clamp(70px, 16vw, 210px)' }}
        >
          EXPERIENCE
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Role summary + circular nav buttons */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: active.color }}>
            <Sparkles className="w-3 h-3" />
            <span>{active.badge}</span>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/65">
              {active.period}
            </p>
            <h3 className="font-kanit font-black uppercase text-3xl sm:text-4xl text-white mt-1 leading-tight">
              {active.role}
            </h3>
            <p className="font-serif italic text-xl text-white/85 mt-0.5">{active.org}</p>
          </div>

          <p className="font-sans text-sm text-white/80 leading-relaxed">{active.summary}</p>

          <ul className="space-y-2 border-t border-white/15 pt-4">
            {active.bullets.map((b) => (
              <li key={b} className="font-sans text-xs sm:text-sm text-white/75 flex gap-2.5">
                <span style={{ color: active.color }}>▸</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {/* TOONHUB circular controls */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              aria-label="Previous experience"
              onClick={() => navigate('prev')}
              data-cursor="58"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-white/80 flex items-center justify-center text-white transition-all duration-150 hover:scale-[1.08] hover:bg-white/15"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next experience"
              onClick={() => navigate('next')}
              data-cursor="58"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-white/80 flex items-center justify-center text-white transition-all duration-150 hover:scale-[1.08] hover:bg-white/15"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <span className="ml-2 font-mono text-xs text-white/60">
              0{activeIndex + 1} / 0{EXPERIENCE.length}
            </span>
          </div>
        </div>

        {/* Right: 3D depth-layered crossfading cards (TOONHUB center/left/right role transforms) */}
        <div className="lg:col-span-7 relative h-[320px] sm:h-[360px] flex items-center justify-center">
          {EXPERIENCE.map((item, idx) => {
            const rel = (idx - activeIndex + EXPERIENCE.length) % EXPERIENCE.length;
            // 0 = center, 1 = right, 2 = left
            const isCenter = rel === 0;
            const isRight = rel === 1;
            const transform = isCenter
              ? 'translateX(0%) scale(1)'
              : isRight
              ? 'translateX(36%) scale(0.78)'
              : 'translateX(-36%) scale(0.78)';

            return (
              <div
                key={item.id}
                onClick={() => !isCenter && setActiveIndex(idx)}
                data-cursor={isCenter ? undefined : '60'}
                className={`absolute w-[250px] sm:w-[310px] rounded-[28px] border p-6 backdrop-blur-md select-none ${
                  isCenter ? 'cursor-default' : 'cursor-pointer'
                }`}
                style={{
                  transform,
                  zIndex: isCenter ? 20 : 10,
                  opacity: isCenter ? 1 : 0.65,
                  filter: isCenter ? 'blur(0px)' : 'blur(1.5px)',
                  backgroundColor: isCenter ? 'rgba(12, 12, 12, 0.88)' : 'rgba(12, 12, 12, 0.55)',
                  borderColor: isCenter ? item.color : 'rgba(255,255,255,0.2)',
                  transition:
                    'transform 650ms cubic-bezier(0.4, 0, 0.2, 1), filter 650ms cubic-bezier(0.4, 0, 0.2, 1), opacity 650ms cubic-bezier(0.4, 0, 0.2, 1), border-color 650ms ease',
                  willChange: 'transform, filter, opacity',
                }}
              >
                <div className="flex items-center justify-between mb-5">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: `${item.color}22`, color: item.color }}
                  >
                    {item.id === 'cu' ? (
                      <GraduationCap className="w-5 h-5" />
                    ) : (
                      <Briefcase className="w-5 h-5" />
                    )}
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
                    {item.period}
                  </span>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: item.color }}>
                  {item.org}
                </p>
                <h4 className="font-kanit font-bold text-xl sm:text-2xl text-white mt-1">
                  {item.role}
                </h4>
                <p className="font-sans text-xs text-white/70 mt-3 line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

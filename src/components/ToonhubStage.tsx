import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DOSSIER_SHELF, PROJECTS } from '../data/portfolioData';
import type { InspectTarget } from './DossierAndCommandModals';

interface StageItem {
  id: string;
  title: string;
  tagline: string;
  desc: string;
  img: string;
  bg: string;
  panel: string;
  target: InspectTarget;
}

const STAGE_ITEMS: StageItem[] = [
  {
    id: 'bharat',
    title: 'BHARAT INTELLIGENCE',
    tagline: 'NATIONAL CIVIC AI OS',
    desc: 'Multi-LLM pipeline (Groq, NVIDIA, Gemini) uniting World Bank feeds, Three.js crisis globes, and ARIA citizen governance.',
    img: '/assets/render-bharat.jpg',
    bg: '#F4845F',
    panel: '#F79B7F',
    target: { type: 'project', item: PROJECTS[0] },
  },
  {
    id: 'aether',
    title: 'AETHER ORBITAL',
    tagline: 'COLLISION AVOIDANCE 3D',
    desc: 'Real-time satellite conjunction assessment and fuel-optimal delta-v maneuver planner across LEO & MEO constellations.',
    img: '/assets/render-aether.jpg',
    bg: '#6BBF7A',
    panel: '#85CC92',
    target: { type: 'project', item: PROJECTS[3] },
  },
  {
    id: 'cogniflow',
    title: 'COGNIFLOW AI',
    tagline: 'RULEGPT GOVERNANCE',
    desc: '2nd National Vibe Coding winner converting natural-language policies into JSON Logic with PSI/KS drift and Monte Carlo audits.',
    img: '/assets/render-cogniflow.jpg',
    bg: '#E882B4',
    panel: '#ED9DC4',
    target: { type: 'project', item: PROJECTS[2] },
  },
  {
    id: 'neurosync',
    title: 'NEUROSYNC MASK',
    tagline: 'PATENT NO. 202611092906',
    desc: 'Bio-signal wearable combining EEG, heart rate, SpO₂, and adaptive circadian sunrise optics with on-device AI sleep staging.',
    img: '/assets/render-neuro.jpg',
    bg: '#6EB5FF',
    panel: '#8DC4FF',
    target: { type: 'dossier', item: DOSSIER_SHELF[0] },
  },
];

export function ToonhubStage({
  onDiscover,
}: {
  onDiscover: (target: InspectTarget) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const navigate = (dir: 'next' | 'prev') => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActiveIndex((prev) => (dir === 'next' ? (prev + 1) % 4 : (prev + 3) % 4));
    setTimeout(() => setIsAnimating(false), 650);
  };

  const center = activeIndex;
  const left = (activeIndex + 3) % 4;
  const right = (activeIndex + 1) % 4;
  const back = (activeIndex + 2) % 4;
  const active = STAGE_ITEMS[activeIndex];

  const getRoleStyle = (idx: number): React.CSSProperties => {
    const baseTransition =
      'transform 650ms cubic-bezier(0.4,0,0.2,1), filter 650ms cubic-bezier(0.4,0,0.2,1), opacity 650ms cubic-bezier(0.4,0,0.2,1), left 650ms cubic-bezier(0.4,0,0.2,1), height 650ms cubic-bezier(0.4,0,0.2,1), bottom 650ms cubic-bezier(0.4,0,0.2,1)';
    if (idx === center) {
      return {
        transform: `translateX(-50%) scale(${isMobile ? 1.15 : 1.35})`,
        filter: 'blur(0px)',
        opacity: 1,
        zIndex: 20,
        left: '50%',
        height: isMobile ? '48%' : '68%',
        bottom: isMobile ? '28%' : '14%',
        transition: baseTransition,
        willChange: 'transform, filter, opacity',
      };
    }
    if (idx === left || idx === right) {
      return {
        transform: 'translateX(-50%) scale(1)',
        filter: 'blur(2px)',
        opacity: 0.85,
        zIndex: 10,
        left: idx === left ? (isMobile ? '18%' : '26%') : isMobile ? '82%' : '74%',
        height: isMobile ? '22%' : '34%',
        bottom: isMobile ? '34%' : '22%',
        transition: baseTransition,
        willChange: 'transform, filter, opacity',
      };
    }
    return {
      transform: 'translateX(-50%) scale(1)',
      filter: 'blur(4px)',
      opacity: 0.75,
      zIndex: 5,
      left: '50%',
      height: isMobile ? '18%' : '26%',
      bottom: isMobile ? '36%' : '26%',
      transition: baseTransition,
      willChange: 'transform, filter, opacity',
    };
  };

  return (
    <section
      className="relative w-full h-screen overflow-hidden select-none z-20"
      style={{
        backgroundColor: active.bg,
        transition: 'background-color 650ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Grain Overlay (TOONHUB exact SVG fractalNoise) */}
      <div
        className="absolute inset-0 pointer-events-none z-50 opacity-40"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.14'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px',
        }}
      />

      {/* Top-Left Brand Label */}
      <div className="absolute top-20 left-5 sm:left-10 z-[60] font-sans text-xs font-semibold uppercase text-white/90 tracking-[0.18em]">
        RISHABH // 3D STAGE
      </div>

      {/* Giant Ghost Text */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none z-[2]"
        style={{ top: '16%' }}
      >
        <span
          className="font-['Anton',sans-serif] font-black uppercase text-white leading-none whitespace-nowrap"
          style={{
            fontSize: 'clamp(76px, 24vw, 340px)',
            letterSpacing: '-0.02em',
          }}
        >
          3D BUILDS
        </span>
      </div>

      {/* 4-Item Depth Carousel */}
      <div className="absolute inset-0 z-[3]">
        {STAGE_ITEMS.map((item, idx) => {
          const isCenter = idx === center;
          return (
            <div
              key={item.id}
              onClick={() => (isCenter ? onDiscover(item.target) : setActiveIndex(idx))}
              data-cursor={isCenter ? '92' : '64'}
              data-cursor-label={isCenter ? 'DISCOVER' : 'FOCUS'}
              className="absolute cursor-pointer flex items-end justify-center"
              style={{
                aspectRatio: '0.88 / 1',
                ...getRoleStyle(idx),
              }}
            >
              <div
                className="w-full h-full rounded-[32px] sm:rounded-[44px] overflow-hidden border-2 border-white/40 shadow-[0_30px_80px_rgba(0,0,0,0.45)] bg-[#0C0C0C]"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  draggable={false}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom-Left Text + Circular Controls (TOONHUB exact) */}
      <div className="absolute bottom-6 left-5 sm:bottom-16 sm:left-16 z-[60] max-w-[360px]">
        <p className="font-sans font-bold uppercase text-white/95 tracking-[0.04em] text-base sm:text-[22px] mb-1.5">
          {active.title}
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/90 mb-2">
          {active.tagline}
        </p>
        <p className="hidden sm:block font-sans text-xs sm:text-sm text-white/90 leading-relaxed mb-5">
          {active.desc}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous spotlight"
            onClick={() => navigate('prev')}
            data-cursor="60"
            className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-white text-white flex items-center justify-center transition-all duration-150 hover:scale-[1.08] hover:bg-white/15"
          >
            <ArrowLeft className="w-6 h-6" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            aria-label="Next spotlight"
            onClick={() => navigate('next')}
            data-cursor="60"
            className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-white text-white flex items-center justify-center transition-all duration-150 hover:scale-[1.08] hover:bg-white/15"
          >
            <ArrowRight className="w-6 h-6" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      {/* Bottom-Right Anton Link */}
      <button
        type="button"
        onClick={() => onDiscover(active.target)}
        data-cursor="90"
        data-cursor-label="OPEN"
        className="absolute bottom-6 right-5 sm:bottom-16 sm:right-12 z-[60] inline-flex items-center gap-2 font-['Anton',sans-serif] uppercase text-white/95 hover:text-white tracking-[-0.02em] leading-none transition-opacity duration-200"
        style={{ fontSize: 'clamp(22px, 4vw, 56px)' }}
      >
        <span>DISCOVER IT</span>
        <ArrowRight className="w-5 h-5 sm:w-8 sm:h-8" strokeWidth={2.25} />
      </button>

      {/* Hidden back-role indicator for screen readers */}
      <span className="sr-only">Back card index: {back}</span>
    </section>
  );
}

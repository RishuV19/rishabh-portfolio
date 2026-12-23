import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/* ---------------- FadeIn (from Jack prompt) ---------------- */
interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'h1' | 'h2' | 'p' | 'span';
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className = '',
  as = 'div',
}: FadeInProps) {
  const Component = motion.create(as);
  return (
    <Component
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '40px', amount: 0 }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </Component>
  );
}

/* ---------------- Magnet (from Jack prompt) ---------------- */
interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  className?: string;
}

export function Magnet({
  children,
  padding = 140,
  strength = 3,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        setIsActive(true);
        setPosition({
          x: (e.clientX - centerX) / strength,
          y: (e.clientY - centerY) / strength,
        });
      } else {
        setIsActive(false);
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [padding, strength]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        transition: isActive ? activeTransition : inactiveTransition,
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}

/* ---------------- AnimatedText (character-by-character scroll reveal from Jack prompt) ---------------- */
function CharReveal({
  char,
  range,
  progress,
}: {
  char: string;
  range: [number, number];
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <span className="relative inline-block">
      <span className="opacity-20">{char === ' ' ? '\u00A0' : char}</span>
      <motion.span style={{ opacity }} className="absolute inset-0">
        {char === ' ' ? '\u00A0' : char}
      </motion.span>
    </span>
  );
}

export function AnimatedText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.35'],
  });

  const words = text.split(' ');
  const totalChars = text.length;
  let charCounter = 0;

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, wIdx) => {
        const wordStart = charCounter;
        charCounter += word.length + 1;
        return (
          <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap mr-[0.28em]">
            {word.split('').map((char, cIdx) => {
              const idx = wordStart + cIdx;
              const start = idx / totalChars;
              const end = Math.min(1, start + 2.5 / totalChars);
              return (
                <CharReveal
                  key={cIdx}
                  char={char}
                  range={[start, end]}
                  progress={scrollYProgress}
                />
              );
            })}
          </span>
        );
      })}
    </p>
  );
}

/* ---------------- ContactButton (gradient pill from Jack prompt) ---------------- */
export function ContactButton({
  label = 'Contact Me',
  onClick,
  className = '',
}: {
  label?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor="100"
      data-cursor-label="CONNECT"
      className={`contact-pill-btn rounded-full text-white font-kanit font-medium uppercase tracking-widest px-8 py-3 sm:px-10 sm:py-3.5 text-xs sm:text-sm md:text-base transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] ${className}`}
    >
      {label}
    </button>
  );
}

/* ---------------- Custom Difference Cursor (from LITHO + Leon Vasari) ---------------- */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [ringSize, setRingSize] = useState<number>(18);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    document.body.classList.add('custom-cursor-active');
    let mx = -100;
    let my = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) setVisible(true);

      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      if (target) {
        const sizeVal = Number(target.getAttribute('data-cursor')) || 64;
        const lbl = target.getAttribute('data-cursor-label') || '';
        setRingSize(sizeVal);
        setLabel(lbl);
      } else {
        setRingSize(18);
        setLabel('');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const loop = () => {
      raf = requestAnimationFrame(loop);
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [visible]);

  const isExpanded = ringSize >= 56;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="hidden lg:flex fixed top-0 left-0 z-[120] pointer-events-none items-center justify-center rounded-full transition-[width,height,background-color,opacity,border-color] duration-300 ease-out"
      style={{
        width: ringSize,
        height: ringSize,
        opacity: visible ? 1 : 0,
        mixBlendMode: label ? 'normal' : 'difference',
        backgroundColor: label
          ? 'rgba(243, 181, 98, 0.94)'
          : isExpanded
          ? 'rgba(244, 236, 226, 0.14)'
          : '#f4ece2',
        border: label
          ? '1px solid #F3B562'
          : isExpanded
          ? '1.5px solid rgba(244, 236, 226, 0.85)'
          : 'none',
      }}
    >
      {label && (
        <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#120F0B] uppercase select-none">
          {label}
        </span>
      )}
    </div>
  );
}

/* ---------------- Choreographed Loader (from LITHO) ---------------- */
export function IntroLoader({ onComplete }: { onComplete: () => void }) {
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPercent(100);
      setDone(true);
      onComplete();
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 1150;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.round(eased * 100));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setDone(true);
          onComplete();
        }, 220);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  if (done) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: percent >= 100 ? 0 : 1 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      className="fixed inset-0 z-[110] bg-[#0B0A09] flex flex-col items-center justify-center pointer-events-none select-none"
    >
      <div className="flex items-baseline gap-3 font-sans font-extralight tracking-[0.28em] text-[#F4ECE2] text-base sm:text-xl">
        <span className="font-bold tracking-[0.22em]">RISHABH</span>
        <span className="font-mono text-[#F3B562] tabular-nums">{percent}%</span>
      </div>
      <div className="mt-4 w-44 h-[1px] bg-[#F4ECE2]/15 overflow-hidden">
        <div
          className="h-full bg-[#F3B562] transition-all duration-100"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4ECE2]/45">
        Initializing WebGL Space &amp; Architecture
      </p>
    </motion.div>
  );
}

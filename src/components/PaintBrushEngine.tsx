import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

type Point = [number, number];
type Stroke = Point[];

/**
 * Centerline strokes in normalized [0..1, 0..1] glyph boxes matching condensed Bebas Neue proportions.
 * Every brush pulls these strokes in order (e.g. stem first, then bowl/arms) just like a sign painter.
 */
const GLYPH_STROKES: Record<string, Stroke[]> = {
  A: [
    [[0.14, 0.92], [0.5, 0.08], [0.86, 0.92]],
    [[0.27, 0.63], [0.73, 0.63]],
  ],
  B: [
    [[0.2, 0.08], [0.2, 0.92]],
    [[0.2, 0.09], [0.66, 0.09], [0.8, 0.22], [0.8, 0.37], [0.64, 0.48], [0.2, 0.48]],
    [[0.2, 0.48], [0.7, 0.48], [0.84, 0.62], [0.84, 0.8], [0.68, 0.92], [0.2, 0.92]],
  ],
  C: [
    [[0.82, 0.23], [0.66, 0.08], [0.36, 0.08], [0.2, 0.23], [0.2, 0.77], [0.36, 0.92], [0.68, 0.92], [0.83, 0.77]],
  ],
  D: [
    [[0.2, 0.08], [0.2, 0.92]],
    [[0.2, 0.09], [0.6, 0.09], [0.81, 0.25], [0.81, 0.75], [0.6, 0.92], [0.2, 0.92]],
  ],
  E: [
    [[0.22, 0.08], [0.22, 0.92]],
    [[0.22, 0.09], [0.8, 0.09]],
    [[0.22, 0.49], [0.7, 0.49]],
    [[0.22, 0.91], [0.82, 0.91]],
  ],
  F: [
    [[0.22, 0.08], [0.22, 0.92]],
    [[0.22, 0.09], [0.82, 0.09]],
    [[0.22, 0.49], [0.72, 0.49]],
  ],
  G: [
    [[0.8, 0.23], [0.64, 0.08], [0.35, 0.08], [0.2, 0.23], [0.2, 0.77], [0.36, 0.92], [0.7, 0.92], [0.82, 0.77], [0.82, 0.54], [0.54, 0.54]],
  ],
  H: [
    [[0.22, 0.08], [0.22, 0.92]],
    [[0.78, 0.08], [0.78, 0.92]],
    [[0.22, 0.49], [0.78, 0.49]],
  ],
  I: [[[0.5, 0.08], [0.5, 0.92]]],
  J: [[[0.72, 0.08], [0.72, 0.75], [0.58, 0.92], [0.32, 0.92], [0.2, 0.75]]],
  K: [
    [[0.22, 0.08], [0.22, 0.92]],
    [[0.8, 0.09], [0.25, 0.54]],
    [[0.46, 0.4], [0.82, 0.92]],
  ],
  L: [[[0.24, 0.08], [0.24, 0.91], [0.82, 0.91]]],
  M: [[[0.16, 0.92], [0.16, 0.09], [0.5, 0.6], [0.84, 0.09], [0.84, 0.92]]],
  N: [[[0.2, 0.92], [0.2, 0.09], [0.8, 0.92], [0.8, 0.09]]],
  O: [
    [[0.5, 0.08], [0.24, 0.19], [0.2, 0.51], [0.25, 0.82], [0.5, 0.92], [0.76, 0.82], [0.8, 0.5], [0.75, 0.19], [0.5, 0.08]],
  ],
  P: [
    [[0.22, 0.08], [0.22, 0.92]],
    [[0.22, 0.09], [0.66, 0.09], [0.81, 0.22], [0.81, 0.41], [0.66, 0.53], [0.22, 0.53]],
  ],
  Q: [
    [[0.5, 0.08], [0.24, 0.19], [0.2, 0.51], [0.25, 0.82], [0.5, 0.92], [0.76, 0.82], [0.8, 0.5], [0.75, 0.19], [0.5, 0.08]],
    [[0.56, 0.72], [0.86, 0.96]],
  ],
  R: [
    [[0.22, 0.08], [0.22, 0.92]],
    [[0.22, 0.09], [0.66, 0.09], [0.81, 0.22], [0.81, 0.4], [0.65, 0.51], [0.22, 0.51]],
    [[0.52, 0.51], [0.84, 0.92]],
  ],
  S: [
    [[0.78, 0.22], [0.63, 0.08], [0.35, 0.08], [0.22, 0.22], [0.26, 0.41], [0.74, 0.58], [0.8, 0.77], [0.65, 0.92], [0.35, 0.92], [0.2, 0.77]],
  ],
  T: [
    [[0.12, 0.09], [0.88, 0.09]],
    [[0.5, 0.09], [0.5, 0.92]],
  ],
  U: [[[0.2, 0.08], [0.2, 0.75], [0.36, 0.92], [0.64, 0.92], [0.8, 0.75], [0.8, 0.08]]],
  V: [[[0.16, 0.08], [0.5, 0.92], [0.84, 0.08]]],
  W: [[[0.12, 0.08], [0.31, 0.92], [0.5, 0.34], [0.69, 0.92], [0.88, 0.08]]],
  X: [
    [[0.18, 0.08], [0.82, 0.92]],
    [[0.82, 0.08], [0.18, 0.92]],
  ],
  Y: [
    [[0.18, 0.08], [0.5, 0.52], [0.82, 0.08]],
    [[0.5, 0.52], [0.5, 0.92]],
  ],
  Z: [[[0.18, 0.09], [0.82, 0.09], [0.18, 0.91], [0.82, 0.91]]],
  '0': [[[0.5, 0.08], [0.24, 0.22], [0.22, 0.78], [0.5, 0.92], [0.78, 0.78], [0.76, 0.22], [0.5, 0.08]]],
  '1': [[[0.32, 0.2], [0.54, 0.08], [0.54, 0.92]]],
  '2': [[[0.22, 0.24], [0.48, 0.08], [0.76, 0.22], [0.74, 0.44], [0.22, 0.91], [0.82, 0.91]]],
  '3': [[[0.24, 0.16], [0.68, 0.08], [0.78, 0.28], [0.5, 0.48], [0.8, 0.68], [0.66, 0.92], [0.22, 0.84]]],
  '&': [
    [[0.72, 0.24], [0.5, 0.08], [0.28, 0.2], [0.3, 0.42], [0.76, 0.9]],
    [[0.78, 0.56], [0.54, 0.92], [0.22, 0.88], [0.2, 0.64], [0.52, 0.44]],
  ],
  '.': [[[0.45, 0.84], [0.55, 0.92]]],
  '-': [[[0.2, 0.5], [0.8, 0.5]]],
  '+': [
    [[0.5, 0.24], [0.5, 0.76]],
    [[0.2, 0.5], [0.8, 0.5]],
  ],
};

function getStrokesForChar(ch: string): Stroke[] {
  const upper = ch.toUpperCase();
  if (GLYPH_STROKES[upper]) return GLYPH_STROKES[upper];
  return [
    [[0.22, 0.14], [0.78, 0.14]],
    [[0.5, 0.14], [0.5, 0.88]],
  ];
}

function samplePointOnStroke(stroke: Stroke, t: number): Point {
  if (stroke.length === 1) return stroke[0];
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < stroke.length - 1; i++) {
    const dx = stroke[i + 1][0] - stroke[i][0];
    const dy = stroke[i + 1][1] - stroke[i][1];
    const len = Math.hypot(dx, dy);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen === 0) return stroke[0];
  const target = Math.max(0, Math.min(1, t)) * totalLen;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] >= target || i === segLens.length - 1) {
      const localT = segLens[i] > 0 ? (target - acc) / segLens[i] : 0;
      return [
        stroke[i][0] + (stroke[i + 1][0] - stroke[i][0]) * localT,
        stroke[i][1] + (stroke[i + 1][1] - stroke[i][1]) * localT,
      ];
    }
    acc += segLens[i];
  }
  return stroke[stroke.length - 1];
}

/** Gentle sine-in-out curve for calm, deliberate, soothing hand cadence */
function easeSineInOut(t: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t))));
}

export function PaintBrushSvg({
  paintColor = '#6E1423',
  handleColor = '#2E1E19',
  size = 64,
  wide = false,
}: {
  paintColor?: string;
  handleColor?: string;
  size?: number;
  wide?: boolean;
}) {
  if (wide) {
    return (
      <svg
        width={size}
        height={size * 1.15}
        viewBox="0 0 120 138"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_14px_22px_rgba(28,24,23,0.28)]"
      >
        <path
          d="M42 4 L78 4 L84 64 L36 64 Z"
          fill="#4A2E23"
          stroke="#1C1817"
          strokeWidth="2"
        />
        <rect x="33" y="62" width="54" height="16" rx="2" fill="#D5BA84" stroke="#1C1817" strokeWidth="1.8" />
        <circle cx="45" cy="70" r="2.2" fill="#7A6238" />
        <circle cx="60" cy="70" r="2.2" fill="#7A6238" />
        <circle cx="75" cy="70" r="2.2" fill="#7A6238" />
        <path d="M34 78 L86 78 L93 128 C78 134 42 134 27 128 Z" fill="#C9B79C" />
        <path
          d="M30 104 Q60 110 90 104 L93 128 C76 135 44 135 27 128 Z"
          fill={paintColor}
        />
        <path
          d="M40 82 L38 128 M52 82 L51 130 M64 82 L64 131 M76 82 L78 128"
          stroke="rgba(28,24,23,0.22)"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  // Wet bristle tip sits cleanly at (6, 73) in 80x80 viewBox
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_10px_14px_rgba(28,24,23,0.2)]"
    >
      <path
        d="M68 6 C72 10 74 12 69 17 L34 50 L28 44 L61 9 C64 6 66 5 68 6 Z"
        fill={handleColor}
      />
      <path
        d="M63 11 L32 42"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M29 43 L37 51 L28 59 L20 51 Z" fill="#D5BA84" />
      <path d="M25 47 L33 55" stroke="#8C7141" strokeWidth="1.2" />
      <path d="M21 52 L28 59 C23 67 14 72 6 73 C8 65 13 57 21 52 Z" fill="#D6C4AA" />
      <path d="M14 59 L21 66 C16 70 11 72 6 73 C7 68 10 63 14 59 Z" fill={paintColor} />
    </svg>
  );
}

interface PaintedHeadingProps {
  text: string;
  paintColor?: string;
  brushCount?: number;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  replayKey?: number;
  triggerImmediate?: boolean;
  brushTipColor?: string;
}

interface BrushCursorState {
  id: number;
  x: number;
  y: number;
  visible: boolean;
  lifted: boolean;
  angle: number;
}

export function PaintedHeading({
  text,
  paintColor = '#6E1423',
  brushCount = 3,
  className = '',
  delayMs = 120,
  durationMs = 2600,
  replayKey = 0,
  triggerImmediate = false,
  brushTipColor,
}: PaintedHeadingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [inView, setInView] = useState(triggerImmediate);
  const [charReveal, setCharReveal] = useState<number[]>(() => text.split('').map(() => 0));
  const [brushes, setBrushes] = useState<BrushCursorState[]>([]);
  const [done, setDone] = useState(false);

  const chars = useMemo(() => text.split(''), [text]);
  const tipColor = brushTipColor || paintColor;

  useEffect(() => {
    if (triggerImmediate) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [triggerImmediate, replayKey]);

  useEffect(() => {
    if (!inView) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCharReveal(chars.map(() => 1));
      setBrushes([]);
      setDone(true);
      return;
    }

    setDone(false);
    setCharReveal(chars.map(() => 0));

    let cancelled = false;
    let rafId = 0;
    let timeoutId = 0;

    const launch = async () => {
      // Wait for Google Fonts (Bebas Neue) so measured glyph bounding boxes match exact letter widths
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 900)),
        ]);
      } catch {
        // Ignore fonts readiness failure
      }
      if (cancelled) return;

      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        const wrap = containerRef.current;
        const canvas = canvasRef.current;
        if (!wrap || !canvas) {
          setCharReveal(chars.map(() => 1));
          setDone(true);
          return;
        }

        const wrapRect = wrap.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.floor(wrapRect.width * dpr));
        canvas.height = Math.max(1, Math.floor(wrapRect.height * dpr));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, wrapRect.width, wrapRect.height);

        const glyphMeta = chars.map((ch, idx) => {
          const el = charRefs.current[idx];
          const rect = el ? el.getBoundingClientRect() : wrapRect;
          return {
            idx,
            ch,
            isSpace: ch === ' ',
            x: rect.left - wrapRect.left,
            y: rect.top - wrapRect.top,
            w: Math.max(10, rect.width),
            h: Math.max(20, rect.height),
            strokes: ch === ' ' ? [] : getStrokesForChar(ch),
          };
        });

        const visibleGlyphs = glyphMeta.filter((g) => !g.isSpace);
        const count = Math.max(1, Math.min(brushCount, visibleGlyphs.length));

        const buckets: typeof glyphMeta[] = Array.from({ length: count }, () => []);
        visibleGlyphs.forEach((g, orderIdx) => {
          const bucketIdx = Math.min(count - 1, Math.floor((orderIdx * count) / visibleGlyphs.length));
          buckets[bucketIdx].push(g);
        });

        const prevPoints: (Point | null)[] = Array(count).fill(null);
        const prevStrokeKey: number[] = Array(count).fill(-1);
        const startTime = performance.now();

        const drawBristleSegment = (from: Point, to: Point, strokeWidth: number, color: string) => {
          const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
          if (dist < 0.25 || dist > 48) return;

          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.84;
          ctx.lineWidth = strokeWidth;
          ctx.beginPath();
          ctx.moveTo(from[0], from[1]);
          ctx.lineTo(to[0], to[1]);
          ctx.stroke();

          // Soft parallel wet-bristle fibers
          for (let b = 0; b < 3; b++) {
            const offset = (b - 1) * (strokeWidth * 0.24);
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = Math.max(1.2, strokeWidth * 0.22);
            ctx.beginPath();
            ctx.moveTo(from[0] + offset, from[1] - offset * 0.45);
            ctx.lineTo(to[0] + offset, to[1] - offset * 0.45);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        };

        const step = (now: number) => {
          if (cancelled) return;
          const rawT = Math.min(1, (now - startTime) / durationMs);
          // Calm sign-painter sine-in-out timing
          const progress = easeSineInOut(rawT);

          const nextReveal = chars.map(() => 0);
          visibleGlyphs.forEach((g) => {
            if (rawT >= 1) nextReveal[g.idx] = 1;
          });

          const nextBrushes: BrushCursorState[] = [];

          buckets.forEach((bucket, bIdx) => {
            if (bucket.length === 0) return;

            // Gentle stagger between brushes entering canvas
            const brushDelay = bIdx * 0.055;
            const localRaw = Math.max(0, Math.min(1, (progress - brushDelay) / Math.max(0.28, 1 - brushDelay)));
            const localP = easeSineInOut(localRaw);

            const exactGlyph = localP * bucket.length;
            const activePos = Math.min(bucket.length - 1, Math.floor(exactGlyph));
            const glyphFrac = localP >= 1 ? 1 : exactGlyph - activePos;

            for (let i = 0; i < activePos; i++) {
              nextReveal[bucket[i].idx] = 1;
            }

            const g = bucket[activePos];
            if (!g) return;

            // Settle crisp Bebas Neue softly right behind the wet strokes
            nextReveal[g.idx] = localP >= 1 ? 1 : Math.max(0, Math.min(1, (glyphFrac - 0.32) / 0.65));

            const totalStrokes = g.strokes.length;
            const exactStroke = glyphFrac * totalStrokes;
            const sIdx = Math.min(totalStrokes - 1, Math.floor(exactStroke));
            const rawStrokeFrac = glyphFrac >= 1 ? 1 : exactStroke - sIdx;

            // Smooth lift pause (last 12% of each sub-stroke) when switching to next stroke
            const isLifting = totalStrokes > 1 && rawStrokeFrac > 0.88 && sIdx < totalStrokes - 1;
            const activeStrokeFrac = isLifting ? 1 : Math.min(1, rawStrokeFrac / 0.88);
            const easedStrokeFrac = easeSineInOut(activeStrokeFrac);

            const strokeKey = activePos * 20 + sIdx;
            if (prevStrokeKey[bIdx] !== strokeKey) {
              prevPoints[bIdx] = null;
              prevStrokeKey[bIdx] = strokeKey;
            }

            const normPt = samplePointOnStroke(g.strokes[sIdx], easedStrokeFrac);
            const px = g.x + normPt[0] * g.w;
            const py = g.y + normPt[1] * g.h;
            const currentPt: Point = [px, py];

            if (!isLifting && prevPoints[bIdx] && rawT < 0.99) {
              const bw = Math.max(3.5, Math.min(13, g.h * 0.11));
              drawBristleSegment(prevPoints[bIdx]!, currentPt, bw, paintColor);
            }
            prevPoints[bIdx] = currentPt;

            const wobble = Math.sin(now * 0.008 + bIdx * 1.7) * 3.5;
            nextBrushes.push({
              id: bIdx,
              x: px,
              y: py - (isLifting ? 7 : 0),
              visible: rawT < 0.985,
              lifted: isLifting,
              angle: -8 + wobble,
            });
          });

          setCharReveal(nextReveal);
          setBrushes(nextBrushes);

          if (rawT < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            setCharReveal(chars.map(() => 1));
            setBrushes([]);
            setDone(true);
          }
        };

        rafId = requestAnimationFrame(step);
      }, delayMs);
    };

    launch();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
    };
  }, [inView, replayKey, chars, brushCount, paintColor, durationMs, delayMs]);

  return (
    <div ref={containerRef} className={`relative inline-block select-none ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-700 ease-out"
        style={{ opacity: done ? 0 : 0.88 }}
      />

      <span className="relative z-10 inline-block">
        {chars.map((ch, idx) => (
          <span
            key={`${idx}-${ch}`}
            ref={(el) => {
              charRefs.current[idx] = el;
            }}
            className="inline-block transition-opacity duration-300"
            style={{
              opacity: ch === ' ' ? 1 : charReveal[idx] ?? 0,
              whiteSpace: ch === ' ' ? 'pre' : undefined,
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </span>

      {/* Physical paintbrushes aligned by exact (4px, 47px) bristle tip offset for size 52 */}
      {brushes.map((b) =>
        b.visible ? (
          <div
            key={b.id}
            aria-hidden="true"
            className="pointer-events-none absolute z-30 transition-transform duration-150"
            style={{
              left: `${b.x}px`,
              top: `${b.y}px`,
              transform: `translate(-4px, -47px) scale(${b.lifted ? 1.04 : 1}) rotate(${b.angle}deg)`,
              willChange: 'left, top, transform',
            }}
          >
            <PaintBrushSvg paintColor={tipColor} size={52} />
          </div>
        ) : null
      )}
    </div>
  );
}

/**
 * Brushes on body copy, metrics, cards, or list rows line-by-line with calm soothing cadence.
 */
export function BrushedLine({
  children,
  className = '',
  delayMs = 0,
  durationMs = 1250,
  brushColor = '#6E1423',
  brushSize = 40,
  replayKey = 0,
  triggerImmediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  brushColor?: string;
  brushSize?: number;
  replayKey?: number;
  triggerImmediate?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(triggerImmediate);
  const [progress, setProgress] = useState(0);
  const [painting, setPainting] = useState(false);

  useEffect(() => {
    if (triggerImmediate) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [triggerImmediate, replayKey]);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      setPainting(false);
      return;
    }

    setProgress(0);
    setPainting(false);
    let raf = 0;

    const timer = window.setTimeout(() => {
      setPainting(true);
      const start = performance.now();
      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / durationMs);
        const eased = easeSineInOut(raw);
        setProgress(eased);
        if (raw < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          setProgress(1);
          setPainting(false);
        }
      };
      raf = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [inView, replayKey, delayMs, durationMs]);

  const clipRight = Math.max(0, (1 - progress) * 100);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        style={{
          clipPath: progress >= 0.999 ? 'none' : `inset(-8px ${clipRight}% -8px -4px)`,
          willChange: progress < 1 ? 'clip-path' : undefined,
        }}
      >
        {children}
      </div>

      {painting && progress > 0.02 && progress < 0.98 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 z-30"
          style={{
            left: `${progress * 100}%`,
            transform: `translate(-6px, -78%) rotate(${Math.sin(progress * Math.PI * 3) * 5 - 6}deg)`,
          }}
        >
          <PaintBrushSvg paintColor={brushColor} size={brushSize} />
        </div>
      )}
    </div>
  );
}

/**
 * BurgundySweepSection:
 * Wide hake brush calmly sweeps deep burgundy (#6E1423) across the Projects canvas on scroll.
 */
export function BurgundySweepSection({
  id,
  children,
  replayKey = 0,
}: {
  id: string;
  children: (painted: boolean) => React.ReactNode;
  replayKey?: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [sweepProgress, setSweepProgress] = useState(0);
  const [sweeping, setSweeping] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [replayKey]);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSweepProgress(1);
      setSweeping(false);
      return;
    }

    setSweepProgress(0);
    setSweeping(true);
    let raf = 0;
    const start = performance.now();
    const duration = 2100;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const eased = easeSineInOut(raw);
      setSweepProgress(eased);
      if (raw < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setSweepProgress(1);
        setSweeping(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, replayKey]);

  const painted = sweepProgress > 0.4;
  const clipRight = Math.max(0, (1 - sweepProgress) * 100);

  return (
    <section
      ref={sectionRef}
      id={id}
      className="relative overflow-hidden bg-[#F6F1E7] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: '#6E1423',
          backgroundImage:
            'repeating-linear-gradient(94deg, rgba(82,11,23,0.4) 0px, rgba(82,11,23,0.4) 16px, rgba(126,27,44,0.2) 16px, rgba(126,27,44,0.2) 38px)',
          clipPath: sweepProgress >= 0.999 ? 'none' : `inset(0% ${clipRight}% 0% 0%)`,
          willChange: sweepProgress < 1 ? 'clip-path' : undefined,
        }}
      />

      {sweeping && sweepProgress > 0.01 && sweepProgress < 0.985 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-30"
          style={{
            left: `${sweepProgress * 100}%`,
            top: `${32 + Math.sin(sweepProgress * Math.PI * 2.2) * 14}%`,
            transform: 'translate(-52%, -50%) rotate(-16deg)',
          }}
        >
          <PaintBrushSvg paintColor="#6E1423" wide size={156} />
        </div>
      )}

      <div className="relative z-10">{children(painted)}</div>
    </section>
  );
}

/**
 * The End: All five brushes gently fly together into one burgundy brush resting beside "Back to top".
 */
export function FooterBrushConvergence({
  onBackToTop,
  onReplay,
}: {
  onBackToTop: () => void;
  onReplay: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [merged, setMerged] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMerged(true);
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const scatteredPositions = [
    { x: -170, y: -55, rot: -42 },
    { x: -85, y: 24, rot: 28 },
    { x: 0, y: -74, rot: -12 },
    { x: 92, y: -32, rot: 34 },
    { x: 170, y: 18, rot: -26 },
  ];

  return (
    <div ref={ref} className="relative flex flex-col items-center text-center py-8">
      <div className="relative h-28 w-72 flex items-center justify-center mb-3">
        {scatteredPositions.map((pos, idx) => (
          <motion.div
            key={idx}
            initial={{ x: pos.x, y: pos.y, rotate: pos.rot, opacity: 0.25, scale: 0.85 }}
            animate={
              merged
                ? {
                    x: 0,
                    y: 0,
                    rotate: -14,
                    opacity: idx === 2 ? 1 : 0,
                    scale: idx === 2 ? 1.15 : 0.72,
                  }
                : { x: pos.x, y: pos.y, rotate: pos.rot, opacity: 0.35, scale: 0.85 }
            }
            transition={{
              duration: 1.5,
              delay: idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute flex items-center justify-center"
          >
            <PaintBrushSvg paintColor="#6E1423" size={60} />
          </motion.div>
        ))}

        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={merged ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          transition={{ delay: 1.25, duration: 0.45 }}
          className="absolute bottom-2 left-1/2 -translate-x-5 w-2.5 h-2.5 rounded-full bg-[#6E1423]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={onBackToTop}
          className="inline-flex items-center gap-2 rounded-full border border-[#1C1817]/25 bg-[#F6F1E7] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#1C1817] hover:bg-[#6E1423] hover:text-[#F6F1E7] hover:border-[#6E1423] transition-colors"
        >
          <span>Back to top ↑</span>
        </button>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-full border border-[#6E1423]/30 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#6E1423] hover:bg-[#6E1423]/10 transition-colors"
        >
          <span>Replay Painting</span>
        </button>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { PaintBrushSvg } from './PaintBrushEngine';

interface TapedPortraitCanvasProps {
  src: string;
  alt: string;
  caption?: string;
  replayKey?: number;
}

function easeCubicOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeSineInOut(t: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t))));
}

export function TapedPortraitCanvas({
  src,
  alt,
  caption = 'RISHABH VERMA · ARCHIVAL PRINT',
  replayKey = 0,
}: TapedPortraitCanvasProps) {
  const sketchCanvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const [sketchProgress, setSketchProgress] = useState(0);
  const [colorProgress, setColorProgress] = useState(0);
  const [phase, setPhase] = useState<'sketch' | 'color' | 'done'>('sketch');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [sketchReady, setSketchReady] = useState(false);

  // Build delicate whisper-light warm graphite contour sketch (no harsh black clutter)
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const canvas = sketchCanvasRef.current;
      if (!canvas) return;

      const w = 360;
      const h = 450;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;

      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxAspect = w / h;
      let sx = 0,
        sy = 0,
        sw = img.naturalWidth,
        sh = img.naturalHeight;
      if (imgAspect > boxAspect) {
        sw = img.naturalHeight * boxAspect;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = img.naturalWidth / boxAspect;
        sy = Math.max(0, (img.naturalHeight - sh) * 0.25);
      }

      octx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      const pixels = octx.getImageData(0, 0, w, h);
      const srcData = pixels.data;
      const out = ctx.createImageData(w, h);
      const dst = out.data;

      const lum = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const p = i * 4;
        lum[i] = 0.299 * srcData[p] + 0.587 * srcData[p + 1] + 0.114 * srcData[p + 2];
      }

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = y * w + x;
          const p = idx * 4;
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
            dst[p] = 248;
            dst[p + 1] = 243;
            dst[p + 2] = 234;
            dst[p + 3] = 255;
            continue;
          }

          const gx =
            -lum[(y - 1) * w + (x - 1)] +
            lum[(y - 1) * w + (x + 1)] -
            2 * lum[y * w + (x - 1)] +
            2 * lum[y * w + (x + 1)] -
            lum[(y + 1) * w + (x - 1)] +
            lum[(y + 1) * w + (x + 1)];
          const gy =
            -lum[(y - 1) * w + (x - 1)] -
            2 * lum[(y - 1) * w + x] -
            lum[(y - 1) * w + (x + 1)] +
            lum[(y + 1) * w + (x - 1)] +
            2 * lum[(y + 1) * w + x] +
            lum[(y + 1) * w + (x + 1)];

          const mag = Math.min(255, Math.hypot(gx, gy));
          // High cutoff suppresses background curtain noise; soft taupe-sepia pencil tone
          const rawPencil = mag > 78 ? Math.min(1, (mag - 78) / 170) : 0;
          const softPencil = rawPencil * 0.42;

          dst[p] = Math.round(248 * (1 - softPencil) + 142 * softPencil);
          dst[p + 1] = Math.round(243 * (1 - softPencil) + 124 * softPencil);
          dst[p + 2] = Math.round(234 * (1 - softPencil) + 114 * softPencil);
          dst[p + 3] = 255;
        }
      }

      ctx.putImageData(out, 0, 0);
      setSketchReady(true);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  // Fast subtle contour trace (380ms) -> keep the soothing unhurried full-color painting sweep (1950ms)
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSketchProgress(1);
      setColorProgress(1);
      setPhase('done');
      return;
    }

    if (!sketchReady) return;

    setSketchProgress(0);
    setColorProgress(0);
    setPhase('sketch');

    let raf = 0;
    const startDelay = 180;
    const sketchDuration = 380;
    const colorDuration = 1950;

    const timer = window.setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const elapsed = now - start;
        if (elapsed < sketchDuration) {
          setSketchProgress(easeCubicOut(elapsed / sketchDuration));
          setColorProgress(0);
          setPhase('sketch');
          raf = requestAnimationFrame(step);
        } else if (elapsed < sketchDuration + colorDuration) {
          setSketchProgress(1);
          const t = (elapsed - sketchDuration) / colorDuration;
          setColorProgress(easeSineInOut(t));
          setPhase('color');
          raf = requestAnimationFrame(step);
        } else {
          setSketchProgress(1);
          setColorProgress(1);
          setPhase('done');
        }
      };
      raf = requestAnimationFrame(step);
    }, startDelay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [replayKey, sketchReady]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 6, ry: nx * 7 });
  };

  const sketchClipBottom = Math.max(0, (1 - sketchProgress) * 100);
  const colorClipRight = Math.max(0, (1 - colorProgress) * 100);

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative mx-auto w-[270px] sm:w-[320px] md:w-[355px] select-none"
      style={{ perspective: '900px' }}
    >
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -top-3.5 left-4 z-30 h-7 w-24 -rotate-[22deg]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -top-3 right-3 z-30 h-7 w-24 rotate-[19deg]"
      />

      <div
        className="relative bg-[#FBF8F1] p-3 pb-7 shadow-[0_18px_42px_rgba(28,24,23,0.14)] border border-[#1C1817]/10 transition-transform duration-300 ease-out"
        style={{
          transform: `rotate(-1.2deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="relative aspect-[4/5] w-full">
          {/* Clipped image & whisper-soft sketch box */}
          <div className="relative h-full w-full overflow-hidden bg-[#F6F1E7]">
            <canvas
              ref={sketchCanvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-top"
              style={{
                clipPath: `inset(0% 0% ${sketchClipBottom}% 0%)`,
                opacity: sketchReady ? Math.max(0, 1 - colorProgress * 1.4) : 0,
              }}
            />

            <img
              src={src}
              alt={alt}
              className="relative h-full w-full object-cover object-top"
              style={{
                clipPath:
                  colorProgress >= 0.999 ? 'none' : `inset(-2px ${colorClipRight}% -2px 0%)`,
              }}
            />
          </div>

          {/* Unclipped sweeping color brush */}
          {phase === 'sketch' && sketchProgress > 0.05 && sketchProgress < 0.95 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20"
              style={{
                left: `${50 + Math.sin(sketchProgress * Math.PI * 3) * 24}%`,
                top: `${sketchProgress * 88}%`,
                transform: 'translate(-4px, -38px) rotate(-10deg)',
              }}
            >
              <PaintBrushSvg paintColor="#8E2537" size={40} />
            </div>
          )}

          {phase === 'color' && colorProgress > 0.02 && colorProgress < 0.98 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20"
              style={{
                left: `${colorProgress * 100}%`,
                top: `${46 + Math.sin(colorProgress * Math.PI * 2) * 14}%`,
                transform: 'translate(-42%, -55%) rotate(-16deg)',
              }}
            >
              <PaintBrushSvg paintColor="#6E1423" wide size={90} />
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
          <span>{caption}</span>
          <span className="text-[#6E1423] font-medium">
            {phase === 'sketch' ? 'Tracing...' : phase === 'color' ? 'Color Wash...' : 'Signed'}
          </span>
        </div>
      </div>
    </div>
  );
}

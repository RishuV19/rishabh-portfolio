import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark } from 'lucide-react';
import type { DossierShelfItem } from '../data/portfolioData';
import { PatentCoverArtwork } from './PatentCoverArtwork';

interface TurningDossierShelfProps {
  items: DossierShelfItem[];
  onOpenDossier: (item: DossierShelfItem, sourceRect?: DOMRect | null) => void;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}

export function TurningDossierShelf({
  items,
  onOpenDossier,
  bookmarkedIds,
  onToggleBookmark,
}: TurningDossierShelfProps) {
  const [filter, setFilter] = useState<'ALL' | 'PATENT' | 'AWARD'>('ALL');
  const filtered = useMemo(
    () => (filter === 'ALL' ? items : items.filter((i) => i.kind === filter)),
    [filter, items]
  );

  const n = filtered.length;
  const totalCopies = 3;
  const totalVirtual = n * totalCopies;

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastOpenedAtRef = useRef(0);
  const playRingRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const captionMaskRef = useRef<HTMLDivElement>(null);

  // Scoped custom cursor (desktop fine pointer inside shelf stage)
  const cursorWrapRef = useRef<HTMLDivElement>(null);
  const [shelfHoverState, setShelfHoverState] = useState<'none' | 'default' | 'spine' | 'open'>('none');

  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 90 });
  const [activeIdx, setActiveIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [H, setH] = useState(340);

  const stateRef = useRef({
    s: n, // start on first item in middle copy
    T: n,
    hover: -1,
    dragging: false,
    moved: false,
    downX: 0,
    T0: n,
    mx: 0,
    my: 0,
    cx: 0,
    cy: 0,
    tiltX: 0,
    tiltY: 0,
    onCover: false,
    lifts: new Float32Array(120),
    activeIndex: 0,
    dir: 1,
    insideStage: false,
  });

  // Reset scroll index smoothly when filter changes
  useEffect(() => {
    stateRef.current.s = n;
    stateRef.current.T = n;
    stateRef.current.T0 = n;
    stateRef.current.activeIndex = 0;
    setActiveIdx(0);
  }, [filter, n]);

  // Measure responsive folio height --H
  useEffect(() => {
    const updateH = () => {
      const mobile = window.innerWidth <= 767;
      const val = mobile
        ? Math.min(window.innerWidth * 0.6, window.innerHeight * 0.4)
        : Math.min(window.innerHeight * 0.46, window.innerWidth * 0.28);
      setH(Math.max(240, Math.min(410, val)));
    };
    updateH();
    window.addEventListener('resize', updateH);
    return () => window.removeEventListener('resize', updateH);
  }, []);

  const ws = H * (142 / 840);
  const d = H * (474 / 900);
  const gap = H * 0.032;

  const smoothstep = (x: number) => x * x * (3 - 2 * x);

  // Native non-passive wheel listener ONLY for horizontal trackpad scrubbing (avoids Chromium passive preventDefault error)
  useEffect(() => {
    const wrap = stageWrapRef.current;
    if (!wrap) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        stateRef.current.T += (e.deltaX / (ws + gap)) * 0.45;
      }
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, [ws, gap]);

  const stepBy = (delta: number) => {
    const nextDir = delta >= 0 ? 1 : -1;
    stateRef.current.dir = nextDir;
    setDir(nextDir);
    stateRef.current.T = Math.round(stateRef.current.T) + delta;
  };

  // Highlight active item's category when on ALL, or keep sliding burgundy indicator on current filter tab
  const activeItem = filtered[activeIdx] || filtered[0];
  const highlightedTab = filter;

  useEffect(() => {
    const measure = () => {
      const el = tabRefs.current[highlightedTab];
      if (el) {
        setIndicatorStyle({ left: el.offsetLeft, width: el.offsetWidth });
      }
    };
    measure();
    window.addEventListener('resize', measure);
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) measure();
    });
    return () => {
      cancelled = true;
      window.removeEventListener('resize', measure);
    };
  }, [highlightedTab, filter, items.length]);

  // Masked rolling caption via Web Animations API (Leon Vasari style, no CSS keyframes)
  useEffect(() => {
    const host = captionMaskRef.current;
    if (!host || !activeItem) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const oldNodes = Array.from(host.children) as HTMLElement[];

    const incoming = document.createElement('span');
    incoming.textContent = activeItem.title;
    incoming.className =
      'block font-serif text-3xl sm:text-4xl text-[#1C1817] tracking-tight whitespace-nowrap';
    host.appendChild(incoming);

    if (reduced) {
      oldNodes.forEach((nEl) => nEl.remove());
      return;
    }

    oldNodes.forEach((old) => {
      old.style.position = 'absolute';
      old.style.left = '0';
      old.style.right = '0';
      old.style.top = '0';
      old
        .animate(
          [
            { transform: 'translateY(0%)' },
            { transform: `translateY(${-dir * 105}%)` },
          ],
          { duration: 620, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' }
        )
        .onfinish = () => old.remove();
    });

    incoming.animate(
      [
        { transform: `translateY(${dir * 105}%)` },
        { transform: 'translateY(0%)' },
      ],
      { duration: 620, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' }
    );
  }, [activeIdx, activeItem, dir]);

  // Main 3D shelf physics rAF loop
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let last = performance.now();
    let lastCursorState: 'none' | 'default' | 'spine' | 'open' = 'none';

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      const k = prefersReduced ? 1 : st.dragging ? 18 : 5.2;
      const alpha = prefersReduced ? 1 : 1 - Math.exp(-k * dt);
      st.s += (st.T - st.s) * alpha;
      if (Math.abs(st.T - st.s) < 1e-4) st.s = st.T;

      if (st.s > n * 2.5) {
        st.s -= n;
        st.T -= n;
        st.T0 -= n;
      } else if (st.s < n * 0.5) {
        st.s += n;
        st.T += n;
        st.T0 += n;
      }

      const modIdx = ((Math.round(st.s) % n) + n) % n;
      if (modIdx !== st.activeIndex) {
        const nextDir = st.T - st.s >= 0 ? 1 : -1;
        st.dir = nextDir;
        setDir(nextDir);
        st.activeIndex = modIdx;
        setActiveIdx(modIdx);
      }

      const wrap = stageWrapRef.current;
      const W = wrap ? wrap.clientWidth : window.innerWidth;
      const rect = wrap ? wrap.getBoundingClientRect() : null;
      const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      const cxScreen = rect ? rect.left + W / 2 : window.innerWidth / 2;

      const onCover =
        Boolean(rect && st.insideStage) &&
        Math.abs(st.mx - cxScreen) < 0.55 * d &&
        Math.abs(st.my - cy) < 0.55 * H &&
        Math.abs(st.T - st.s) < 0.3;
      st.onCover = onCover;

      const targetTiltY = onCover
        ? ((st.mx - cxScreen) / (0.55 * d)) * 9
        : ((st.mx - window.innerWidth / 2) / Math.max(1, window.innerWidth)) * 4;
      const targetTiltX = onCover ? -((st.my - cy) / (H / 2)) * 6 : 0;

      const tiltAlpha = prefersReduced ? 1 : 1 - Math.exp(-7 * dt);
      st.tiltY += (targetTiltY - st.tiltY) * tiltAlpha;
      st.tiltX += (targetTiltX - st.tiltX) * tiltAlpha;

      // Update scoped custom cursor position & state
      if (wrap && cursorWrapRef.current) {
        const cAlpha = prefersReduced ? 1 : 1 - Math.exp(-16 * dt);
        st.cx += (st.mx - st.cx) * cAlpha;
        st.cy += (st.my - st.cy) * cAlpha;
        if (rect) {
          cursorWrapRef.current.style.transform = `translate3d(${st.cx - rect.left}px, ${
            st.cy - rect.top
          }px, 0)`;
        }
        const nextCursorState: 'none' | 'default' | 'spine' | 'open' = !st.insideStage
          ? 'none'
          : onCover
          ? 'open'
          : st.hover !== -1
          ? 'spine'
          : 'default';
        if (nextCursorState !== lastCursorState) {
          lastCursorState = nextCursorState;
          setShelfHoverState(nextCursorState);
        }
      }

      // Scale play ring on the lower-left edge of active cover when settled
      if (playRingRef.current) {
        const settledScale = smoothstep(Math.max(0, 1 - Math.abs(st.T - st.s) * 3));
        playRingRef.current.style.transform = `translate(-50%, -50%) scale(${settledScale})`;
      }

      // Position every binder cuboid in 3D space
      for (let v = 0; v < totalVirtual; v++) {
        const el = tapeRefs.current[v];
        if (!el) continue;

        let r = (v - st.s) % totalVirtual;
        if (r > totalVirtual / 2) r -= totalVirtual;
        if (r < -totalVirtual / 2) r += totalVirtual;

        const B =
          Math.abs(r) < 1
            ? (r + Math.sin(Math.PI * r) / Math.PI) / 2
            : r > 0
            ? 0.5
            : -0.5;
        const x = r * (ws + gap) + (d - ws + 1.6 * gap) * B;

        if (Math.abs(x) > W / 2 + 1.6 * d) {
          el.style.visibility = 'hidden';
          continue;
        }
        el.style.visibility = 'visible';

        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const liftTarget = st.hover === v && Math.abs(r) > 0.5 ? 1 : 0;
        const liftAlpha = prefersReduced ? 1 : 1 - Math.exp(-12 * dt);
        st.lifts[v] += (liftTarget - st.lifts[v]) * liftAlpha;
        const lift = st.lifts[v];

        const rotY = -90 * o + st.tiltY * o;
        const rotX = st.tiltX * o;
        const rotZ = -4.5 * o;
        const z = o * 0.2 * H;
        const y = -o * 0.025 * H - lift * 0.045 * H;

        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rotZ}deg) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));

        const sp = el.firstElementChild as HTMLElement | null;
        const cv = el.lastElementChild as HTMLElement | null;
        if (sp) sp.style.setProperty('--shade', String((o * 0.42).toFixed(3)));
        if (cv) cv.style.setProperty('--shade', String(((1 - o) * 0.45).toFixed(3)));
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [H, d, gap, n, totalVirtual, ws]);

  const handleOpenActiveWithRect = (item: DossierShelfItem) => {
    const now = performance.now();
    if (now - lastOpenedAtRef.current < 280) return;
    lastOpenedAtRef.current = now;
    // Locate the centered active cuboid cover rect so the sheet expands out of the tilted cover
    let targetRect: DOMRect | null = null;
    const st = stateRef.current;
    const modRounded = Math.round(st.s);
    const activeTape = tapeRefs.current[((modRounded % totalVirtual) + totalVirtual) % totalVirtual];
    const coverEl = activeTape?.lastElementChild as HTMLElement | null;
    if (coverEl) {
      targetRect = coverEl.getBoundingClientRect();
    }
    onOpenDossier(item, targetRect);
  };

  const isBookmarked = activeItem ? bookmarkedIds.includes(activeItem.id) : false;

  return (
    <div
      className="relative w-full select-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepBy(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepBy(-1);
        } else if (e.key === 'Enter' && activeItem) {
          e.preventDefault();
          handleOpenActiveWithRect(activeItem);
        }
      }}
    >
      {/* Boxed Filter Tabs with Sliding Deep Burgundy Block Indicator (Leon Vasari style) */}
      <div className="flex justify-center mb-6 sm:mb-8">
        <div className="relative inline-flex items-center border border-[#1C1817]/80 bg-[#F6F1E7]">
          <div
            className="absolute top-0 bottom-0 bg-[#6E1423] transition-all duration-500"
            style={{
              left: indicatorStyle.left,
              width: indicatorStyle.width,
              transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
          />
          {(['ALL', 'PATENT', 'AWARD'] as const).map((tab, idx) => {
            const label =
              tab === 'ALL'
                ? `ALL / ${items.length}`
                : tab === 'PATENT'
                ? `PATENTS / ${items.filter((i) => i.kind === 'PATENT').length}`
                : `AWARDS / ${items.filter((i) => i.kind === 'AWARD').length}`;
            const isHighlighted = highlightedTab === tab;
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[tab] = el;
                }}
                type="button"
                onClick={() => setFilter(tab)}
                className={`relative z-10 px-3.5 sm:px-4 py-1.5 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.11em] whitespace-nowrap transition-colors duration-300 ${
                  idx > 0 ? 'border-l border-[#1C1817]/30' : ''
                } ${
                  isHighlighted
                    ? 'text-[#F6F1E7]'
                    : 'text-[#1C1817] hover:text-[#6E1423]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Turning Shelf Stage */}
      <div
        ref={stageWrapRef}
        aria-label="Patents and Awards 3D archive shelf"
        className={`relative w-full overflow-hidden touch-pan-y ${
          shelfHoverState !== 'none' ? 'md:cursor-none' : ''
        }`}
        style={{
          height: H + 86,
          perspective: '2200px',
          perspectiveOrigin: '50% 50%',
        }}
        onPointerEnter={(e) => {
          stateRef.current.insideStage = true;
          stateRef.current.mx = e.clientX;
          stateRef.current.my = e.clientY;
          stateRef.current.cx = e.clientX;
          stateRef.current.cy = e.clientY;
        }}
        onPointerMove={(e) => {
          stateRef.current.insideStage = true;
          stateRef.current.mx = e.clientX;
          stateRef.current.my = e.clientY;
          if (stateRef.current.dragging) {
            const dx = e.clientX - stateRef.current.downX;
            if (Math.abs(dx) > 8) {
              stateRef.current.moved = true;
              stateRef.current.T = stateRef.current.T0 - dx / (ws + gap);
            }
          }
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          stateRef.current.dragging = true;
          stateRef.current.moved = false;
          stateRef.current.downX = e.clientX;
          stateRef.current.T0 = stateRef.current.T;
        }}
        onPointerUp={(e) => {
          if (stateRef.current.dragging) {
            const wasMoved = stateRef.current.moved;
            stateRef.current.dragging = false;
            stateRef.current.T = Math.round(stateRef.current.T);

            // Reliable 2D cover hitbox fallback in case Chromium 3D preserve-3d skips inner click
            if (!wasMoved && !(e.target as HTMLElement).closest('button') && activeItem) {
              const wrap = stageWrapRef.current;
              const rect = wrap?.getBoundingClientRect();
              if (rect) {
                const cy = rect.top + rect.height / 2;
                const cxScreen = rect.left + rect.width / 2;
                const isInsideOpenCover =
                  Math.abs(e.clientX - cxScreen) < 0.54 * d &&
                  Math.abs(e.clientY - cy) < 0.54 * H &&
                  Math.abs(stateRef.current.T - stateRef.current.s) < 0.38;
                if (isInsideOpenCover) {
                  handleOpenActiveWithRect(activeItem);
                }
              }
            }
          }
        }}
        onPointerLeave={() => {
          stateRef.current.insideStage = false;
          if (stateRef.current.dragging) {
            stateRef.current.dragging = false;
            stateRef.current.T = Math.round(stateRef.current.T);
          }
        }}
      >
        {/* Fine-pointer Custom Ring Cursor ("OPEN / FILE" over open cover, shrinks over spines) */}
        <div
          ref={cursorWrapRef}
          aria-hidden="true"
          className={`pointer-events-none hidden md:flex absolute top-0 left-0 -ml-[29px] -mt-[29px] w-[58px] h-[58px] items-center justify-center z-50 transition-opacity duration-200 ${
            shelfHoverState === 'none' ? 'opacity-0 invisible' : 'opacity-100 visible'
          }`}
        >
          <div
            className="w-full h-full rounded-full border-[1.5px] flex items-center justify-center transition-all duration-300"
            style={{
              transform:
                shelfHoverState === 'open'
                  ? 'scale(1.65)'
                  : shelfHoverState === 'spine'
                  ? 'scale(0.7)'
                  : 'scale(1)',
              backgroundColor: shelfHoverState === 'open' ? '#6E1423' : 'transparent',
              borderColor: shelfHoverState === 'open' ? '#6E1423' : '#1C1817',
            }}
          >
            {shelfHoverState === 'open' ? (
              <span className="font-mono text-[8.5px] font-semibold leading-[1.2] tracking-[0.12em] uppercase text-[#F6F1E7] text-center">
                OPEN
                <br />
                FILE
              </span>
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1C1817]" />
            )}
          </div>
        </div>

        <div
          className="absolute left-1/2 top-1/2"
          style={{
            transformStyle: 'preserve-3d',
            ['--ws' as string]: `${ws}px`,
            ['--d' as string]: `${d}px`,
          }}
        >
          {Array.from({ length: totalVirtual }).map((_, v) => {
            const item = filtered[v % n];
            const isPatent = item.kind === 'PATENT';
            // Alternate worn archival cream & deep charcoal paper spines for crisp shelf rhythm
            const isCreamSpine = (v % n) % 2 === 0;

            return (
              <div
                key={`${filter}-${v}`}
                ref={(el) => {
                  tapeRefs.current[v] = el;
                }}
                onPointerEnter={() => {
                  stateRef.current.hover = v;
                }}
                onPointerLeave={() => {
                  if (stateRef.current.hover === v) stateRef.current.hover = -1;
                }}
                onClick={(e) => {
                  if (stateRef.current.moved) return;
                  e.stopPropagation();
                  let r = (v - stateRef.current.s) % totalVirtual;
                  if (r > totalVirtual / 2) r -= totalVirtual;
                  if (r < -totalVirtual / 2) r += totalVirtual;

                  if (Math.abs(r) < 0.48) {
                    handleOpenActiveWithRect(item);
                  } else {
                    const nextDir = r >= 0 ? 1 : -1;
                    stateRef.current.dir = nextDir;
                    setDir(nextDir);
                    stateRef.current.T = Math.round(stateRef.current.T + r);
                  }
                }}
                className="absolute top-0 left-0"
                style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
              >
                {/* Archival Spine Face (.sp) */}
                <div
                  className={`absolute overflow-hidden rounded-[2px] border flex flex-col items-center justify-between py-3 px-1 ${
                    isCreamSpine
                      ? 'bg-[#EDE4D3] border-[#1C1817]/40 text-[#1C1817]'
                      : 'bg-[#231D1C] border-[#1C1817]/80 text-[#F6F1E7]'
                  }`}
                  style={{
                    width: ws,
                    height: H,
                    top: -H / 2,
                    left: -ws / 2,
                    backfaceVisibility: 'hidden',
                    transform: `translateZ(${d / 2}px)`,
                  }}
                >
                  <span
                    className={`font-mono text-[8px] tracking-[0.16em] uppercase font-medium ${
                      isCreamSpine
                        ? isPatent
                          ? 'text-[#6E1423]'
                          : 'text-[#1C1817]'
                        : isPatent
                        ? 'text-[#E8C589]'
                        : 'text-[#F6F1E7]'
                    }`}
                  >
                    {isPatent ? 'PAT' : 'WIN'}
                  </span>

                  <span
                    className="font-bebas uppercase tracking-wider whitespace-nowrap leading-none"
                    style={{
                      writingMode: 'vertical-rl',
                      transform: 'rotate(180deg)',
                      fontSize: Math.max(13, ws * 0.38),
                    }}
                  >
                    {item.title}
                  </span>

                  <span
                    className={`font-mono text-[7px] border px-1 py-0.5 ${
                      isCreamSpine
                        ? 'border-[#1C1817]/45 text-[#1C1817]/80'
                        : 'border-[#F6F1E7]/40 text-[#F6F1E7]/85'
                    }`}
                  >
                    {item.decadeOrYear.slice(-4)}
                  </span>

                  <div
                    className="absolute inset-0 bg-[#1C1817] pointer-events-none"
                    style={{ opacity: 'var(--shade, 0)' }}
                  />
                </div>

                {/* Archival Blueprint / Award Cover Face (.cv) */}
                <div
                  className="absolute overflow-hidden rounded-[2px] border border-[#1C1817]/35 bg-[#FAF6EE] text-[#1C1817] flex flex-col justify-between p-3 sm:p-4"
                  style={{
                    width: d,
                    height: H,
                    top: -H / 2,
                    left: -d / 2,
                    backfaceVisibility: 'hidden',
                    transform: `rotateY(90deg) translateZ(${ws / 2}px)`,
                    boxShadow: '0 30px 60px -28px rgba(28, 24, 23, 0.45)',
                  }}
                >
                  {/* Top Printed Catalog Header */}
                  <div className="border-b border-[#1C1817]/15 pb-1.5">
                    <div className="flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.14em] text-[#635954]">
                      <span>{isPatent ? 'INDIAN PATENT ARCHIVE' : 'NATIONAL HONOUR'}</span>
                      <span className="text-[#6E1423] font-medium">{item.decadeOrYear}</span>
                    </div>
                    <h4 className="font-bebas uppercase text-[#6E1423] leading-[0.95] text-base sm:text-xl mt-1 truncate">
                      {item.title}
                    </h4>
                  </div>

                  {/* Central Cover Artwork (Story Illustration for Awards, Blueprint SVG for Patents) */}
                  <div className="relative flex-1 my-1.5 overflow-hidden border border-[#1C1817]/[0.12] bg-[#FAF6EE] flex items-center justify-center">
                    {item.storyImage ? (
                      <img
                        src={item.storyImage}
                        alt={item.title}
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <PatentCoverArtwork style={item.illustrationStyle} variant="cover" />
                    )}
                  </div>

                  {/* Bottom Archival Footer & Boxed Stamp */}
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#1C1817]/15">
                    <span className="font-serif italic text-[10px] text-[#635954] truncate">
                      {item.subtitle}
                    </span>
                    <span className="shrink-0 font-mono text-[7px] border border-[#1C1817]/75 px-1.5 py-0.5 uppercase tracking-widest text-[#1C1817]">
                      {isPatent ? 'PAT' : 'AWD'}
                    </span>
                  </div>

                  <div
                    className="absolute inset-0 bg-[#1C1817] pointer-events-none"
                    style={{ opacity: 'var(--shade, 0)' }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Play Ring neatly centered directly beneath the tilted active cover, clear of all text & spines */}
        {activeItem && (
          <button
            ref={playRingRef}
            type="button"
            aria-label={`Open ${activeItem.title}`}
            onClick={() => handleOpenActiveWithRect(activeItem)}
            className="hidden sm:flex absolute z-30 w-[38px] h-[38px] rounded-full border border-[#6E1423] bg-[#F6F1E7]/95 backdrop-blur-sm shadow-md items-center justify-center text-[#6E1423] hover:bg-[#6E1423] hover:text-[#F6F1E7] transition-colors"
            style={{
              left: '50%',
              top: `calc(50% + ${0.5 * H + 12}px)`,
            }}
          >
            <svg width="10" height="11" viewBox="0 0 11 12" fill="currentColor" className="translate-x-[1.5px]">
              <polygon points="0,0 11,6 0,12" />
            </svg>
          </button>
        )}

        {/* Left & Right Minimal Hairline Chevron Arrows tucked near outer edges */}
        <button
          type="button"
          aria-label="Previous dossier"
          onClick={() => stepBy(-1)}
          className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-[#1C1817]/30 bg-[#F6F1E7]/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#1C1817] hover:bg-[#6E1423] hover:text-[#F6F1E7] hover:border-[#6E1423] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Next dossier"
          onClick={() => stepBy(1)}
          className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-[#1C1817]/30 bg-[#F6F1E7]/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#1C1817] hover:bg-[#6E1423] hover:text-[#F6F1E7] hover:border-[#6E1423] transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Masked Rolling Caption (Title rolls smoothly up/down through overflow mask) */}
      {activeItem && (
        <div aria-live="polite" className="mt-1 flex flex-col items-center text-center px-4">
          <div
            ref={captionMaskRef}
            className="relative overflow-hidden h-10 sm:h-12 flex items-center justify-center min-w-[260px] max-w-[92vw]"
          />

          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6E1423] mt-1">
            {activeItem.code} · {activeItem.orgOrStatus}
          </p>
          <p className="font-sans text-xs sm:text-sm text-[#635954] max-w-xl mt-2 leading-relaxed">
            {activeItem.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleOpenActiveWithRect(activeItem)}
              className="rounded-full bg-[#6E1423] text-[#F6F1E7] font-mono text-[11px] font-medium uppercase tracking-[0.14em] px-6 py-2.5 hover:bg-[#520B17] transition-colors"
            >
              Inspect Patent / Dossier →
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark(activeItem.id)}
              className={`rounded-full border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-colors ${
                isBookmarked
                  ? 'border-[#6E1423] bg-[#6E1423]/10 text-[#6E1423]'
                  : 'border-[#1C1817]/25 text-[#635954] hover:border-[#6E1423] hover:text-[#6E1423]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'Shortlisted' : 'Shortlist'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

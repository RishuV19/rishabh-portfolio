import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Phone,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  DOSSIER_SHELF,
  EXTRA_REPOS,
  PROFILE,
  PROJECTS,
  type DossierShelfItem,
  type ProjectItem,
} from '../data/portfolioData';
import { PatentCoverArtwork } from './PatentCoverArtwork';
import { ProjectWireframePreview } from './ProjectWireframePreview';

export type InspectTarget =
  | { type: 'project'; item: ProjectItem; sourceRect?: DOMRect | null }
  | { type: 'dossier'; item: DossierShelfItem; sourceRect?: DOMRect | null }
  | null;

const INK_BLOBS = [
  { cx: 150, cy: 230, delay: 0 },
  { cx: 340, cy: 430, delay: 110 },
  { cx: 245, cy: 105, delay: 190 },
  { cx: 95, cy: 525, delay: 250 },
  { cx: 385, cy: 195, delay: 300 },
  { cx: 255, cy: 590, delay: 340 },
  { cx: 230, cy: 330, delay: 150 },
];

/* ---------------- 1. Archival Cream + Ink-Blot Dossier Sheet Modal ---------------- */
export function DossierSheetModal({
  target,
  onClose,
  onSelectTarget,
  bookmarkedIds,
  onToggleBookmark,
}: {
  target: InspectTarget;
  onClose: () => void;
  onSelectTarget?: (t: InspectTarget) => void;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}) {
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [focusLens, setFocusLens] = useState<'Architecture' | 'Telemetry' | 'Claims'>(
    'Architecture'
  );
  const [frameMat, setFrameMat] = useState<'Cream Folio' | 'Burgundy Trim' | 'Charcoal Ink'>(
    'Cream Folio'
  );
  const [plateMode, setPlateMode] = useState<'story' | 'proof'>('story');
  const [inkElapsed, setInkElapsed] = useState(0);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setPlateMode('story');
    if (target) {
      window.setTimeout(() => dialogRef.current?.focus({ preventScroll: true }), 40);
    }
  }, [target]);

  // Esc key closes sheet cleanly
  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  // 7-blob SVG turbulence ink-blot reveal loop (starts smoothly after paper opens)
  useEffect(() => {
    if (!target) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setInkElapsed(4000);
      return;
    }

    setInkElapsed(0);
    let raf = 0;
    const delayTimer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const dt = now - start;
        setInkElapsed(dt);
        if (dt < 2100) {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    }, 340);

    return () => {
      clearTimeout(delayTimer);
      cancelAnimationFrame(raf);
    };
  }, [target]);

  if (!target) return null;

  const isProject = target.type === 'project';
  const id = target.item.id;
  const isSaved = bookmarkedIds.includes(id);

  const title = target.item.title;
  const subtitle = target.item.subtitle;
  const code = isProject
    ? `${target.item.category} · ${target.item.year}`
    : `${target.item.code} · ${target.item.decadeOrYear}`;
  const summary = target.item.summary;
  const highlights = target.item.highlights;
  const tags = isProject ? target.item.stack : target.item.tags;

  // Compute initial inset clip-path from shelf cover rect if provided
  const sr = target.sourceRect;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const initialClip = sr
    ? `inset(${Math.max(0, sr.top)}px ${Math.max(0, vw - sr.right)}px ${Math.max(
        0,
        vh - sr.bottom
      )}px ${Math.max(0, sr.left)}px round 4px)`
    : 'inset(10% 10% 10% 10% round 12px)';

  const accordions = [
    {
      title: isProject ? 'Architecture & Engineering Highlights' : 'Technical Mechanism & Claims',
      body: highlights.join(' '),
    },
    {
      title: 'Specification & Telemetry',
      body: `Active lens: ${focusLens}. Technologies & methods: ${tags.join(', ')}. Built by ${
        PROFILE.name
      } (${PROFILE.university}).`,
    },
    {
      title: 'Verification & Provenance',
      body: isProject
        ? `Repository: ${target.item.githubUrl}${
            target.item.liveUrl ? ` | Live deployment: ${target.item.liveUrl}` : ''
          }`
        : `Filed / awarded under ${target.item.orgOrStatus} (${target.item.code}).`,
    },
  ];

  const relatedItems = isProject
    ? PROJECTS.filter((p) => p.id !== id).slice(0, 3)
    : DOSSIER_SHELF.filter((d) => d.id !== id).slice(0, 4);

  const matRing =
    frameMat === 'Burgundy Trim'
      ? '#6E1423'
      : frameMat === 'Charcoal Ink'
      ? '#1C1817'
      : '#EDE4D3';

  return (
    <AnimatePresence>
      <motion.section
        ref={dialogRef}
        tabIndex={-1}
        data-native-scroll="true"
        role="dialog"
        aria-modal="true"
        initial={{
          clipPath: initialClip,
          rotate: sr ? -4.5 : -2,
        }}
        animate={{
          clipPath: 'inset(0px 0px 0px 0px round 0px)',
          rotate: 0,
        }}
        exit={{
          clipPath: initialClip,
          rotate: -3.5,
        }}
        transition={{ duration: 0.78, ease: [0.76, 0, 0.18, 1] }}
        className="fixed inset-0 z-[105] bg-[#F6F1E7] text-[#1C1817] overflow-y-auto origin-center focus:outline-none"
      >
        {/* Top Archival Sheet Bar */}
        <header className="sticky top-0 z-30 bg-[#F6F1E7]/95 backdrop-blur-md border-b border-[#1C1817]/15 px-5 sm:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] border border-[#1C1817]/75 px-2 py-0.5 text-[#1C1817]">
              {isProject ? 'PROJECT FOLIO' : target.item.kind}
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E1423] truncate">
              {code}
            </span>
          </div>

          <span className="hidden md:block font-bebas text-xl tracking-[0.18em] text-[#6E1423]">
            RISHABH ARCHIVE
          </span>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 border border-[#1C1817]/75 px-3.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#1C1817] hover:bg-[#6E1423] hover:text-[#F6F1E7] hover:border-[#6E1423] transition-colors"
          >
            <span>CLOSE</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </header>

        {/* Main 2-Column Editorial Layout (Left: Details rising from masks, Right: Ink-blot bleed plate) */}
        <div className="max-w-[1280px] mx-auto px-5 sm:px-10 pt-10 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Plate Column with 7-Circle SVG Ink Blot Reveal */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 max-w-[420px] mx-auto">
              <div
                className="relative aspect-[3/4] w-full overflow-hidden bg-[#FAF6EE] border border-[#1C1817]/20 transition-all duration-300"
                style={{
                  boxShadow: `0 0 0 10px ${matRing}, 0 24px 55px rgba(28, 24, 23, 0.14)`,
                }}
              >
                <svg viewBox="0 0 474 632" className="w-full h-full block">
                  <defs>
                    <filter id="archival-ink-blot" x="-30%" y="-30%" width="160%" height="160%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.013"
                        numOctaves="3"
                        seed="7"
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="110"
                        xChannelSelector="R"
                        yChannelSelector="G"
                      />
                    </filter>
                    <mask
                      id="archival-ink-mask"
                      maskUnits="userSpaceOnUse"
                      x="-180"
                      y="-180"
                      width="834"
                      height="992"
                    >
                      <g filter="url(#archival-ink-blot)">
                        {INK_BLOBS.map((b, i) => {
                          const p = Math.max(0, Math.min(1, (inkElapsed - b.delay) / 1150));
                          const eased = 1 - Math.pow(1 - p, 3);
                          return (
                            <circle
                              key={i}
                              cx={b.cx}
                              cy={b.cy}
                              r={eased * 440}
                              fill="white"
                            />
                          );
                        })}
                      </g>
                    </mask>
                  </defs>

                  <g mask="url(#archival-ink-mask)">
                    <foreignObject x="0" y="0" width="474" height="632">
                      <div className="w-full h-full bg-[#FAF6EE] flex flex-col justify-between p-5 text-[#1C1817]">
                        <div className="border-b border-[#1C1817]/15 pb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
                          <span>RISHABH VERMA</span>
                          <span className="text-[#6E1423]">{isProject ? target.item.number : target.item.code}</span>
                        </div>
                        <div className="flex-1 my-4 border border-[#1C1817]/[0.12] overflow-hidden flex items-center justify-center bg-[#FAF6EE]">
                          {isProject ? (
                            <div className="w-full h-full p-2 bg-[#FAF6EE] flex items-center">
                              <div className="w-full aspect-[16/10]">
                                <ProjectWireframePreview visualType={target.item.visualType} />
                              </div>
                            </div>
                          ) : plateMode === 'proof' && target.item.proofImage ? (
                            <img
                              src={target.item.proofImage}
                              alt={`${target.item.title} ceremony proof`}
                              className="w-full h-full object-cover"
                            />
                          ) : target.item.storyImage ? (
                            <img
                              src={target.item.storyImage}
                              alt={target.item.title}
                              className="w-full h-full object-contain p-3"
                            />
                          ) : (
                            <PatentCoverArtwork
                              style={target.item.illustrationStyle}
                              variant="sheet"
                            />
                          )}
                        </div>
                        <div className="border-t border-[#1C1817]/15 pt-2.5 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#635954]">
                          <span>{isProject ? target.item.category : target.item.orgOrStatus}</span>
                          <span>VERIFIED ARCHIVE</span>
                        </div>
                      </div>
                    </foreignObject>
                  </g>
                </svg>
              </div>

              {/* Meta Row + Story / Proof Switch */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#635954]">
                {!isProject && target.item.proofImage ? (
                  <div className="inline-flex border border-[#1C1817]/25 bg-[#FAF6EE]">
                    <button
                      type="button"
                      onClick={() => setPlateMode('story')}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                        plateMode === 'story'
                          ? 'bg-[#6E1423] text-[#F6F1E7]'
                          : 'text-[#635954] hover:text-[#1C1817]'
                      }`}
                    >
                      Story Art
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlateMode('proof')}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                        plateMode === 'proof'
                          ? 'bg-[#6E1423] text-[#F6F1E7]'
                          : 'text-[#635954] hover:text-[#1C1817]'
                      }`}
                    >
                      Real Proof
                    </button>
                  </div>
                ) : (
                  <span>EDITION 1/1 · FOLIO</span>
                )}
                <button
                  type="button"
                  onClick={() => onToggleBookmark(id)}
                  className={`inline-flex items-center gap-1.5 ${
                    isSaved ? 'text-[#6E1423] font-medium' : 'hover:text-[#6E1423]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Details Column */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6E1423] mb-2">
                {code}
              </div>
              <h1 className="font-bebas uppercase text-5xl sm:text-7xl leading-[0.9] text-[#1C1817]">
                {title}
              </h1>
              <p className="font-serif italic text-xl sm:text-2xl text-[#635954] mt-2">
                {subtitle}
              </p>
            </motion.div>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
              className="font-sans text-sm sm:text-base text-[#1C1817]/80 leading-relaxed max-w-2xl"
            >
              {summary}
            </motion.p>

            {/* Option Chips 1 */}
            <div className="space-y-2.5 pt-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
                Inspection Lens: <span className="text-[#1C1817] font-medium">{focusLens}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Architecture', 'Telemetry', 'Claims'] as const).map((opt) => {
                  const selected = focusLens === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFocusLens(opt)}
                      className={`px-4 h-8 font-mono text-[11px] border transition-colors ${
                        selected
                          ? 'bg-[#6E1423] text-[#F6F1E7] border-[#6E1423] font-medium'
                          : 'border-[#1C1817]/30 text-[#1C1817] hover:border-[#6E1423]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Option Chips 2: Mat style */}
            <div className="space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
                Exhibition Mat: <span className="text-[#1C1817] font-medium">{frameMat}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Cream Folio', 'Burgundy Trim', 'Charcoal Ink'] as const).map((opt) => {
                  const selected = frameMat === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFrameMat(opt)}
                      className={`px-4 h-8 font-mono text-[11px] border transition-colors ${
                        selected
                          ? 'bg-[#6E1423] text-[#F6F1E7] border-[#6E1423] font-medium'
                          : 'border-[#1C1817]/30 text-[#1C1817] hover:border-[#6E1423]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((t) => (
                <span
                  key={t}
                  className="font-mono text-[10px] uppercase px-3 py-1 bg-[#EDE4D3] border border-[#1C1817]/15 text-[#1C1817]"
                >
                  {t}
                </span>
              ))}
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap gap-3 pt-3">
              {isProject && target.item.liveUrl && (
                <a
                  href={target.item.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-w-[200px] h-12 bg-[#6E1423] text-[#F6F1E7] font-bebas uppercase tracking-[0.14em] text-lg flex items-center justify-center gap-2 hover:bg-[#520B17] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Live Deployment</span>
                </a>
              )}
              {isProject && (
                <a
                  href={target.item.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 h-12 border border-[#1C1817]/40 text-[#1C1817] font-bebas uppercase tracking-[0.12em] text-lg flex items-center justify-center gap-2 hover:bg-[#1C1817] hover:text-[#F6F1E7] transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub Repo</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => onToggleBookmark(id)}
                className={`px-6 h-12 border font-bebas uppercase tracking-[0.12em] text-lg flex items-center justify-center gap-2 transition-colors ${
                  isSaved
                    ? 'border-[#6E1423] bg-[#6E1423] text-[#F6F1E7]'
                    : 'border-[#1C1817]/40 text-[#1C1817] hover:border-[#6E1423]'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'Shortlisted' : 'Add to Shortlist'}</span>
              </button>
            </div>

            {/* Key Engineering Highlights */}
            <div className="bg-[#FAF6EE] border border-[#1C1817]/15 p-5 space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E1423] font-medium">
                Verified Highlights
              </div>
              {highlights.map((h) => (
                <p key={h} className="font-sans text-xs sm:text-sm text-[#1C1817]/85 flex gap-2">
                  <span className="text-[#6E1423]">▸</span>
                  <span>{h}</span>
                </p>
              ))}
            </div>

            {/* Accordions */}
            <div className="border-t border-[#1C1817]/20 pt-1">
              {accordions.map((acc, idx) => {
                const open = openAcc === idx;
                return (
                  <div key={acc.title} className="border-b border-[#1C1817]/20">
                    <button
                      type="button"
                      onClick={() => setOpenAcc(open ? -1 : idx)}
                      className="w-full flex items-center justify-between py-3.5 text-left font-serif text-base text-[#1C1817]"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6E1423] transition-transform duration-300 ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div
                      className="overflow-hidden transition-all duration-300"
                      style={{ maxHeight: open ? 240 : 0 }}
                    >
                      <p className="pb-4 font-sans text-xs sm:text-sm text-[#635954] leading-relaxed">
                        {acc.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Related Folios / Projects Band */}
        {onSelectTarget && (
          <div className="bg-[#EDE4D3] border-t border-[#1C1817]/[0.12] px-5 sm:px-10 py-12">
            <div className="max-w-[1280px] mx-auto">
              <h3 className="font-bebas uppercase text-3xl sm:text-4xl text-[#6E1423] mb-7">
                {isProject ? 'Continue Through Selected Work' : 'Browse Archive'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {relatedItems.map((rel) => {
                  const isProj = 'visualType' in rel;
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() =>
                        onSelectTarget(
                          isProj
                            ? { type: 'project', item: rel as ProjectItem }
                            : { type: 'dossier', item: rel as DossierShelfItem }
                        )
                      }
                      className="group text-left bg-[#FAF6EE] border border-[#1C1817]/15 p-4 hover:border-[#6E1423] transition-colors"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden border border-[#1C1817]/10 mb-3 bg-[#FAF6EE] flex items-center justify-center">
                        {isProj ? (
                          <ProjectWireframePreview
                            visualType={(rel as ProjectItem).visualType}
                          />
                        ) : (rel as DossierShelfItem).storyImage ? (
                          <img
                            src={(rel as DossierShelfItem).storyImage}
                            alt={rel.title}
                            className="w-full h-full object-contain p-1.5"
                          />
                        ) : (
                          <PatentCoverArtwork
                            style={(rel as DossierShelfItem).illustrationStyle}
                            variant="cover"
                          />
                        )}
                      </div>
                      <div className="font-bebas text-xl text-[#1C1817] group-hover:text-[#6E1423] transition-colors">
                        {rel.title}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#635954] mt-0.5">
                        {isProj ? (rel as ProjectItem).category : (rel as DossierShelfItem).code}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </motion.section>
    </AnimatePresence>
  );
}

/* ---------------- 2. Archival Cream Shortlist Drawer ---------------- */
export function ShortlistDrawer({
  open,
  onClose,
  bookmarkedIds,
  onRemove,
  onInspect,
  onOpenContact,
}: {
  open: boolean;
  onClose: () => void;
  bookmarkedIds: string[];
  onRemove: (id: string) => void;
  onInspect: (target: InspectTarget) => void;
  onOpenContact: () => void;
}) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const savedEntries = useMemo(() => {
    const out: {
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      target: InspectTarget;
    }[] = [];
    bookmarkedIds.forEach((id) => {
      const proj = PROJECTS.find((p) => p.id === id);
      if (proj) {
        out.push({
          id: proj.id,
          title: proj.title,
          subtitle: proj.subtitle,
          badge: proj.category,
          target: { type: 'project', item: proj },
        });
        return;
      }
      const dos = DOSSIER_SHELF.find((d) => d.id === id);
      if (dos) {
        out.push({
          id: dos.id,
          title: dos.title,
          subtitle: dos.subtitle,
          badge: dos.kind,
          target: { type: 'dossier', item: dos },
        });
      }
    });
    return out;
  }, [bookmarkedIds]);

  const handleCopyBrief = () => {
    const lines = savedEntries.map((e) => `- ${e.title} (${e.badge}): ${e.subtitle}`);
    const payload = `Rishabh Verma — Shortlisted Portfolio Brief\nEmail: ${PROFILE.email} | GitHub: ${PROFILE.github}\n\n${lines.join('\n')}`;
    navigator.clipboard?.writeText(payload);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[104] bg-[#1C1817]/40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '101%' }}
            animate={{ x: 0 }}
            exit={{ x: '101%' }}
            transition={{ duration: 0.45, ease: [0.1, 0.85, 0.2, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[106] w-[min(90vw,390px)] bg-[#FAF6EE] text-[#1C1817] p-6 sm:p-8 flex flex-col justify-between shadow-2xl border-l border-[#1C1817]/15"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#1C1817]/15">
                <div>
                  <h3 className="font-bebas uppercase text-3xl tracking-wide text-[#6E1423]">
                    Your Shortlist
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
                    Recruiter &amp; Collaborator Brief
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close shortlist"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full border border-[#1C1817]/25 flex items-center justify-center hover:bg-[#6E1423] hover:text-[#F6F1E7] hover:border-[#6E1423] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {savedEntries.length === 0 ? (
                <div className="py-24 text-center">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#635954]">
                    Your Shortlist Is Empty
                  </p>
                  <p className="font-sans text-xs text-[#635954] mt-2">
                    Bookmark any project or patent to compile a custom interview brief.
                  </p>
                </div>
              ) : (
                <div
                  data-native-scroll="true"
                  className="mt-5 space-y-3 max-h-[58vh] overflow-y-auto pr-1"
                >
                  {savedEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="bg-[#F6F1E7] border border-[#1C1817]/15 p-3.5 flex items-start justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspect(entry.target);
                        }}
                        className="text-left flex-1"
                      >
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#6E1423]">
                          {entry.badge}
                        </span>
                        <div className="font-serif text-base font-medium text-[#1C1817]">
                          {entry.title}
                        </div>
                        <div className="font-sans text-[11px] text-[#635954] line-clamp-1">
                          {entry.subtitle}
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => onRemove(entry.id)}
                        className="text-[#635954] hover:text-[#6E1423] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-[#1C1817]/15 space-y-2.5">
              {savedEntries.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="w-full py-3 rounded-full border border-[#1C1817]/30 font-mono text-[11px] uppercase tracking-[0.14em] flex items-center justify-center gap-2 hover:border-[#6E1423] hover:text-[#6E1423] transition-colors"
                >
                  {copiedSummary ? (
                    <Check className="w-3.5 h-3.5 text-[#6E1423]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedSummary ? 'Copied Brief' : 'Copy Shortlist Brief'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContact();
                }}
                className="w-full py-3.5 rounded-full bg-[#6E1423] text-[#F6F1E7] font-bebas uppercase tracking-[0.14em] text-lg hover:bg-[#520B17] transition-colors"
              >
                Connect With Rishabh →
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------------- 3. Archival Cream Contact Modal ---------------- */
export function ContactModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copyText = (val: string, field: 'email' | 'phone') => {
    navigator.clipboard?.writeText(val);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      `Portfolio Inquiry from ${name || 'Visitor'}`
    )}&body=${encodeURIComponent(`${message}\n\nFrom: ${name} (${senderEmail})`)}`;
    window.open(mailto, '_blank');
    setTimeout(() => {
      setSent(false);
      onClose();
    }, 1400);
  };

  return (
    <div
      className="fixed inset-0 z-[108] bg-[#1C1817]/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#FAF6EE] border border-[#1C1817]/20 text-[#1C1817] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#1C1817]/15">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E1423]">
              Direct Transmission
            </span>
            <h3 className="font-bebas uppercase text-3xl sm:text-4xl text-[#1C1817]">
              Let&apos;s Build Together
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close contact dialog"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#1C1817]/25 flex items-center justify-center hover:bg-[#6E1423] hover:text-[#F6F1E7] hover:border-[#6E1423] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-5">
          <button
            type="button"
            onClick={() => copyText(PROFILE.email, 'email')}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#F6F1E7] border border-[#1C1817]/15 hover:border-[#6E1423] text-left transition-colors"
          >
            <span className="flex items-center gap-2 font-mono text-[11px] truncate">
              <Mail className="w-3.5 h-3.5 text-[#6E1423] shrink-0" />
              <span className="truncate">{PROFILE.email}</span>
            </span>
            {copiedField === 'email' ? (
              <Check className="w-3.5 h-3.5 text-[#6E1423] shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#635954] shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => copyText(PROFILE.phone, 'phone')}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#F6F1E7] border border-[#1C1817]/15 hover:border-[#6E1423] text-left transition-colors"
          >
            <span className="flex items-center gap-2 font-mono text-[11px]">
              <Phone className="w-3.5 h-3.5 text-[#6E1423]" />
              <span>{PROFILE.phone}</span>
            </span>
            {copiedField === 'phone' ? (
              <Check className="w-3.5 h-3.5 text-[#6E1423]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#635954]" />
            )}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              id="contact-name"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-[#F6F1E7] border border-[#1C1817]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#6E1423]"
            />
            <input
              id="contact-email"
              name="email"
              required
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="Your Email"
              className="w-full bg-[#F6F1E7] border border-[#1C1817]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#6E1423]"
            />
          </div>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about the role, AI/Full-Stack system, or collaboration..."
            className="w-full bg-[#F6F1E7] border border-[#1C1817]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#6E1423] resize-none"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#6E1423] hover:bg-[#520B17] py-3.5 font-mono font-medium uppercase tracking-[0.16em] text-xs text-[#F6F1E7] flex items-center justify-center gap-2 transition-colors"
          >
            {sent ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
            <span>{sent ? 'Opening Mail Client...' : 'Send Dispatch'}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#1C1817]/15 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#635954]">
          <div className="flex items-center gap-4">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#6E1423]"
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#6E1423]"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
          </div>
          <span>{EXTRA_REPOS.length + PROJECTS.length}+ Production Builds</span>
        </div>
      </div>
    </div>
  );
}

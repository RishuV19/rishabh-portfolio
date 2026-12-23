import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Github,
  Linkedin,
  Mail,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  CAPABILITIES_MATRIX,
  DOSSIER_SHELF,
  EXPERIENCE,
  EXTRA_REPOS,
  PROFILE,
  PROJECTS,
} from './data/portfolioData';
import {
  BrushedLine,
  BurgundySweepSection,
  FooterBrushConvergence,
  PaintBrushSvg,
  PaintedHeading,
} from './components/PaintBrushEngine';
import { TapedPortraitCanvas } from './components/TapedPortraitCanvas';
import { ProjectWireframePreview } from './components/ProjectWireframePreview';
import { TurningDossierShelf } from './components/TurningDossierShelf';
import { JourneyDiaryPortal } from './components/JourneyDiaryPortal';
import { LazyScrollController } from './components/LazyScrollController';
import {
  ContactModal,
  DossierSheetModal,
  ShortlistDrawer,
  type InspectTarget,
} from './components/DossierAndCommandModals';

export default function App() {
  const [replayKey, setReplayKey] = useState(0);
  const [inspectTarget, setInspectTarget] = useState<InspectTarget>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<'projects' | 'about' | 'patents' | 'story' | 'contact'>('projects');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([
    'bharat-intelligence',
    'neurosync',
    'iit-pre-ai',
  ]);

  useEffect(() => {
    const ids: Array<'projects' | 'about' | 'patents' | 'story' | 'contact'> = [
      'projects',
      'about',
      'patents',
      'story',
      'contact',
    ];
    const onScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.32;
      let current: 'projects' | 'about' | 'patents' | 'story' | 'contact' = 'projects';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) current = id;
      }
      setActiveNav(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReplayAll = () => {
    window.dispatchEvent(new CustomEvent('lazy-scroll-to', { detail: { top: 0 } }));
    setTimeout(() => {
      setReplayKey((k) => k + 1);
    }, 340);
  };

  const handleBackToTop = () => {
    window.dispatchEvent(new CustomEvent('lazy-scroll-to', { detail: { top: 0 } }));
  };

  const heroNumbers = [
    { value: '10', label: 'Patent Filings' },
    { value: '5×', label: 'Hackathon Podiums' },
    { value: '13+', label: 'GitHub Repos' },
  ];

  // Decorative gently breathing paintbrushes tucked cleanly in the burgundy section margins (never covering card text)
  const studioBrushes = [
    { top: '4%', right: '2%', rotate: -32, color: '#F6F1E7' },
    { top: '46%', left: '1.5%', rotate: -44, color: '#F6F1E7' },
    { bottom: '2.5%', left: '2%', rotate: -26, color: '#F6F1E7' },
    { bottom: '2.5%', right: '2.5%', rotate: -36, color: '#1C1817' },
  ];

  return (
    <div className="relative min-h-screen bg-[#F6F1E7] text-[#1C1817] font-sans">
      {/* Silky Lenis inertial lazy scroll synced on GSAP ticker */}
      <LazyScrollController disabled={Boolean(inspectTarget || contactOpen || shortlistOpen)} lerp={0.085} />

      {/* Subtle archival paper grain texture over the warm cream canvas */}
      <div aria-hidden="true" className="paper-grain pointer-events-none fixed inset-0 z-[1]" />

      {/* Reference-Matched Minimal Editorial Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#1C1817]/10 bg-[#F6F1E7]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-10">
          {/* Left Circular Burgundy Monogram + Wordmark */}
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6E1423] font-bebas text-xl text-[#F6F1E7] transition-transform duration-300 group-hover:scale-105">
              R
            </span>
            <span className="font-bebas text-xl tracking-[0.14em] text-[#1C1817]">
              RISHABH
            </span>
          </a>

          {/* Center Clean Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 font-mono text-[11px] uppercase tracking-[0.18em] text-[#635954]">
            <a
              href="#projects"
              className={`pb-0.5 transition-colors ${
                activeNav === 'projects'
                  ? 'border-b border-[#6E1423] text-[#6E1423]'
                  : 'hover:text-[#6E1423]'
              }`}
            >
              Projects
            </a>
            <a
              href="#about"
              className={`pb-0.5 transition-colors ${
                activeNav === 'about'
                  ? 'border-b border-[#6E1423] text-[#6E1423]'
                  : 'hover:text-[#6E1423]'
              }`}
            >
              About
            </a>
            <a
              href="#patents"
              className={`pb-0.5 transition-colors ${
                activeNav === 'patents'
                  ? 'border-b border-[#6E1423] text-[#6E1423]'
                  : 'hover:text-[#6E1423]'
              }`}
            >
              Patents
            </a>
            <a
              href="#story"
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('open-diary-view'));
              }}
              className={`pb-0.5 transition-colors ${
                activeNav === 'story'
                  ? 'border-b border-[#6E1423] text-[#6E1423]'
                  : 'hover:text-[#6E1423]'
              }`}
            >
              Story
            </a>
            <a
              href="#3d-world"
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('open-world-invite'));
              }}
              className="pb-0.5 hover:text-[#6E1423] transition-colors"
            >
              3D World
            </a>
            <a
              href="#contact"
              className={`pb-0.5 transition-colors ${
                activeNav === 'contact'
                  ? 'border-b border-[#6E1423] text-[#6E1423]'
                  : 'hover:text-[#6E1423]'
              }`}
            >
              Contact
            </a>
          </nav>

          {/* Right Controls + Signature Outlined "Let's talk ↗" Pill */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReplayAll}
              title="Replay stroke painting"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1C1817]/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1C1817] hover:border-[#6E1423] hover:text-[#6E1423] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden lg:inline">Replay</span>
            </button>

            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              aria-label="Saved Shortlist"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1C1817]/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] hover:border-[#6E1423] transition-colors"
            >
              <Bookmark className="w-3 h-3 text-[#6E1423]" />
              <span>{bookmarkedIds.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#6E1423]/45 bg-[#F6F1E7] pl-4 pr-1.5 py-1 font-sans text-xs font-medium text-[#1C1817] hover:border-[#6E1423] transition-colors"
            >
              <span>Let&apos;s talk</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#6E1423] text-[#F6F1E7] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* SECTION 1: QUIET HERO ("PORTFOLIO" + 5 brushes + Taped Portrait + 1 Button + 3 Numbers) */}
      <main id="top" className="relative z-10">
        <section className="mx-auto max-w-7xl px-5 sm:px-10 pt-10 pb-20 sm:pt-14 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-1">
                <BrushedLine
                  delayMs={120}
                  durationMs={1050}
                  replayKey={replayKey}
                  triggerImmediate
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#635954]">
                    Full-Stack &amp; AI Systems Architect · {PROFILE.university}
                  </p>
                </BrushedLine>

                <h1 className="leading-[0.86]">
                  <PaintedHeading
                    text="PORTFOLIO"
                    paintColor="#6E1423"
                    brushCount={5}
                    delayMs={180}
                    durationMs={3400}
                    replayKey={replayKey}
                    triggerImmediate
                    className="font-bebas text-[21vw] sm:text-[138px] lg:text-[152px] tracking-[0.015em] text-[#6E1423]"
                  />
                </h1>

                <div>
                  <PaintedHeading
                    text="RISHABH VERMA"
                    paintColor="#1C1817"
                    brushCount={5}
                    delayMs={850}
                    durationMs={2900}
                    replayKey={replayKey}
                    triggerImmediate
                    className="font-bebas text-4xl sm:text-5xl lg:text-6xl tracking-wide text-[#1C1817]"
                  />
                </div>
              </div>

              <BrushedLine
                delayMs={1500}
                durationMs={1350}
                replayKey={replayKey}
                triggerImmediate
                className="max-w-lg"
              >
                <p className="text-base sm:text-lg leading-relaxed text-[#635954]">
                  Building production multi-LLM platforms, computer vision pipelines, and
                  real-time 3D web experiences—turning deep research into resilient software.
                </p>
              </BrushedLine>

              {/* One quiet button */}
              <BrushedLine
                delayMs={1900}
                durationMs={1100}
                replayKey={replayKey}
                triggerImmediate
              >
                <div className="pt-1">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-3 rounded-full bg-[#6E1423] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F6F1E7] shadow-[0_12px_28px_rgba(110,20,35,0.22)] hover:bg-[#520B17] transition-colors"
                  >
                    <span>Explore Selected Work</span>
                    <ArrowDownRight className="w-4 h-4" />
                  </a>
                </div>
              </BrushedLine>

              {/* Three quiet numbers */}
              <BrushedLine
                delayMs={2200}
                durationMs={1250}
                replayKey={replayKey}
                triggerImmediate
              >
                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#1C1817]/[0.12] max-w-lg">
                  {heroNumbers.map((stat) => (
                    <div key={stat.label}>
                      <div className="font-bebas text-4xl sm:text-5xl text-[#6E1423] leading-none">
                        {stat.value}
                      </div>
                      <div className="mt-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#635954]">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </BrushedLine>
            </div>

            {/* Right Column: Taped Print Portrait (Calm Sketch -> Color Wash) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <TapedPortraitCanvas
                src="/assets/rishabh-portrait.jpg"
                alt="Rishabh Verma illustrated portrait"
                caption="RISHABH VERMA · CHANDIGARH"
                replayKey={replayKey}
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: SELECTED PROJECTS — Deep Burgundy Canvas + Crisp Cream Archival Cards (Exact Reference Match) */}
        <BurgundySweepSection id="projects" replayKey={replayKey}>
          {(painted) => (
            <div className="relative mx-auto max-w-7xl px-5 sm:px-10">
              {/* Gentle ambient brushes resting on the burgundy canvas */}
              {studioBrushes.map((b, i) => (
                <motion.div
                  key={i}
                  aria-hidden="true"
                  animate={{ y: [0, -5, 0], rotate: [b.rotate, b.rotate + 3, b.rotate] }}
                  transition={{ duration: 4.5 + i * 0.7, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none hidden lg:block absolute z-20 opacity-90"
                  style={{
                    top: b.top,
                    bottom: b.bottom,
                    left: b.left,
                    right: b.right,
                  }}
                >
                  <PaintBrushSvg paintColor={b.color} size={42} />
                </motion.div>
              ))}

              <div className="mb-12 sm:mb-14">
                <div className="flex items-center gap-3">
                  <span
                    className={`h-[1px] w-7 transition-colors duration-300 ${
                      painted ? 'bg-[#F6F1E7]/50' : 'bg-[#6E1423]/40'
                    }`}
                  />
                  <span
                    className={`font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                      painted ? 'text-[#F6F1E7]/80' : 'text-[#6E1423]'
                    }`}
                  >
                    01 / Selected Projects
                  </span>
                </div>

                <h2 className="mt-3">
                  <PaintedHeading
                    text="WORK THAT RUNS ON ITS OWN."
                    paintColor="#F6F1E7"
                    brushTipColor="#F6F1E7"
                    brushCount={4}
                    delayMs={450}
                    durationMs={3100}
                    replayKey={replayKey}
                    className="font-bebas text-5xl sm:text-7xl lg:text-[92px] leading-[0.88] text-[#F6F1E7]"
                  />
                </h2>
              </div>

              {/* Crisp Cream Archival Cards in 3-Column Reference Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {PROJECTS.map((project, idx) => (
                  <BrushedLine
                    key={project.id}
                    delayMs={750 + idx * 220}
                    durationMs={1250}
                    brushColor="#F6F1E7"
                    replayKey={replayKey}
                  >
                    <article
                      onClick={() => setInspectTarget({ type: 'project', item: project })}
                      className="group h-full cursor-pointer bg-[#F6F1E7] p-4 sm:p-5 text-[#1C1817] shadow-[0_18px_40px_rgba(28,12,15,0.28)] transition-transform duration-300 hover:-translate-y-1 flex flex-col justify-between"
                    >
                      {/* Clean Cream Paper UI Wireframe Box */}
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <ProjectWireframePreview visualType={project.visualType} />
                      </div>

                      {/* Reference Bottom Bar: Large Burgundy Number + Title / Meta + Circular ↗ */}
                      <div className="mt-4 pt-2 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-bebas text-4xl sm:text-[42px] leading-none text-[#6E1423] shrink-0">
                            {project.number}
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-sans font-semibold text-base sm:text-lg text-[#1C1817] truncate group-hover:text-[#6E1423] transition-colors">
                              {project.title}
                            </h3>
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954] truncate">
                              {project.category} / {project.year}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`Save ${project.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark(project.id);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1C1817]/15 text-[#635954] hover:border-[#6E1423] hover:text-[#6E1423] transition-colors"
                          >
                            <Bookmark
                              className="w-3.5 h-3.5"
                              fill={bookmarkedIds.includes(project.id) ? 'currentColor' : 'none'}
                            />
                          </button>
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1817]/25 text-[#1C1817] group-hover:bg-[#6E1423] group-hover:border-[#6E1423] group-hover:text-[#F6F1E7] transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </article>
                  </BrushedLine>
                ))}
              </div>

              {/* Companion Open-Source Cream Strip */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {EXTRA_REPOS.map((repo, idx) => (
                  <BrushedLine
                    key={repo.name}
                    delayMs={1250 + idx * 180}
                    durationMs={1150}
                    brushColor="#F6F1E7"
                    replayKey={replayKey}
                  >
                    <div className="flex items-center justify-between gap-4 bg-[#F6F1E7]/95 px-5 py-4 text-[#1C1817] hover:bg-white transition-colors">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-bebas text-2xl text-[#6E1423] tracking-wide">
                            {repo.name}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#635954]">
                            · {repo.language}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#635954] mt-0.5">{repo.desc}</p>
                      </a>
                      <div className="flex items-center gap-2 shrink-0">
                        {repo.liveUrl && (
                          <a
                            href={repo.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-[#6E1423]/35 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#6E1423] hover:bg-[#6E1423] hover:text-[#F6F1E7] transition-colors"
                          >
                            Live ↗
                          </a>
                        )}
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${repo.name} on GitHub`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1C1817]/20 hover:border-[#6E1423] transition-colors"
                        >
                          <ArrowUpRight className="w-4 h-4 text-[#6E1423]" />
                        </a>
                      </div>
                    </div>
                  </BrushedLine>
                ))}
              </div>
            </div>
          )}
        </BurgundySweepSection>

        {/* SECTION 3: ABOUT & EXPERIENCE */}
        <section
          id="about"
          className="border-t border-[#1C1817]/10 mx-auto max-w-7xl px-5 sm:px-10 py-20 sm:py-28"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6E1423]">
                02 / About &amp; Practice
              </span>
              <h2>
                <PaintedHeading
                  text="ABOUT & EXPERIENCE"
                  paintColor="#1C1817"
                  brushCount={3}
                  delayMs={100}
                  durationMs={2600}
                  replayKey={replayKey}
                  className="font-bebas text-5xl sm:text-6xl leading-[0.9] text-[#1C1817]"
                />
              </h2>
              <BrushedLine delayMs={450} durationMs={1350} replayKey={replayKey}>
                <p className="text-base leading-relaxed text-[#635954]">
                  {PROFILE.aboutParagraph}
                </p>
              </BrushedLine>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#1C1817]/[0.12] border-y border-[#1C1817]/[0.12]">
              {EXPERIENCE.map((exp, idx) => (
                <BrushedLine
                  key={exp.id}
                  delayMs={220 + idx * 240}
                  durationMs={1250}
                  replayKey={replayKey}
                >
                  <article className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-4">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E1423]">
                        {exp.period}
                      </span>
                      <h3 className="font-bebas text-2xl tracking-wide text-[#1C1817] mt-1">
                        {exp.org}
                      </h3>
                      <p className="font-serif italic text-sm text-[#635954]">{exp.role}</p>
                    </div>
                    <div className="sm:col-span-8 space-y-2">
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#1C1817]/85">
                        {exp.summary}
                      </p>
                      <ul className="space-y-1">
                        {exp.bullets.map((b) => (
                          <li
                            key={b}
                            className="text-xs sm:text-sm text-[#635954] flex items-start gap-2"
                          >
                            <span className="text-[#6E1423] mt-0.5">—</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </BrushedLine>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: PATENTS & HACKATHON HONOURS — 3D Turning Archival Shelf */}
        <section
          id="patents"
          className="mx-auto max-w-7xl px-5 sm:px-10 py-20 sm:py-28 border-t border-b border-[#1C1817]/10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6E1423]">
                03 / Intellectual Property &amp; Journey
              </span>
              <h2 className="mt-2">
                <PaintedHeading
                  text="PATENTS & HONOURS"
                  paintColor="#6E1423"
                  brushCount={3}
                  delayMs={120}
                  durationMs={2650}
                  replayKey={replayKey}
                  className="font-bebas text-6xl sm:text-7xl leading-[0.88] text-[#6E1423]"
                />
              </h2>
            </div>

            <BrushedLine delayMs={320} durationMs={1150} replayKey={replayKey}>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#635954] max-w-xs md:text-right">
                Drag, click any spine, or use arrows to turn a folio · Click active cover to open ink sheet
              </p>
            </BrushedLine>
          </div>

          <TurningDossierShelf
            items={DOSSIER_SHELF}
            onOpenDossier={(item, sourceRect) =>
              setInspectTarget({ type: 'dossier', item, sourceRect })
            }
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={toggleBookmark}
          />
        </section>

        {/* SECTION 5: INTERACTIVE DIARY (KNOW ME MORE) -> AFTER ENTRY 06 -> LIVE WEBGL PAPER TEAR -> 3D SKETCH WORLD */}
        <JourneyDiaryPortal
          onInspectAward={(item) => setInspectTarget({ type: 'dossier', item })}
          onGoBack={() => {
            const el = document.getElementById('patents');
            if (el) {
              window.dispatchEvent(
                new CustomEvent('lazy-scroll-to', { detail: { top: el.offsetTop } })
              );
            }
          }}
        />

        {/* SECTION 6: CAPABILITIES & CONTACT */}
        <section id="contact" className="mx-auto max-w-7xl px-5 sm:px-10 pt-20 pb-12 sm:pt-28">
          <div className="mb-12">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6E1423]">
              05 / Toolkit &amp; Dispatch
            </span>
            <h2 className="mt-2">
              <PaintedHeading
                text="CAPABILITIES & CONTACT"
                paintColor="#1C1817"
                brushCount={4}
                delayMs={120}
                durationMs={2700}
                replayKey={replayKey}
                className="font-bebas text-[40px] sm:text-7xl leading-[0.88] text-[#1C1817] text-balance"
              />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-16 border-b border-[#1C1817]/[0.12]">
            {CAPABILITIES_MATRIX.map((col, idx) => (
              <BrushedLine
                key={col.category}
                delayMs={180 + idx * 180}
                durationMs={1150}
                replayKey={replayKey}
              >
                <div>
                  <h3 className="font-bebas text-2xl tracking-wide text-[#6E1423] pb-2 border-b border-[#1C1817]/15 mb-3">
                    {col.category}
                  </h3>
                  <ul className="space-y-2">
                    {col.items.map((skill) => (
                      <li key={skill} className="text-sm text-[#1C1817]/80">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </BrushedLine>
            ))}
          </div>

          <div className="py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <BrushedLine delayMs={160} durationMs={1200} replayKey={replayKey}>
                <h3 className="font-bebas text-4xl sm:text-5xl text-[#1C1817]">
                  AVAILABLE FOR AI SYSTEMS &amp; FULL-STACK ENGINEERING
                </h3>
                <p className="text-sm sm:text-base text-[#635954] max-w-xl mt-2">
                  Reach out directly for software engineering roles, applied AI research
                  collaborations, or product builds.
                </p>
              </BrushedLine>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="rounded-full bg-[#6E1423] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F6F1E7] hover:bg-[#520B17] transition-colors"
              >
                Open Contact Dispatch →
              </button>

              <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px] text-[#635954]">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#6E1423]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#6E1423]" />
                  <span>{PROFILE.email}</span>
                </a>
                <a
                  href={`tel:${PROFILE.phone}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#6E1423]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#6E1423]" />
                  <span>{PROFILE.phone}</span>
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#6E1423]"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#6E1423]"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </div>

          <footer className="border-t border-[#1C1817]/[0.12] pt-10 pb-8">
            <FooterBrushConvergence onBackToTop={handleBackToTop} onReplay={handleReplayAll} />
            <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#635954]">
              © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
            </p>
          </footer>
        </section>
      </main>

      <DossierSheetModal
        target={inspectTarget}
        onClose={() => setInspectTarget(null)}
        onSelectTarget={(next) => setInspectTarget(next)}
        bookmarkedIds={bookmarkedIds}
        onToggleBookmark={toggleBookmark}
      />

      <ShortlistDrawer
        open={shortlistOpen}
        onClose={() => setShortlistOpen(false)}
        bookmarkedIds={bookmarkedIds}
        onRemove={toggleBookmark}
        onInspect={(t) => setInspectTarget(t)}
        onOpenContact={() => setContactOpen(true)}
      />

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}

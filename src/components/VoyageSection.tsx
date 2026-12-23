import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Film,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { DOSSIER_SHELF, type DossierShelfItem } from '../data/portfolioData';

type StageId =
  | 'harbour'
  | 'boarding_cutscene'
  | 'stop1'
  | 'storm_helm'
  | 'arch_cutscene'
  | 'stop2'
  | 'stop3'
  | 'stop4'
  | 'stop5'
  | 'credits';

interface StageDef {
  id: StageId;
  pill: string;
  label: string;
  mood: 'morning' | 'storm' | 'night' | 'sunrise';
  islandImg?: string;
  islandAlt?: string;
  awardId?: string;
  sceneImg?: string;
  title?: string;
  subtitle?: string;
  story?: string;
  badge?: string;
  cutsceneGif?: string;
  cutsceneLabel?: string;
  shipTargetX?: number; // 0.2..0.8 where player steers to discover the island
  captainLine: string;
}

const STAGES: StageDef[] = [
  {
    id: 'harbour',
    pill: 'Harbour',
    label: 'PROLOGUE · SUNSET HARBOUR',
    mood: 'morning',
    islandImg: '/assets/voyage/island_grand.png',
    islandAlt: 'Chandigarh Starting Harbour Pier',
    title: 'CHANDIGARH TO NATIONAL STAGES.',
    story:
      'Step aboard as captain. Steer the galleon left and right with A/D, arrow keys, or drag — discover each misty island, brave the 1st-POV storm helm wheel, and watch key moments play as crisp framed cutscenes.',
    captainLine: 'Hey! I am Rishabh. Ready to sail my hackathon journey? Come aboard!',
  },
  {
    id: 'boarding_cutscene',
    pill: 'Board',
    label: 'CUTSCENE · BOARDING THE GALLEON',
    mood: 'morning',
    cutsceneGif: '/assets/3d gif/Gemini_Generated_Gif_2868a844ab7102f3.gif',
    cutsceneLabel: 'NATIVE 640×360 CINEMA REEL · BOARDING',
    captainLine: "Let's go! Anchor up — steering out into open water!",
  },
  {
    id: 'stop1',
    pill: '01 · IIT Ropar',
    label: 'STOP 01 · FEB 2026 · MORNING MIST',
    mood: 'morning',
    islandImg: '/assets/voyage/island_gate.png',
    islandAlt: 'S. Ramanujan Gate Island · IIT Ropar',
    awardId: 'iit-pre-ai',
    sceneImg: '/assets/story-iit-preai.png',
    title: 'IIT ROPAR PRE-AI',
    subtitle: '1ST PLACE · NATIONAL',
    badge: '1ST PRIZE',
    story:
      'Team ArcLight (Rishabh Verma, Divya Verma, Deven & Sushant Kumar) chained EnhancementNet + YOLO + 2D/3D CNN for real-time underwater vision — winning 1st Place ahead of Microsoft, Google & Mastercard.',
    cutsceneGif: '/assets/3d gif/Gemini_Generated_Gif_8fe603fe8a6c9707.gif',
    cutsceneLabel: 'SPYGLASS REEL · S. RAMANUJAN GATE',
    shipTargetX: 0.68,
    captainLine: 'Steer right toward the mist to discover S. Ramanujan Gate!',
  },
  {
    id: 'storm_helm',
    pill: 'Storm Wheel',
    label: 'INTERACTIVE · 1ST-POV STORM HELM',
    mood: 'storm',
    captainLine: 'Storm ahead! Drag the wooden wheel or press A / D to steady our course!',
  },
  {
    id: 'arch_cutscene',
    pill: 'Sea Arch',
    label: 'CUTSCENE · BREAKING THROUGH',
    mood: 'sunrise',
    cutsceneGif: '/assets/3d gif/Gemini_Generated_Gif_d6bf87992a7d19cb.gif',
    cutsceneLabel: 'NATIVE 640×360 CINEMA REEL · SEA ARCH',
    captainLine: 'The storm broke! Sailing straight through the stone sea arch!',
  },
  {
    id: 'stop2',
    pill: '02 · Stack Sprint',
    label: 'STOP 02 · MAR 2026 · SUNNY COVE',
    mood: 'morning',
    islandImg: '/assets/voyage/island_cove.png',
    islandAlt: 'Stack Sprint Cove Island',
    awardId: 'stack-sprint',
    sceneImg: '/assets/story-stacksprint.png',
    title: 'STACK SPRINT 1.0',
    subtitle: '1ST PLACE · CHANDIGARH UNIVERSITY',
    badge: '1ST PRIZE',
    story:
      'Built MailIQ end-to-end under sprint pressure: Gmail OAuth, Claude Sonnet email triage extracting urgent deadlines, and PostgreSQL-guarded Twilio Voice calls — winning 1st Place.',
    shipTargetX: 0.34,
    captainLine: 'Steer left into the turquoise cove — Stack Sprint lies ahead!',
  },
  {
    id: 'stop3',
    pill: '03 · ₹15K Prize',
    label: 'STOP 03 · APR 2026 · PILLARS COVE',
    mood: 'storm',
    islandImg: '/assets/voyage/island_coins.png',
    islandAlt: 'Pillars Cove Coin Island',
    awardId: 'iit-peace',
    sceneImg: '/assets/story-peaceofcode.png',
    title: 'PEACE OF CODE ₹15K',
    subtitle: 'RUNNER-UP · IIT ROPAR',
    badge: '₹15,000',
    story:
      'Through stormy 24-hour swells, we fused 3D T1-weighted brain MRI volumes with clinical metadata — earning Runner-Up honours and ₹15,000 at IIT Ropar.',
    shipTargetX: 0.66,
    captainLine: 'Dusk swells rising — steer right toward Pillars Cove!',
  },
  {
    id: 'stop4',
    pill: '04 · SIH Winner',
    label: 'STOP 04 · 2026 · LIGHTHOUSE COVE',
    mood: 'night',
    islandImg: '/assets/voyage/island_lighthouse.png',
    islandAlt: 'Lighthouse Beacon Cove',
    awardId: 'sih-winner',
    sceneImg: '/assets/story-tekathon.png',
    title: 'INTERNAL SIH WINNER',
    subtitle: 'TEKATHON 5.0 · 6-MEMBER SQUAD',
    badge: 'SIH WINNER',
    story:
      'Our six-member squad built CapAble: live coding arenas, face proctoring, and ArcLight ML trained on 12,000+ placement records — clearing the internal Smart India Hackathon round.',
    shipTargetX: 0.35,
    captainLine: 'Follow the golden lighthouse beacon on the left horizon!',
  },
  {
    id: 'stop5',
    pill: '05 · Vibe Coding',
    label: 'STOP 05 · JUN 2026 · GOLDEN SUNRISE',
    mood: 'sunrise',
    islandImg: '/assets/voyage/island_hut.png',
    islandAlt: 'Sunrise Beach Coding Hut',
    awardId: 'vibe-coding',
    sceneImg: '/assets/story-vibecoding.png',
    title: 'VIBE CODING 2ND',
    subtitle: '2ND PLACE · NATIONAL ONLINE',
    badge: '2ND PLACE',
    story:
      'As sunrise flooded the bay, we shipped CogniFlow AI & RuleGPT — earning 2nd Place nationally with automated PSI/KS drift alerts and LangGraph workflows.',
    shipTargetX: 0.64,
    captainLine: 'Calm sunrise ahead — steer right to the beach coding hut!',
  },
  {
    id: 'credits',
    pill: 'Credits',
    label: 'FINALE · GRAND HARBOUR & CREDITS',
    mood: 'sunrise',
    awardId: 'excellence-award',
    sceneImg: '/assets/story-excellence.png',
    title: 'EXCELLENCE ACHIEVERS AWARD',
    subtitle: 'ABHYUTTHANAM · CU ACADEMIC AFFAIRS',
    badge: 'FINALE',
    story:
      'Honoured for cumulative national hackathon podiums and 10 patent filings across AI systems, computer vision, and full-stack engineering.',
    captainLine: "That's my voyage — let's build something unforgettable together!",
  },
];

const CREDITS_REEL_GIFS = [
  {
    src: '/assets/3d gif/Gemini_Generated_Gif_e91b7a8215e3b310.gif',
    caption: 'ACT I · SUNSET HARBOUR WELCOME',
  },
  {
    src: '/assets/3d gif/Gemini_Generated_Gif_8fe603fe8a6c9707.gif',
    caption: 'ACT II · SPYGLASS ON IIT ROPAR',
  },
  {
    src: '/assets/3d gif/Gemini_Generated_Gif_5a72dccca686dc3b.gif',
    caption: 'ACT III · LIGHTNING OVER THE BOW',
  },
  {
    src: '/assets/3d gif/Gemini_Generated_Gif_d6bf87992a7d19cb.gif',
    caption: 'ACT IV · THROUGH THE STONE ARCH',
  },
  {
    src: '/assets/3d gif/Gemini_Generated_Gif_e1cc9c0fc1730330.gif',
    caption: 'ACT V · GOLDEN SUNRISE HOME',
  },
];

const TURNTABLE_SPRITES = [
  { deg: 0, src: '/assets/voyage/turntable/000_bow.png' },
  { deg: 45, src: '/assets/voyage/turntable/045_bow3q.png' },
  { deg: 90, src: '/assets/voyage/turntable/090_side.png' },
  { deg: 135, src: '/assets/voyage/turntable/135_stern3q.png' },
  { deg: 180, src: '/assets/voyage/turntable/180_stern.png' },
];

const MEMORIES = [
  { id: 'iit-pre-ai', title: 'IIT Ropar 1st', src: '/assets/proof-iit-preai.jpg' },
  { id: 'stack-sprint', title: 'Stack Sprint', src: '/assets/proof-stacksprint.jpg' },
  { id: 'iit-peace', title: 'Peace ₹15K', src: '/assets/proof-peaceofcode.jpg' },
  { id: 'sih-winner', title: 'SIH Squad', src: '/assets/proof-tekathon.jpg' },
  { id: 'excellence-award', title: 'Excellence', src: '/assets/proof-excellence.jpg' },
];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function pickTurntableSprite(vx: number): { src: string; flip: boolean; bankDeg: number } {
  const speed = Math.abs(vx);
  if (speed < 0.04) {
    return { src: TURNTABLE_SPRITES[1].src, flip: vx < -0.01, bankDeg: 0 };
  }
  const flip = vx < 0;
  if (speed < 0.22) {
    return { src: TURNTABLE_SPRITES[1].src, flip, bankDeg: clamp(vx * 18, -5, 5) };
  }
  return { src: TURNTABLE_SPRITES[2].src, flip, bankDeg: clamp(vx * 22, -7, 7) };
}

export function VoyageSection({
  onInspectAward,
  onOpenContact,
}: {
  onInspectAward: (item: DossierShelfItem) => void;
  onOpenContact: () => void;
}) {
  const awardsMap = useMemo(() => {
    const m = new Map<string, DossierShelfItem>();
    DOSSIER_SHELF.forEach((d) => m.set(d.id, d));
    return m;
  }, []);

  const [stageIdx, setStageIdx] = useState(0);
  const stage = STAGES[stageIdx];
  const activeAward = stage.awardId ? awardsMap.get(stage.awardId) : undefined;

  // Player-controlled ship state (smoothly updated via rAF!)
  const [shipX, setShipX] = useState(0.32); // 0.14..0.86 across viewport width
  const [shipVx, setShipVx] = useState(0.06);
  const [spyglassOpen, setSpyglassOpen] = useState(false);
  const [discovered, setDiscovered] = useState<Record<string, boolean>>({});
  const [waveTick, setWaveTick] = useState(0);

  // Interactive 1st-POV Storm Helm Wheel mini-game state
  const [wheelDeg, setWheelDeg] = useState(0);
  const [calmMeter, setCalmMeter] = useState(0); // 0..100
  const [stormCleared, setStormCleared] = useState(false);

  // Credits reel state
  const [reelIdx, setReelIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);

  const keysRef = useRef({ left: false, right: false });
  const dragRef = useRef<{ active: boolean; lastX: number; mode: 'ship' | 'wheel' }>({
    active: false,
    lastX: 0,
    mode: 'ship',
  });
  const shipPosRef = useRef({ x: 0.32, vx: 0 });
  const wheelRef = useRef({ deg: 0, calm: 0, cleared: false });
  const sectionRef = useRef<HTMLDivElement>(null);

  // Preload crisp high-res turntable + island + POV PNGs cleanly
  useEffect(() => {
    [
      ...TURNTABLE_SPRITES.map((s) => s.src),
      '/assets/voyage/pov_helm_wheel.png',
      '/assets/voyage/pov_storm_deck_bg.jpg',
      '/assets/voyage/pov_clear_deck_bg.jpg',
      '/assets/voyage/island_gate.png',
      '/assets/voyage/island_cove.png',
      '/assets/voyage/island_coins.png',
      '/assets/voyage/island_lighthouse.png',
      '/assets/voyage/island_hut.png',
      '/assets/voyage/island_grand.png',
    ].forEach((url) => {
      const im = new Image();
      im.src = url;
    });
  }, []);

  const goToStage = useCallback((idx: number) => {
    const nextIdx = clamp(idx, 0, STAGES.length - 1);
    const next = STAGES[nextIdx];
    setStageIdx(nextIdx);
    setSpyglassOpen(false);
    // Reset player spawn opposite the new target island so sailing feels rewarding!
    if (next.shipTargetX !== undefined) {
      const spawn = next.shipTargetX > 0.5 ? 0.24 : 0.76;
      shipPosRef.current.x = spawn;
      shipPosRef.current.vx = next.shipTargetX > 0.5 ? 0.08 : -0.08;
      setShipX(spawn);
      setShipVx(shipPosRef.current.vx);
    } else if (next.id === 'harbour') {
      shipPosRef.current.x = 0.28;
      shipPosRef.current.vx = 0;
      setShipX(0.28);
      setShipVx(0);
    } else if (next.id === 'storm_helm') {
      wheelRef.current = { deg: -24, calm: 0, cleared: false };
      setWheelDeg(-24);
      setCalmMeter(0);
      setStormCleared(false);
    }
  }, []);

  // Keyboard steering (`A`/`D`, `←`/`→`) while voyage is on screen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        keysRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Smooth 60 FPS game loop (ship physics + storm wheel steering + living waves)
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setWaveTick(now / 1000);

      // Update ship physics when sailing open sea
      if (stage.shipTargetX !== undefined && !spyglassOpen) {
        const sp = shipPosRef.current;
        const accel = keysRef.current.right ? 0.95 : keysRef.current.left ? -0.95 : 0;
        sp.vx += accel * dt;
        sp.vx *= Math.pow(0.14, dt); // gentle water drag
        if (Math.abs(sp.vx) < 0.002 && accel === 0) sp.vx = 0;
        sp.x = clamp(sp.x + sp.vx * dt, 0.14, 0.86);
        setShipX(sp.x);
        setShipVx(sp.vx);

        // Auto-discover island when steering within close range!
        if (Math.abs(sp.x - stage.shipTargetX) < 0.17 && !discovered[stage.id]) {
          setDiscovered((prev) => ({ ...prev, [stage.id]: true }));
        }
      }

      // Update interactive 1st-POV Storm Helm Wheel physics
      if (stage.id === 'storm_helm' && !wheelRef.current.cleared) {
        const wr = wheelRef.current;
        const steer = keysRef.current.right ? 190 : keysRef.current.left ? -190 : 0;
        if (steer !== 0) {
          wr.deg = clamp(wr.deg + steer * dt, -180, 180);
          wr.calm = clamp(wr.calm + dt * 44, 0, 100);
          setWheelDeg(wr.deg);
          setCalmMeter(Math.round(wr.calm));
          if (wr.calm >= 100) {
            wr.cleared = true;
            setStormCleared(true);
          }
        } else {
          // Gentle wave pushback creates playful steering feel!
          wr.deg = clamp(wr.deg + Math.sin(now / 420) * 18 * dt, -180, 180);
          setWheelDeg(wr.deg);
        }
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [stage.id, stage.shipTargetX, spyglassOpen, discovered]);

  // Auto-cycle compact credits cinema reel
  useEffect(() => {
    if (stage.id !== 'credits' || !reelPlaying) return;
    const id = window.setInterval(() => {
      setReelIdx((i) => (i + 1) % CREDITS_REEL_GIFS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [stage.id, reelPlaying]);

  const steerPulse = (dir: -1 | 1) => {
    if (stage.id === 'storm_helm' && !wheelRef.current.cleared) {
      wheelRef.current.deg = clamp(wheelRef.current.deg + dir * 42, -180, 180);
      wheelRef.current.calm = clamp(wheelRef.current.calm + 24, 0, 100);
      setWheelDeg(wheelRef.current.deg);
      setCalmMeter(Math.round(wheelRef.current.calm));
      if (wheelRef.current.calm >= 100) {
        wheelRef.current.cleared = true;
        setStormCleared(true);
      }
      return;
    }
    shipPosRef.current.vx = dir * 0.42;
  };

  const skipVoyage = () => {
    const el = document.getElementById('contact');
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 64;
    window.dispatchEvent(new CustomEvent('lazy-scroll-to', { detail: { top: y } }));
  };

  const isDiscovered = stage.id === 'harbour' || Boolean(discovered[stage.id]);
  const distToIsland =
    stage.shipTargetX !== undefined ? Math.abs(shipX - stage.shipTargetX) : 0;
  const islandClarity = stage.shipTargetX === undefined
    ? 1
    : isDiscovered
    ? 1
    : clamp(1 - (distToIsland - 0.14) / 0.52, 0.22, 1);

  const shipSprite = pickTurntableSprite(shipVx);
  const shipBobY = Math.sin(waveTick * 2.1) * 7;

  // Dynamic sky & mood colors (infinite-resolution crisp CSS gradients!)
  const skyBg =
    stage.mood === 'storm'
      ? 'linear-gradient(180deg, #27323B 0%, #52616B 55%, #C9C3B8 100%)'
      : stage.mood === 'night'
      ? 'linear-gradient(180deg, #171A26 0%, #2C3147 58%, #6D625E 100%)'
      : stage.mood === 'sunrise'
      ? 'linear-gradient(180deg, #F6E6C6 0%, #F7EFE0 58%, #EDE3CE 100%)'
      : 'linear-gradient(180deg, #F6F1E7 0%, #EFE6D5 65%, #E7DBC5 100%)';

  const waveDark = stage.mood === 'night' || stage.mood === 'storm';

  return (
    <div
      ref={sectionRef}
      className="relative w-full min-h-[calc(100vh-4rem)] overflow-clip select-none flex flex-col justify-between"
      style={{ background: skyBg }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        if (dragRef.current.mode === 'wheel' && stage.id === 'storm_helm' && !wheelRef.current.cleared) {
          wheelRef.current.deg = clamp(wheelRef.current.deg + dx * 0.9, -180, 180);
          wheelRef.current.calm = clamp(wheelRef.current.calm + Math.abs(dx) * 0.35, 0, 100);
          setWheelDeg(wheelRef.current.deg);
          setCalmMeter(Math.round(wheelRef.current.calm));
          if (wheelRef.current.calm >= 100) {
            wheelRef.current.cleared = true;
            setStormCleared(true);
          }
        } else if (dragRef.current.mode === 'ship' && stage.shipTargetX !== undefined) {
          shipPosRef.current.vx = clamp(dx * 0.025, -0.55, 0.55);
          shipPosRef.current.x = clamp(shipPosRef.current.x + dx / Math.max(480, window.innerWidth), 0.14, 0.86);
          setShipX(shipPosRef.current.x);
          setShipVx(shipPosRef.current.vx);
        }
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
    >
      {/* ===================== HAND-ILLUSTRATED EXTENDED HARBOUR LANDSCAPE ===================== */}
      {stage.id === 'harbour' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          {/* 1. Painted Sunset Sky -> Golden Horizon -> Slate-Blue Sea Base */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #D5D9E4 0%, #E7D2C0 24%, #F2D8B8 46%, #8F99A8 56%, #6B7888 68%, #9AA0A6 80%, #EFE6D5 96%, #F6F1E7 100%)',
            }}
          />

          {/* 2. Illustrated Storybook Sunset Clouds, Coastal Cliffs, Gulls & Rolling Sea */}
          <svg
            viewBox="0 0 1440 760"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="harbourCloudSun" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FAF1E4" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#F0CBA3" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#C9A89B" stopOpacity="0.58" />
              </linearGradient>
              <linearGradient id="harbourSeaDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C8999" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#606E7E" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#D7C7B2" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="harbourCliffGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B8A99B" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#8B7E78" stopOpacity="0.35" />
              </linearGradient>
              <linearGradient id="harbourCreamFadeL" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.96" />
                <stop offset="32%" stopColor="#F6F1E7" stopOpacity="0.82" />
                <stop offset="56%" stopColor="#F6F1E7" stopOpacity="0.24" />
                <stop offset="76%" stopColor="#F6F1E7" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="harbourCreamFadeV" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.78" />
                <stop offset="22%" stopColor="#F6F1E7" stopOpacity="0" />
                <stop offset="76%" stopColor="#F6F1E7" stopOpacity="0" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0.92" />
              </linearGradient>
            </defs>

            {/* Layered Sunset Cloud Banks Across Full Sky */}
            <path
              d="M-40 165 Q60 112 165 138 Q265 88 380 128 Q490 105 570 148 Q640 175 560 205 L-40 205 Z"
              fill="url(#harbourCloudSun)"
            />
            <path
              d="M420 120 Q530 62 660 95 Q765 55 890 108 Q980 86 1050 132 L1050 198 L420 198 Z"
              fill="url(#harbourCloudSun)"
              opacity="0.85"
            />
            <path
              d="M920 138 Q1030 78 1155 112 Q1265 68 1390 118 Q1445 104 1480 132 L1480 218 L920 218 Z"
              fill="url(#harbourCloudSun)"
              opacity="0.9"
            />
            {/* High wispy cloud ribbons */}
            <path
              d="M680 232 Q810 196 955 224 Q1090 186 1235 228 Q1345 206 1465 232 L1465 268 L680 268 Z"
              fill="#F4DFC4"
              opacity="0.65"
            />
            <path
              d="M120 250 Q260 212 410 245 Q540 220 675 258 L675 292 L120 292 Z"
              fill="#F6E5CF"
              opacity="0.62"
            />

            {/* Distant Seabirds matching the GIF */}
            <g fill="none" stroke="#4D423D" strokeWidth="2.2" strokeLinecap="round" opacity="0.55">
              <path d="M510 158 Q522 146 534 156 Q544 146 558 158" />
              <path d="M625 184 Q634 175 643 183 Q652 175 662 184" />
              <path d="M1238 168 Q1250 155 1262 166 Q1274 154 1288 168" />
              <path d="M1315 208 Q1324 198 1333 206 Q1342 197 1352 208" />
            </g>

            {/* Faint Distant Coastal Cliffs along the Horizon */}
            <path
              d="M0 432 L0 390 Q65 370 135 384 Q205 342 295 368 Q350 385 415 410 L460 432 Z"
              fill="url(#harbourCliffGrad)"
            />
            <path
              d="M1110 432 Q1185 376 1255 360 Q1315 344 1368 378 Q1410 356 1440 368 L1440 432 Z"
              fill="url(#harbourCliffGrad)"
            />

            {/* Horizon Golden Shimmer Band */}
            <rect x="0" y="424" width="1440" height="16" fill="#F2D9B3" opacity="0.45" />

            {/* Continuous Painted Sea & Hand-Inked Swell Lines matching GIF horizon */}
            <path
              d="M0 434 Q180 426 360 436 T720 432 T1080 438 T1440 432 L1440 760 L0 760 Z"
              fill="url(#harbourSeaDeep)"
            />
            <g fill="none" stroke="#FAF2E4" strokeLinecap="round" opacity="0.34">
              <path d={`M0 462 Q${220 + Math.sin(waveTick) * 14} 452 460 464 T960 460 T1440 464`} strokeWidth="2.5" />
              <path d={`M60 498 Q${310 + Math.cos(waveTick * 0.9) * 18} 486 580 502 T1120 496 T1440 504`} strokeWidth="3" />
              <path d={`M0 546 Q${260 + Math.sin(waveTick * 0.8) * 16} 532 560 550 T1080 542 T1440 552`} strokeWidth="3.5" />
              <path d={`M120 598 Q${400 + Math.cos(waveTick * 0.7) * 16} 584 720 604 T1260 596 T1440 606`} strokeWidth="2.8" />
            </g>
            <g fill="none" stroke="#1C1817" strokeLinecap="round" opacity="0.16">
              <path d="M0 480 Q240 468 500 482 T1020 478 T1440 484" strokeWidth="1.8" />
              <path d="M0 526 Q280 512 560 528 T1120 520 T1440 530" strokeWidth="2" />
              <path d="M0 578 Q320 564 640 582 T1240 574 T1440 584" strokeWidth="2.2" />
            </g>

            {/* Warm Wooden Dock Perspective Planks Fading Softly Along Right Lower Edge */}
            <path
              d="M580 658 L1440 638 L1440 760 L540 760 Z"
              fill="#A6744C"
              opacity="0.26"
            />
            <g stroke="#4E2F1B" strokeOpacity="0.22" strokeWidth="1.8">
              <line x1="600" y1="680" x2="1440" y2="664" />
              <line x1="580" y1="708" x2="1440" y2="696" />
              <line x1="560" y1="738" x2="1440" y2="730" />
            </g>

            {/* Smooth Atmospheric Cream Dissolve on Left (for Headline), Top, & Bottom */}
            <rect x="0" y="0" width="1440" height="760" fill="url(#harbourCreamFadeL)" />
            <rect x="0" y="0" width="1440" height="760" fill="url(#harbourCreamFadeV)" />
          </svg>
        </div>
      )}

      {/* ===================== TOP HUD BAR ===================== */}
      <div className="relative z-30 mx-auto w-full max-w-7xl px-5 sm:px-10 pt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border border-[#1C1817]/20 bg-[#FAF6EE]/95 flex items-center justify-center text-[#7A1626] shadow-sm">
            <Compass className="w-4 h-4" />
          </div>
          <div className="rounded-full border border-[#1C1817]/15 bg-[#FAF6EE]/95 px-4 py-1 shadow-sm">
            <div className="font-bebas text-lg tracking-wider leading-none text-[#1C1817]">
              THE VOYAGE · INTERACTIVE
            </div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#7A1626]">
              {stage.label}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={skipVoyage}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1C1817]/25 bg-[#FAF6EE]/95 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1C1817] hover:bg-[#7A1626] hover:text-[#F6F1E7] hover:border-[#7A1626] transition-colors cursor-pointer shadow-sm"
        >
          <span>Skip voyage</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ===================== MAIN STAGE AREA ===================== */}
      <div className="relative z-20 flex-1 flex items-center justify-center w-full max-w-7xl mx-auto px-5 sm:px-10 py-6">
        {/* ---------- 0. HARBOUR PROLOGUE (Torn-Parchment Compass Banner + Blended Sunset GIF) ---------- */}
        {stage.id === 'harbour' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 w-full">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block rounded-full border border-[#7A1626]/25 bg-[#FAF6EE]/95 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A1626] shadow-sm">
                Prologue · Interactive Voyage
              </span>
              <h2 className="font-bebas text-5xl sm:text-7xl leading-[0.88] text-[#1C1817]">
                {stage.title}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#1C1817]/85 max-w-lg">
                {stage.story}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => goToStage(1)}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#FAF6EE] shadow-[0_4px_0_#1C1817] hover:translate-y-[2px] hover:shadow-[0_2px_0_#1C1817] transition-all cursor-pointer"
                >
                  <span>Board Ship &amp; Set Sail</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
                  Use A / D · ← / → · Drag
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 relative flex flex-col items-center lg:items-end justify-center lg:pr-2 xl:-mr-6">
              {/* Torn-Parchment Compass Rose Speech Banner Right Above Rishabh */}
              <div className="relative z-20 -mb-8 sm:-mb-10 w-[92%] max-w-[390px] drop-shadow-[0_12px_20px_rgba(28,24,23,0.28)]">
                <svg
                  viewBox="0 0 420 156"
                  className="w-full h-auto block"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="parchmentBannerGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#F3DCB5" />
                      <stop offset="52%" stopColor="#E6C592" />
                      <stop offset="100%" stopColor="#D7AE76" />
                    </linearGradient>
                  </defs>
                  {/* Hand-drawn torn parchment silhouette */}
                  <path
                    d="M26 22 L42 15 L64 20 L88 13 L122 18 L156 12 L195 17 L232 11 L268 17 L305 12 L344 18 L374 14 L394 24 L388 46 L396 68 L389 92 L397 116 L388 135 L356 138 L322 132 L286 140 L248 134 L212 141 L176 135 L138 140 L102 133 L64 139 L30 132 L22 112 L29 88 L20 66 L28 44 Z"
                    fill="url(#parchmentBannerGrad)"
                    stroke="#1C1817"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Subtle worn edge shading & nicks */}
                  <path
                    d="M36 28 L380 26 M34 128 L376 128"
                    stroke="#7A4F25"
                    strokeOpacity="0.25"
                    strokeWidth="1.5"
                    strokeDasharray="10 6 4 8"
                  />
                  <path
                    d="M31 54 L23 56 M29 98 L22 99 M391 58 L384 59 M393 102 L385 103"
                    stroke="#1C1817"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Crisp serif invitation copy centered inside the parchment */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 pb-2 text-center">
                  <p className="font-serif text-[14.5px] sm:text-[17px] leading-[1.28] font-medium text-[#1C1817]">
                    Hey! I am Rishabh.
                    <br />
                    Want to know my adventure?
                    <br />
                    Come&mdash;let&apos;s go on an adventure!
                  </p>
                </div>

                {/* Antique Brass Compass Rose Pinned on Bottom-Right Corner */}
                <svg
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute -bottom-5 -right-3 w-16 h-16 sm:w-[74px] sm:h-[74px] drop-shadow-[0_6px_10px_rgba(28,24,23,0.4)]"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="compassBrass" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#F6D98B" />
                      <stop offset="60%" stopColor="#C8943A" />
                      <stop offset="100%" stopColor="#7C5318" />
                    </radialGradient>
                  </defs>
                  <circle cx="50" cy="50" r="42" fill="url(#compassBrass)" stroke="#1C1817" strokeWidth="3.5" />
                  <circle cx="50" cy="50" r="33" fill="#2A1F14" fillOpacity="0.18" stroke="#1C1817" strokeWidth="2" />
                  <circle cx="50" cy="50" r="24" fill="none" stroke="#F6E6BC" strokeOpacity="0.65" strokeWidth="1.2" />
                  {/* Minor diagonal star points */}
                  <polygon points="50,50 76,24 56,50" fill="#E8C268" stroke="#1C1817" strokeWidth="1.4" />
                  <polygon points="50,50 76,76 50,56" fill="#9E6E24" stroke="#1C1817" strokeWidth="1.4" />
                  <polygon points="50,50 24,76 44,50" fill="#E8C268" stroke="#1C1817" strokeWidth="1.4" />
                  <polygon points="50,50 24,24 50,44" fill="#9E6E24" stroke="#1C1817" strokeWidth="1.4" />
                  {/* Main 4-point cardinal compass star */}
                  <polygon points="50,6 59,41 94,50 59,59 50,94 41,59 6,50 41,41" fill="url(#compassBrass)" stroke="#1C1817" strokeWidth="2.4" strokeLinejoin="round" />
                  <circle cx="50" cy="50" r="7" fill="#F6D98B" stroke="#1C1817" strokeWidth="2.2" />
                  <circle cx="50" cy="50" r="2.6" fill="#1C1817" />
                </svg>
              </div>

              {/* Soft warm sunset atmospheric glow dissolving into the extended harbour backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 w-[560px] h-[560px] rounded-full opacity-45 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(242,199,138,0.55) 0%, rgba(164,178,196,0.22) 48%, rgba(246,241,231,0) 74%)',
                }}
              />
              {/* Unboxed borderless GIF feathered smoothly across all 4 sides into the illustrated sunset sky, sea & dock */}
              <div
                className="relative w-full max-w-[500px] aspect-square"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 48% 48% at 50% 50%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.88) 60%, rgba(0,0,0,0.44) 77%, rgba(0,0,0,0.12) 90%, rgba(0,0,0,0) 100%)',
                  maskImage:
                    'radial-gradient(ellipse 48% 48% at 50% 50%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.88) 60%, rgba(0,0,0,0.44) 77%, rgba(0,0,0,0.12) 90%, rgba(0,0,0,0) 100%)',
                }}
              >
                <img
                  src="/assets/Sunset Harbor Wave Animation.gif"
                  alt="Rishabh welcoming you aboard at Sunset Harbour"
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>
          </div>
        )}

        {/* ---------- 1 & 4. COMPACT NATIVE-RES CINEMA CUTSCENE (ZERO STRETCHING BLUR!) ---------- */}
        {(stage.id === 'boarding_cutscene' || stage.id === 'arch_cutscene') && stage.cutsceneGif && (
          <div className="flex flex-col items-center gap-5 w-full max-w-2xl">
            <div className="relative w-full max-w-[640px] rounded-2xl border-[3px] border-[#1C1817] bg-[#1C1817] p-2.5 shadow-[0_28px_70px_rgba(28,24,23,0.38)]">
              <div className="flex items-center justify-between px-2 pb-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#F3B562]">
                <span className="inline-flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" />
                  {stage.cutsceneLabel}
                </span>
                <span>1:1 SHARP</span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#F6F1E7]/20 bg-[#1C1817]">
                <img
                  src={stage.cutsceneGif}
                  alt={stage.label}
                  className="w-full h-auto block aspect-video object-cover"
                />
              </div>
            </div>

            <div className="rounded-full border border-[#1C1817]/20 bg-[#FAF6EE]/95 px-5 py-2 shadow">
              <p className="font-serif italic text-sm sm:text-base text-[#7A1626] text-center">
                &ldquo;{stage.captainLine}&rdquo;
              </p>
            </div>

            <button
              type="button"
              onClick={() => goToStage(stageIdx + 1)}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-7 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#FAF6EE] shadow-[0_4px_0_#1C1817] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
            >
              <span>Continue Voyage</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ---------- 3. INTERACTIVE 1ST-POV STORM HELM WHEEL ---------- */}
        {stage.id === 'storm_helm' && (
          <div className="relative w-full h-[500px] sm:h-[560px] rounded-3xl overflow-hidden border-[3px] border-[#1C1817] shadow-[0_28px_70px_rgba(20,16,14,0.45)] flex flex-col items-center justify-between p-5">
            {/* Full-Bleed Crisp High-Res Storm / Sunlit Deck Artwork */}
            <img
              src={stormCleared ? '/assets/voyage/pov_clear_deck_bg.jpg' : '/assets/voyage/pov_storm_deck_bg.jpg'}
              alt={stormCleared ? 'Cleared sunlit ship deck' : 'Stormy 1st-POV ship deck'}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
            />
            {!stormCleared && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(108deg, transparent 0 26px, rgba(246,241,231,0.55) 26px 27px)',
                }}
              />
            )}

            {/* Top Calm Progress Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#1C1817]/30 bg-[#FAF6EE]/95 px-5 py-2 shadow-lg">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#7A1626] font-semibold">
                {stormCleared ? 'SKIES CLEARED! ✓' : `STEADY HELM · ${calmMeter}%`}
              </span>
              <div className="w-36 sm:w-48 h-2.5 rounded-full bg-[#E5DCC9] overflow-hidden border border-[#1C1817]/20">
                <div
                  className="h-full bg-[#7A1626] transition-all duration-150"
                  style={{ width: `${calmMeter}%` }}
                />
              </div>
              {!stormCleared && (
                <button
                  type="button"
                  onClick={() => {
                    wheelRef.current = { deg: 0, calm: 100, cleared: true };
                    setWheelDeg(0);
                    setCalmMeter(100);
                    setStormCleared(true);
                  }}
                  className="font-mono text-[9.5px] uppercase tracking-wider text-[#635954] hover:text-[#7A1626] underline cursor-pointer"
                >
                  Auto-steer
                </button>
              )}
            </div>

            {/* Interactive Spinning Wooden & Brass Helm Wheel */}
            <div className="relative z-10 flex flex-col items-center gap-3 mt-auto">
              {!stormCleared ? (
                <>
                  <div
                    role="slider"
                    aria-label="Ship steering wheel"
                    aria-valuenow={Math.round(wheelDeg)}
                    onPointerDown={(e) => {
                      dragRef.current = { active: true, lastX: e.clientX, mode: 'wheel' };
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    }}
                    className="w-48 h-48 sm:w-60 sm:h-60 cursor-grab active:cursor-grabbing drop-shadow-[0_18px_32px_rgba(0,0,0,0.65)] touch-none"
                    style={{
                      transform: `rotate(${wheelDeg.toFixed(1)}deg)`,
                      transition: dragRef.current.active ? 'none' : 'transform 0.08s linear',
                    }}
                  >
                    <img
                      src="/assets/voyage/pov_helm_wheel.png"
                      alt="Interactive wooden helm wheel"
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => steerPulse(-1)}
                      className="inline-flex items-center gap-1 rounded-full border-2 border-[#1C1817] bg-[#FAF6EE]/95 px-4 py-1.5 font-mono text-[10px] uppercase text-[#1C1817] hover:bg-[#F3B562] cursor-pointer shadow"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Steer Left (A)
                    </button>
                    <button
                      type="button"
                      onClick={() => steerPulse(1)}
                      className="inline-flex items-center gap-1 rounded-full border-2 border-[#1C1817] bg-[#FAF6EE]/95 px-4 py-1.5 font-mono text-[10px] uppercase text-[#1C1817] hover:bg-[#F3B562] cursor-pointer shadow"
                    >
                      Steer Right (D) <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 mb-6">
                  <span className="rounded-full border border-[#1C1817]/20 bg-[#FAF6EE]/95 px-5 py-2 font-serif italic text-base text-[#7A1626] shadow-lg">
                    &ldquo;We steered right through it — look at that sunshine!&rdquo;
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStage(stageIdx + 1)}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-7 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#FAF6EE] shadow-[0_4px_0_#1C1817] hover:translate-y-[2px] cursor-pointer"
                  >
                    <span>Sail Through Sea Arch</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---------- 2 & 5..8. PLAYABLE OPEN-SEA ISLAND DISCOVERY (Stops 01–05) ---------- */}
        {stage.shipTargetX !== undefined && (
          <div className="relative w-full h-[460px] sm:h-[520px] flex flex-col justify-between">
            {/* Distant Misty Island Revealed As You Steer Close */}
            <div
              className="absolute bottom-[18%] -translate-x-1/2 z-10 transition-all duration-300 flex flex-col items-center"
              style={{
                left: `${stage.shipTargetX * 100}%`,
                opacity: islandClarity,
                filter: islandClarity < 0.72 ? `blur(${((1 - islandClarity) * 6).toFixed(1)}px)` : 'none',
                transform: `translate(-50%, 0) scale(${(0.76 + islandClarity * 0.28).toFixed(3)})`,
              }}
            >
              {/* Stop 04 Golden Lighthouse Beam */}
              {stage.id === 'stop4' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[14%] left-1/2 w-[360px] h-40 origin-left"
                  style={{
                    transform: `rotate(${(Math.sin(waveTick * 0.9) * 24 - 12).toFixed(1)}deg)`,
                    background:
                      'radial-gradient(ellipse at 0% 50%, rgba(243,181,98,0.52) 0%, rgba(243,181,98,0) 85%)',
                    clipPath: 'polygon(0% 44%, 100% 6%, 100% 94%, 0% 56%)',
                  }}
                />
              )}

              <button
                type="button"
                onClick={() => {
                  setDiscovered((prev) => ({ ...prev, [stage.id]: true }));
                  setSpyglassOpen(true);
                }}
                className="group relative cursor-pointer focus:outline-none"
                title="Click to inspect island through spyglass"
              >
                <img
                  src={stage.islandImg}
                  alt={stage.islandAlt}
                  className="h-52 sm:h-64 w-auto object-contain drop-shadow-[0_18px_28px_rgba(28,24,23,0.22)] transition-transform group-hover:scale-105"
                />
                {isDiscovered && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full border-2 border-[#1C1817] bg-[#F3B562] px-3 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#1C1817] shadow whitespace-nowrap animate-bounce">
                    <Trophy className="w-3 h-3 text-[#7A1626]" />
                    Click · Spyglass Reveal
                  </span>
                )}
              </button>
            </div>

            {/* Interactive Steerable 10-Angle Illustrated Galleon! */}
            <div
              onPointerDown={(e) => {
                dragRef.current = { active: true, lastX: e.clientX, mode: 'ship' };
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              className="absolute bottom-[8%] -translate-x-1/2 z-20 cursor-grab active:cursor-grabbing touch-none"
              style={{
                left: `${shipX * 100}%`,
                transform: `translate(-50%, ${shipBobY.toFixed(1)}px) rotate(${shipSprite.bankDeg.toFixed(1)}deg)`,
              }}
            >
              <img
                src={shipSprite.src}
                alt="Steerable illustrated galleon"
                draggable={false}
                className="w-56 sm:w-72 md:w-80 h-auto object-contain drop-shadow-[0_22px_28px_rgba(28,24,23,0.28)] pointer-events-none"
                style={{ transform: shipSprite.flip ? 'scaleX(-1)' : 'none' }}
              />
            </div>

            {/* Top Captain Prompt + Distance Hint */}
            <div className="relative z-20 flex flex-col items-center gap-2 pt-2">
              <div className="rounded-full border border-[#1C1817]/20 bg-[#FAF6EE]/95 px-5 py-1.5 shadow-sm text-center">
                <p className="font-serif italic text-xs sm:text-sm text-[#7A1626]">
                  &ldquo;
                  {isDiscovered
                    ? `Spotted ${stage.title}! Click the island or Spyglass button to reveal.`
                    : stage.captainLine}
                  &rdquo;
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => steerPulse(-1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1C1817]/25 bg-[#FAF6EE]/95 px-3.5 py-1 font-mono text-[10px] uppercase text-[#1C1817] hover:bg-[#F3B562] cursor-pointer shadow-sm"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Sail Left
                </button>
                <button
                  type="button"
                  onClick={() => steerPulse(1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1C1817]/25 bg-[#FAF6EE]/95 px-3.5 py-1 font-mono text-[10px] uppercase text-[#1C1817] hover:bg-[#F3B562] cursor-pointer shadow-sm"
                >
                  Sail Right <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {isDiscovered && (
                  <button
                    type="button"
                    onClick={() => setSpyglassOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-4 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FAF6EE] hover:bg-[#520B17] cursor-pointer shadow"
                  >
                    <span>Open Spyglass</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Spyglass Discovery Modal Overlay (Compact Native-Res GIF + High-Res Painted Award Card!) */}
            {spyglassOpen && (
              <div className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-6">
                <div
                  className="absolute inset-0 bg-[#1C1817]/55 backdrop-blur-sm rounded-2xl"
                  onClick={() => setSpyglassOpen(false)}
                />
                <div className="relative z-10 w-full max-w-3xl rounded-2xl border-[3px] border-[#1C1817] bg-[#FAF6EE] p-5 sm:p-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)] grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-6 space-y-2.5">
                    {stage.cutsceneGif ? (
                      <div className="rounded-xl overflow-hidden border-2 border-[#1C1817] bg-[#1C1817]">
                        <img
                          src={stage.cutsceneGif}
                          alt={stage.cutsceneLabel}
                          className="w-full h-auto aspect-video object-cover"
                        />
                        <div className="px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#F3B562]">
                          {stage.cutsceneLabel}
                        </div>
                      </div>
                    ) : (
                      stage.sceneImg && (
                        <div className="rounded-xl overflow-hidden border border-[#1C1817]/15 bg-[#F6F1E7] p-3 flex items-center justify-center">
                          <img
                            src={stage.sceneImg}
                            alt={stage.title}
                            className="max-h-56 w-auto object-contain"
                          />
                        </div>
                      )
                    )}
                    {stage.cutsceneGif && stage.sceneImg && (
                      <div className="flex items-center gap-2 rounded-lg border border-[#1C1817]/12 bg-[#F6F1E7] p-2">
                        <img src={stage.sceneImg} alt={stage.title} className="h-12 w-auto object-contain" />
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[#635954]">
                          Painted Team Scene
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-6 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-full bg-[#F3B562] border border-[#1C1817] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#1C1817]">
                          {stage.badge}
                        </span>
                        <h3 className="font-bebas text-4xl leading-[0.9] text-[#1C1817] mt-1.5">
                          {stage.title}
                        </h3>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7A1626] mt-0.5">
                          {stage.subtitle}
                        </p>
                      </div>
                      {activeAward?.proofImage && (
                        <img
                          src={activeAward.proofImage}
                          alt={activeAward.title}
                          className="w-16 h-12 object-cover rounded border border-[#1C1817]/20 rotate-[3deg] shrink-0"
                        />
                      )}
                    </div>

                    <p className="text-[13.5px] leading-relaxed text-[#1C1817]/85">{stage.story}</p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {activeAward && (
                        <button
                          type="button"
                          onClick={() => onInspectAward(activeAward)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1626] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FAF6EE] hover:bg-[#520B17] cursor-pointer"
                        >
                          <span>Inspect Certificate</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSpyglassOpen(false);
                          goToStage(stageIdx + 1);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#FAF6EE] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1C1817] hover:bg-[#F3B562] cursor-pointer"
                      >
                        <span>Next Chapter</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------- 9. GRAND HARBOUR FINALE & GAME CREDITS REEL ---------- */}
        {stage.id === 'credits' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center w-full">
            {/* Compact Native-Resolution Cinema Reel (ZERO stretch blur!) */}
            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-2xl border-[3px] border-[#1C1817] bg-[#1C1817] p-2.5 shadow-[0_24px_60px_rgba(28,24,23,0.34)]">
                <div className="flex items-center justify-between px-2 pb-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#F3B562]">
                  <span className="inline-flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5" />
                    VOYAGE CREDITS REEL · {reelIdx + 1}/{CREDITS_REEL_GIFS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReelPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 text-[#FAF6EE] hover:text-[#F3B562] cursor-pointer"
                  >
                    {reelPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    {reelPlaying ? 'Pause' : 'Play'}
                  </button>
                </div>
                <div className="overflow-hidden rounded-xl border border-[#F6F1E7]/20">
                  <img
                    src={CREDITS_REEL_GIFS[reelIdx].src}
                    alt={CREDITS_REEL_GIFS[reelIdx].caption}
                    className="w-full h-auto aspect-video object-cover block"
                  />
                </div>
                <div className="flex items-center justify-between px-2 pt-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#FAF6EE]/85">
                    {CREDITS_REEL_GIFS[reelIdx].caption}
                  </span>
                  <div className="flex items-center gap-1">
                    {CREDITS_REEL_GIFS.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setReelIdx(i)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          i === reelIdx ? 'w-5 bg-[#F3B562]' : 'w-1.5 bg-[#FAF6EE]/35'
                        }`}
                        aria-label={`Show reel ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Real Ceremony Memories Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {MEMORIES.map((mem) => {
                  const match = awardsMap.get(mem.id);
                  return (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => match && onInspectAward(match)}
                      className="shrink-0 w-20 bg-[#FAF6EE] p-1 border border-[#1C1817]/15 hover:border-[#7A1626] rounded text-left cursor-pointer"
                    >
                      <img src={mem.src} alt={mem.title} className="w-full h-11 object-cover rounded-sm" />
                      <p className="font-mono text-[7.5px] uppercase text-[#1C1817] truncate mt-0.5">
                        {mem.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Excellence Award & Credits Column */}
            <div className="lg:col-span-6 rounded-2xl border-2 border-[#1C1817] bg-[#FAF6EE]/95 p-6 shadow-[0_20px_48px_rgba(28,24,23,0.16)] space-y-4">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A1626]">
                <Sparkles className="w-4 h-4 text-[#D4A148]" />
                <span>GRAND HARBOUR FINALE · ABHYUTTHANAM</span>
              </div>
              <h3 className="font-bebas text-4xl sm:text-5xl leading-[0.88] text-[#1C1817]">
                {stage.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#1C1817]/85">{stage.story}</p>

              <div className="grid grid-cols-2 gap-3 pt-1 font-mono text-[10px] border-y border-[#1C1817]/12 py-3">
                <div>
                  <span className="text-[#7A1626] block uppercase">Captain &amp; Architect</span>
                  <span className="text-[#1C1817] font-medium">Rishabh Verma</span>
                </div>
                <div>
                  <span className="text-[#7A1626] block uppercase">Team ArcLight</span>
                  <span className="text-[#1C1817] font-medium">Divya · Deven · Sushant</span>
                </div>
                <div>
                  <span className="text-[#7A1626] block uppercase">Honours</span>
                  <span className="text-[#1C1817] font-medium">5 Podiums · ₹15K Prize</span>
                </div>
                <div>
                  <span className="text-[#7A1626] block uppercase">Intellectual Property</span>
                  <span className="text-[#1C1817] font-medium">10 Patent Filings</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {activeAward && (
                  <button
                    type="button"
                    onClick={() => onInspectAward(activeAward)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1626] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FAF6EE] hover:bg-[#520B17] cursor-pointer"
                  >
                    <span>Inspect Award</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#F3B562] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1C1817] hover:bg-[#1C1817] hover:text-[#FAF6EE] transition-colors cursor-pointer"
                >
                  <span>Let&apos;s Build Together ↗</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToStage(0)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1C1817]/25 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#635954] hover:text-[#7A1626] cursor-pointer"
                >
                  Replay Voyage
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================== RAZOR-SHARP VECTOR HAND-INKED WAVES ===================== */}
      <div className="relative z-10 w-full pointer-events-none">
        {stage.id !== 'storm_helm' && (
          <svg
            viewBox="0 0 1440 120"
            className="w-full h-20 sm:h-24 -mb-1 block"
            preserveAspectRatio="none"
          >
            <path
              d={`M0 ${48 + Math.sin(waveTick * 1.1) * 5} Q 360 ${24 + Math.cos(waveTick) * 8} 720 ${50 + Math.sin(waveTick * 1.2) * 5} T 1440 ${46 + Math.cos(waveTick) * 6} L1440 120 L0 120 Z`}
              fill={waveDark ? '#32414B' : '#EAE0CC'}
              stroke="#1C1817"
              strokeWidth="2.4"
            />
            <path
              d={`M0 ${72 + Math.cos(waveTick * 1.3) * 6} Q 360 ${96 + Math.sin(waveTick * 1.1) * 6} 720 ${70 + Math.cos(waveTick) * 5} T 1440 ${74 + Math.sin(waveTick) * 6} L1440 120 L0 120 Z`}
              fill={waveDark ? '#242F37' : '#F6F1E7'}
              stroke="#1C1817"
              strokeWidth="2.4"
            />
          </svg>
        )}

        {/* Bottom Interactive Chapter Pills */}
        <div className="pointer-events-auto relative z-30 bg-[#1C1817]/90 border-t border-[#F6F1E7]/10 px-4 py-2.5 flex flex-wrap items-center justify-center gap-1.5">
          {STAGES.map((s, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToStage(idx)}
                className={`rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.11em] border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#F3B562] bg-[#7A1626] text-[#FAF6EE]'
                    : 'border-[#F6F1E7]/20 bg-[#FAF6EE]/10 text-[#FAF6EE]/80 hover:border-[#F3B562] hover:text-[#F3B562]'
                }`}
              >
                {s.pill}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

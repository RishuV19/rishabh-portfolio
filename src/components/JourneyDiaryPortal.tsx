import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, RotateCcw } from 'lucide-react';
import { DOSSIER_SHELF, type DossierShelfItem } from '../data/portfolioData';
import { CornerPaperTear, TimeRewindCompass, WebGLPaperTear } from './WebGLPaperTear';

const SKETCH_WORLD_URL =
  (import.meta as unknown as { env?: { VITE_SKETCH_WORLD_URL?: string; PROD?: boolean } }).env
    ?.VITE_SKETCH_WORLD_URL ||
  ((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD
    ? 'https://rishabh-sketch-world.vercel.app/'
    : 'http://127.0.0.1:5174/');

const HARBOUR_GIF = '/assets/Sunset Harbor Wave Animation.gif';

const MAP_BASE = '/assets/map/map.webp';
const MAP_PIN = '/assets/map/pin.webp';

const MAP_REGIONS = [
  {
    id: 'about',
    num: 'I',
    label: 'Above the Clouds',
    desc: 'Where the journey began',
    note: 'Above the clouds...',
    painted: '/assets/map/map_about_painted.webp',
    pinLeft: '26%',
    pinTop: '37%',
    tagLeft: '11%',
    tagTop: '48%',
    box: { left: '6%', top: '23%', width: '36%', height: '31%' },
  },
  {
    id: 'gallery',
    num: 'II',
    label: 'The Overlook',
    desc: 'A quiet view of what was built',
    note: 'The overlook...',
    painted: '/assets/map/map_gallery_painted.webp',
    pinLeft: '26%',
    pinTop: '75%',
    tagLeft: '12%',
    tagTop: '88%',
    box: { left: '8%', top: '59%', width: '34%', height: '34%' },
  },
  {
    id: 'contact',
    num: 'III',
    label: 'The Pier',
    desc: 'Leave a note by the water',
    note: 'Down by the pier...',
    painted: '/assets/map/map_contact_painted.webp',
    pinLeft: '74%',
    pinTop: '26%',
    tagLeft: '64%',
    tagTop: '34%',
    box: { left: '58%', top: '13%', width: '36%', height: '28%' },
  },
  {
    id: 'studio',
    num: 'IV',
    label: 'Late Night Desk',
    desc: 'Sketches that haven’t dried yet',
    note: 'Still on the desk...',
    painted: '/assets/map/map_studio_painted.webp',
    pinLeft: '72%',
    pinTop: '56%',
    tagLeft: '61%',
    tagTop: '72%',
    box: { left: '58%', top: '42%', width: '32%', height: '34%' },
  },
] as const;

const ASSETS = {
  base07:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034007_b4b15e7e-e1ed-48a2-85a0-dc5e5155e508.png&w=1024&q=85',
  base08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034013_beb9b956-06b3-4e2a-8ede-ee2f07f7683f.png&w=1024&q=85',
  base09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034016_39e9e409-1173-4e6e-bfa3-85a47ad936d7.png&w=1024&q=85',
  ink07:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034156_cea30f73-b579-446b-a409-0f2b56f21287.png&w=1024&q=85',
  ink08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034158_7717ba5f-0d0a-459b-8f22-b887d68c4832.png&w=1024&q=85',
  ink09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034200_3920ab23-51b1-4bff-852b-fddc1e3f78e4.png&w=1024&q=85',
  sheetA:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034009_57542f19-154a-4c62-84f3-b8fc1f4aa3da.png&w=1024&q=85',
  sheetB:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034011_8cbe4471-2567-4bf0-9f69-75d50e509a94.png&w=1024&q=85',
  sheet08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034015_cacc2e5b-668d-4355-ad8b-deeda9d453c8.png&w=1024&q=85',
  sheet09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034054_9e20b0d9-1ac3-4993-94e5-2eb067d44fb9.png&w=1024&q=85',
} as const;

type SheetKey = 'sheetA' | 'sheetB' | 'sheet08' | 'sheet09';
type SpreadKey = 'base07' | 'base08' | 'base09';
type InkKey = 'ink07' | 'ink08' | 'ink09';

const SPRITES = {
  magnifier: { sheet: 'sheetA' as SheetKey, x: 116, y: 22, w: 275, h: 484 },
  binder: { sheet: 'sheetB' as SheetKey, x: 550, y: 175, w: 448, h: 228 },
  banner: { sheet: 'sheetB' as SheetKey, x: 13, y: 675, w: 487, h: 174 },
  pin: { sheet: 'sheetB' as SheetKey, x: 639, y: 654, w: 130, h: 202 },
  watch: { sheet: 'sheet08' as SheetKey, x: 28, y: 22, w: 462, h: 462 },
  key: { sheet: 'sheet09' as SheetKey, x: 12, y: 32, w: 465, h: 438 },
} as const;

type SpriteName = keyof typeof SPRITES;

function spriteStyle(name: SpriteName): CSSProperties {
  const s = SPRITES[name];
  return {
    backgroundImage: `url(${ASSETS[s.sheet]})`,
    backgroundSize: `${(1024 / s.w) * 100}% ${(1024 / s.h) * 100}%`,
    backgroundPosition: `${(s.x / (1024 - s.w)) * 100}% ${(s.y / (1024 - s.h)) * 100}%`,
    backgroundRepeat: 'no-repeat',
    aspectRatio: `${s.w} / ${s.h}`,
    width: '100%',
  };
}

// Exact Casebook recreation projection constants
const BOOK_W = 900;
const BOOK_H = 605;
const POSE_CX = 528.741;
const POSE_CY = 295.829;
const POSE_S = 0.89;
const BASE_RX = 19.846;
const BASE_RY = 22.04;
const BASE_RZ = -11.131;
const PERSP_P = 1428.395;

// Magnifier rests cleanly at lower-right edge clear of Banner, Note, Polaroids & RB tab
const MAG_W = 154;
const MAG_SCALE = MAG_W / 275;
const MAG_RING_X = 137 * MAG_SCALE;
const MAG_RING_Y = 138 * MAG_SCALE;
const MAG_LENS_R = 101 * MAG_SCALE;
const MAG_ZOOM = 1.65;
const MAG_Z = 44;
const MAG_REST_U = 858;
const MAG_REST_V = 538;
const MAG_REST_ROT = -40;

const SCROLL_STEPS = 7; // 0..5 = Entries 01..06, 6 = Invite + WebGL Corner Tear

function getDocTop(el: HTMLElement): number {
  let y = 0;
  let cur: HTMLElement | null = el;
  while (cur) {
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return y;
}

const DEG = Math.PI / 180;

function projectPoint(
  u: number,
  v: number,
  z: number,
  tiltX: number,
  tiltY: number
): [number, number] {
  const x = (u - 450) * POSE_S;
  const y = (v - 302.5) * POSE_S;
  const zz = z * POSE_S;

  const ay = (BASE_RY + tiltY) * DEG;
  const x1 = x * Math.cos(ay) + zz * Math.sin(ay);
  const z1 = -x * Math.sin(ay) + zz * Math.cos(ay);

  const bx = (BASE_RX + tiltX) * DEG;
  const y2 = y * Math.cos(bx) - z1 * Math.sin(bx);
  const z2 = y * Math.sin(bx) + z1 * Math.cos(bx);

  const cz = BASE_RZ * DEG;
  const X = x1 * Math.cos(cz) - y2 * Math.sin(cz);
  const Y = x1 * Math.sin(cz) + y2 * Math.cos(cz);

  const k = PERSP_P / (PERSP_P - z2);
  return [POSE_CX + X * k, POSE_CY + Y * k];
}

function unprojectPoint(
  stageX: number,
  stageY: number,
  z: number,
  tiltX: number,
  tiltY: number
): [number, number] {
  let u = 450;
  let v = 302.5;
  for (let i = 0; i < 12; i++) {
    const [fx, fy] = projectPoint(u, v, z, tiltX, tiltY);
    const [ux, uy] = projectPoint(u + 1, v, z, tiltX, tiltY);
    const [vx, vy] = projectPoint(u, v + 1, z, tiltX, tiltY);
    const a = ux - fx;
    const b = vx - fx;
    const c = uy - fy;
    const d = vy - fy;
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-6) break;
    const ex = stageX - fx;
    const ey = stageY - fy;
    u += (d * ex - b * ey) / det;
    v += (-c * ex + a * ey) / det;
  }
  return [u, v];
}

interface DiaryEntry {
  id: string;
  awardId: string;
  banner: string;
  base: SpreadKey;
  ink: InkKey;
  title: string;
  badge: string;
  dateVenue: string;
  noteLine: string;
  cardImg: string;
  cardAlt: string;
  cardX: number;
  cardY: number;
  cardW: number;
  cardRot: number;
  photoA: string;
  photoALabel: string;
  photoAX: number;
  photoAY: number;
  photoAW: number;
  photoARot: number;
  photoB: string;
  photoBLabel: string;
  photoBX: number;
  photoBY: number;
  photoBW: number;
  photoBRot: number;
  cutout?: { sprite: SpriteName; label: string; x: number; y: number; w: number; rot: number };
  pins: Array<{ x: number; y: number; tip: string }>;
  stringClosed: boolean;
  copy1: string;
  copy2: string;
}

const ENTRIES: DiaryEntry[] = [
  {
    id: '01',
    awardId: 'iit-pre-ai',
    banner: '— Entry 01 —',
    base: 'base07',
    ink: 'ink07',
    title: 'IIT ROPAR PRE-AI',
    badge: '1ST PRIZE · NATIONAL',
    dateVenue: '6–7 Feb 2026 · SAIDE, IIT Ropar',
    noteLine: 'Team ArcLight cleared underwater haze live at S. Ramanujan Block.',
    cardImg: '/assets/story-iit-preai.png',
    cardAlt: 'Illustrated winning scene: Team ArcLight at IIT Ropar gate',
    cardX: 682,
    cardY: 148,
    cardW: 356,
    cardRot: -3.5,
    photoA: '/assets/proof-iit-preai.jpg',
    photoALabel: 'Stage Win',
    photoAX: 558,
    photoAY: 368,
    photoAW: 168,
    photoARot: -3,
    photoB: '/assets/render-arclight.jpg',
    photoBLabel: 'ArcLight AI',
    photoBX: 702,
    photoBY: 432,
    photoBW: 164,
    photoBRot: 6.5,
    pins: [
      { x: 163, y: 231, tip: 'S. Ramanujan Block · 6–7 Feb 2026' },
      { x: 96, y: 394, tip: 'Team ArcLight: Rishabh, Divya, Deven, Sushant' },
      { x: 261, y: 363, tip: 'EnhancementNet + YOLO + 2D/3D CNN' },
    ],
    stringClosed: true,
    copy1:
      'Entry 01 opens at IIT Ropar, where Team ArcLight won First Place at the Pre-AI Summit Hackathon for Social Good—clearing underwater haze and colour distortion in real time.',
    copy2:
      'Move the brass lens across both pages to reveal the hidden glowing notes.',
  },
  {
    id: '02',
    awardId: 'stack-sprint',
    banner: '— Entry 02 —',
    base: 'base08',
    ink: 'ink08',
    title: 'STACK SPRINT 1.0',
    badge: '1ST PRIZE · UNIVERSITY',
    dateVenue: 'Mar 2026 · Chandigarh University',
    noteLine: 'MailIQ reads Gmail via Gemini 2.5 Flash & calls you before deadlines.',
    cardImg: '/assets/story-stacksprint.png',
    cardAlt: 'Illustrated winning scene: lifting the Stack Sprint golden crown trophy',
    cardX: 684,
    cardY: 150,
    cardW: 350,
    cardRot: -3,
    photoA: '/assets/proof-stacksprint.jpg',
    photoALabel: 'Sprint Trophy',
    photoAX: 622,
    photoAY: 372,
    photoAW: 158,
    photoARot: -4,
    photoB: '/assets/render-mailiq.jpg',
    photoBLabel: 'MailIQ App',
    photoBX: 786,
    photoBY: 462,
    photoBW: 152,
    photoBRot: 6,
    cutout: { sprite: 'watch', label: 'Brass pocket watch', x: 522, y: 500, w: 112, rot: -10 },
    pins: [
      { x: 379, y: 283, tip: 'Gmail OAuth Thread Ingestion' },
      { x: 341, y: 440, tip: 'Gemini 2.5 Flash Deadline Extractor' },
      { x: 501, y: 408, tip: 'Twilio Voice + PG Rate Limiting' },
    ],
    stringClosed: false,
    copy1:
      'Entry 02 moves to STACK SPRINT 1.0 at Chandigarh University, lifting the crown trophy with MailIQ—Gemini 2.5 Flash triage paired with Twilio Voice alerts and PostgreSQL guards.',
    copy2:
      'Sweep the magnifying glass across the harbour spread to uncover what lies underneath.',
  },
  {
    id: '03',
    awardId: 'iit-peace',
    banner: '— Entry 03 —',
    base: 'base09',
    ink: 'ink09',
    title: 'PEACE OF CODE · ₹15K',
    badge: '2ND PRIZE · NATIONAL',
    dateVenue: '3–4 Apr 2026 · IIT Ropar (24h)',
    noteLine: 'Volumetric 3D T1 MRI Alzheimer’s classifier built in 24 hours.',
    cardImg: '/assets/story-peaceofcode.png',
    cardAlt: 'Illustrated winning scene: ₹15,000 Runner-Up cheque at IIT Ropar',
    cardX: 684,
    cardY: 150,
    cardW: 350,
    cardRot: -4,
    photoA: '/assets/proof-peaceofcode.jpg',
    photoALabel: '₹15K Cheque',
    photoAX: 622,
    photoAY: 372,
    photoAW: 158,
    photoARot: -3,
    photoB: '/assets/render-bharat.jpg',
    photoBLabel: 'Neural AI',
    photoBX: 786,
    photoBY: 462,
    photoBW: 152,
    photoBRot: 7,
    cutout: { sprite: 'key', label: 'Brass key', x: 522, y: 502, w: 112, rot: 8 },
    pins: [
      { x: 251, y: 322, tip: '3D T1-Weighted Brain MRI Scans' },
      { x: 386, y: 290, tip: 'CN / MCI / AD Multi-Class Staging' },
      { x: 51, y: 540, tip: 'Runner-Up · ₹15,000 Cash Prize' },
    ],
    stringClosed: false,
    copy1:
      'Entry 03 returns to IIT Ropar for the 24-hour Peace of Code hackathon. Fusing 3D T1-weighted MRI scans with clinical metadata earned Runner-Up honours and ₹15,000.',
    copy2:
      'Pass the glass across the timetable and tracks to reveal faint markings hidden in plain sight.',
  },
  {
    id: '04',
    awardId: 'sih-winner',
    banner: '— Entry 04 —',
    base: 'base07',
    ink: 'ink07',
    title: 'INTERNAL SIH WINNER',
    badge: 'WINNER · TEKATHON 5.0',
    dateVenue: '2026 · Chandigarh University',
    noteLine: '6-member squad won with CapAble ML career intelligence.',
    cardImg: '/assets/story-tekathon.png',
    cardAlt: 'Illustrated winning scene: 6-member squad holding TEKATHON 5.0 certificates',
    cardX: 682,
    cardY: 148,
    cardW: 356,
    cardRot: -3.5,
    photoA: '/assets/proof-tekathon.jpg',
    photoALabel: 'SIH Squad',
    photoAX: 558,
    photoAY: 368,
    photoAW: 168,
    photoARot: -4,
    photoB: '/assets/render-capable.jpg',
    photoBLabel: 'CapAble App',
    photoBX: 702,
    photoBY: 432,
    photoBW: 164,
    photoBRot: 6.5,
    pins: [
      { x: 163, y: 231, tip: 'TEKATHON 5.0 · Internal SIH 2026' },
      { x: 96, y: 394, tip: '12,000+ Hiring Records ML Model' },
      { x: 261, y: 363, tip: 'Monaco Suites + Face Proctoring' },
    ],
    stringClosed: true,
    copy1:
      'Entry 04 marks our TEKATHON 5.0 win (Internal SIH 2026). Six of us built CapAble—replacing PDF resumes with live coding suites, proctored tests, and scikit-learn scoring across 12,000+ hiring records.',
    copy2:
      'Glide the lens across the spread to check the hidden notes pinned behind the lines.',
  },
  {
    id: '05',
    awardId: 'vibe-coding',
    banner: '— Entry 05 —',
    base: 'base08',
    ink: 'ink08',
    title: 'VIBE CODING HACK',
    badge: '2ND POSITION · ONLINE',
    dateVenue: 'Jun 2026 · National Online',
    noteLine: 'CogniFlow RuleGPT turns plain English into audited JSON Logic.',
    cardImg: '/assets/story-vibecoding.png',
    cardAlt: 'Illustrated winning scene: celebrating Vibe Coding Hack win at laptop',
    cardX: 684,
    cardY: 150,
    cardW: 350,
    cardRot: -4,
    photoA: '/assets/render-cogniflow.svg',
    photoALabel: 'RuleGPT AST',
    photoAX: 622,
    photoAY: 372,
    photoAW: 158,
    photoARot: -3.5,
    photoB: '/assets/render-bharat.jpg',
    photoBLabel: 'Multi-LLM',
    photoBX: 786,
    photoBY: 462,
    photoBW: 152,
    photoBRot: 7,
    cutout: { sprite: 'watch', label: 'Brass pocket watch', x: 522, y: 500, w: 112, rot: -10 },
    pins: [
      { x: 379, y: 283, tip: 'Groq Llama 3.3 70B + Gemini' },
      { x: 341, y: 440, tip: 'PSI & KS Statistical Drift Checks' },
      { x: 501, y: 408, tip: 'Monte Carlo Risk Simulations' },
    ],
    stringClosed: false,
    copy1:
      'Entry 05 captures the online Vibe Coding Hackathon sprint, where CogniFlow AI earned 2nd Position nationally with RuleGPT JSON Logic compilation, PSI/KS drift checks, and Monte Carlo simulations.',
    copy2:
      'Sweep the lens across both pages to uncover the glowing drift traces.',
  },
  {
    id: '06',
    awardId: 'excellence-award',
    banner: '— Entry 06 —',
    base: 'base09',
    ink: 'ink09',
    title: 'EXCELLENCE AWARD',
    badge: 'UNIVERSITY HONOUR',
    dateVenue: 'May 2026 · Abhyutthanam, CU',
    noteLine: 'Honoured onstage for 5 podiums & 10 deep-tech patent filings.',
    cardImg: '/assets/story-excellence.png',
    cardAlt: 'Illustrated winning scene: Abhyutthanam Excellence Achievers Award',
    cardX: 684,
    cardY: 150,
    cardW: 350,
    cardRot: -4.5,
    photoA: '/assets/proof-excellence.jpg',
    photoALabel: 'Stage Honour',
    photoAX: 622,
    photoAY: 372,
    photoAW: 158,
    photoARot: -3,
    photoB: '/assets/render-aether.jpg',
    photoBLabel: 'Aether 3D',
    photoBX: 786,
    photoBY: 462,
    photoBW: 152,
    photoBRot: 6.5,
    cutout: { sprite: 'key', label: 'Brass key', x: 522, y: 502, w: 112, rot: 8 },
    pins: [
      { x: 251, y: 322, tip: 'Abhyutthanam Ceremony · May 2026' },
      { x: 386, y: 290, tip: '10 Deep-Tech Patent Applications' },
      { x: 51, y: 540, tip: '5× National & University Podiums' },
    ],
    stringClosed: false,
    copy1:
      'Entry 06 closes the diary at Abhyutthanam, Chandigarh University—honoured with the Excellence Achievers Award for 5 podiums, 10 patent filings, and applied AI leadership.',
    copy2:
      'Ready for what lies beyond the final page? Turn once more to explore another world.',
  },
];

function getExpectedOrigin(url: string): string {
  try {
    return new URL(url, window.location.href).origin;
  } catch {
    return window.location.origin;
  }
}

type ViewMode = 'diary' | 'closing-book' | 'invite';
type WorldPhase = 'idle' | 'entering' | 'open' | 'exiting';
type IframeStatus = 'unmounted' | 'loading' | 'ready' | 'error';

export function JourneyDiaryPortal({
  onInspectAward,
  onGoBack,
}: {
  onInspectAward: (item: DossierShelfItem) => void;
  onGoBack?: () => void;
}) {
  const awardsMap = useMemo(() => {
    const m = new Map<string, DossierShelfItem>();
    DOSSIER_SHELF.forEach((d) => m.set(d.id, d));
    return m;
  }, []);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const expectedOrigin = useMemo(() => getExpectedOrigin(SKETCH_WORLD_URL), []);

  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const compassNeedleRef = useRef<SVGGElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gifRef = useRef<HTMLImageElement>(null);
  const mapImgRef = useRef<HTMLImageElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const savedScrollYRef = useRef(0);
  const savedUrlRef = useRef('');
  const pushedHistoryRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);
  const transitionTimersRef = useRef<number[]>([]);
  const lastStepRef = useRef(-1);
  const turningRef = useRef(false);
  const desiredStepRef = useRef(0);
  const viewModeRef = useRef<ViewMode>('diary');
  const caseIdxRef = useRef(0);
  const pointerInsideRef = useRef(false);
  const leaveTimerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; id: number; type: string } | null>(null);
  const suppressClickRef = useRef(false);
  const wheelSwipeAtRef = useRef(0);

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];
  }, []);

  const scheduleTransitionTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      transitionTimersRef.current = transitionTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    transitionTimersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearTransitionTimers();
      if (leaveTimerRef.current) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [clearTransitionTimers]);

  // Unified view state on ONE continuous #F6F1E7 cream canvas
  const [viewMode, setViewMode] = useState<ViewMode>('diary');
  const [caseIdx, setCaseIdx] = useState(0);
  const [inkIdx, setInkIdx] = useState(0);
  viewModeRef.current = viewMode;
  caseIdxRef.current = caseIdx;
  const [bannerText, setBannerText] = useState(ENTRIES[0].banner);
  const [bannerFading, setBannerFading] = useState(false);
  const [copyFading, setCopyFading] = useState(false);
  const [activePin, setActivePin] = useState<number | null>(null);

  // Intro state
  const [introStarted, setIntroStarted] = useState(reducedMotion);
  const [coverOpened, setCoverOpened] = useState(reducedMotion);
  const [introDone, setIntroDone] = useState(reducedMotion);

  // Page turn state
  const [turnState, setTurnState] = useState<{
    active: boolean;
    dir: 'next' | 'prev';
    oldIdx: number;
    newIdx: number;
    flipped: boolean;
  }>({ active: false, dir: 'next', oldIdx: 0, newIdx: 0, flipped: false });
  const [itemsHidden, setItemsHidden] = useState(false);
  const [cutoutStanding, setCutoutStanding] = useState(reducedMotion);
  const [stringDrawn, setStringDrawn] = useState(reducedMotion);

  // Layout state
  const [frameScale, setFrameScale] = useState(1);
  const [isStacked, setIsStacked] = useState(false);
  const [stageWrapScale, setStageWrapScale] = useState(1);
  const stageWrapRef = useRef<HTMLDivElement>(null);

  // Physics refs
  const tiltRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
  const lensRef = useRef({
    u: MAG_REST_U,
    v: MAG_REST_V,
    vu: 0,
    vv: 0,
    r: MAG_REST_ROT,
    vr: 0,
    tu: MAG_REST_U,
    tv: MAG_REST_V,
    tr: MAG_REST_ROT,
  });

  const [renderPose, setRenderPose] = useState({
    tiltX: 0,
    tiltY: 0,
    u: MAG_REST_U,
    v: MAG_REST_V,
    r: MAG_REST_ROT,
  });

  // Invitation & 3D World state
  const [inviteHovered, setInviteHovered] = useState(false);
  const [activeDoor, setActiveDoor] = useState<string | null>(null);
  const [tearHovered, setTearHovered] = useState(false);
  const [tearStartP, setTearStartP] = useState(0.18);
  const [worldPhase, setWorldPhase] = useState<WorldPhase>('idle');
  const [iframeMounted, setIframeMounted] = useState(false);
  const [iframeStatus, setIframeStatus] = useState<IframeStatus>('unmounted');
  const [iframeKey, setIframeKey] = useState(0);

  const cur = ENTRIES[caseIdx];
  const curAward = awardsMap.get(cur.awardId);
  const isInvite = viewMode === 'invite';

  // Preload spreads, inks, sprites, artwork, hand-drawn map layers, and harbour GIF
  useEffect(() => {
    const urls = [
      ...Object.values(ASSETS),
      HARBOUR_GIF,
      MAP_PIN,
      ...MAP_REGIONS.map((r) => r.painted),
      ...ENTRIES.flatMap((e) => [e.cardImg, e.photoA, e.photoB]),
    ];
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
    const mImg = new Image();
    mImg.src = MAP_BASE;
    mapImgRef.current = mImg;
  }, []);

  // Responsive desktop frame vs stacked tablet/phone layout
  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      const vh = Math.max(window.innerHeight - 64, 460);
      const stacked = vw <= 920 || vw / vh <= 11 / 10;
      setIsStacked(stacked);
      setFrameScale(Math.min(vw / 1440, vh / 860));
      if (stacked) {
        const w = stageWrapRef.current?.getBoundingClientRect().width || vw - 40;
        setStageWrapScale(Math.min(1, Math.max(0.28, w / 1020)));
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Re-measure mobile book container whenever stacked mode mounts stageWrapRef, and ensure book is open on resize
  useEffect(() => {
    if (!isStacked) return;
    if (introStarted && !introDone) {
      setCoverOpened(true);
      setIntroDone(true);
      setCutoutStanding(true);
      setStringDrawn(true);
    }
    const el = stageWrapRef.current;
    const measure = () => {
      const w = el?.getBoundingClientRect().width || window.innerWidth - 40;
      setStageWrapScale(Math.min(1, Math.max(0.28, w / 1020)));
    };
    measure();
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isStacked, viewMode, introStarted, introDone]);

  // Smoothly scroll the outer sticky runway to a specific step (0..5 = entries, 6 = invite)
  const scrollToStep = useCallback(
    (step: number) => {
      const clamped = Math.max(0, Math.min(SCROLL_STEPS - 1, step));
      const el = sectionRef.current;
      if (!el || isStacked) return false;
      const travel = el.offsetHeight - Math.max(window.innerHeight - 64, 420);
      if (travel <= 40) return false;
      const ratio = (clamped + 0.45) / SCROLL_STEPS;
      const targetY = Math.max(0, getDocTop(el) - 64 + travel * Math.min(0.97, ratio));
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: { duration?: number }) => void } }).__lenis;
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 1.05 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return true;
    },
    [isStacked]
  );

  // Header nav links switch smoothly via the sticky scroll runway
  useEffect(() => {
    const openDiary = () => {
      if (!scrollToStep(0)) {
        setViewMode('diary');
        setItemsHidden(false);
        setTurnState((s) => ({ ...s, active: false }));
        turningRef.current = false;
      }
    };
    const openInvite = () => {
      clearTransitionTimers();
      turningRef.current = false;
      desiredStepRef.current = 6;
      lastStepRef.current = 6;
      setIntroStarted(true);
      setCoverOpened(true);
      setIntroDone(true);
      setCutoutStanding(true);
      setStringDrawn(true);
      setViewMode('invite');
      if (!iframeMounted) {
        setIframeMounted(true);
        setIframeStatus('loading');
      }
      scrollToStep(6);
    };
    window.addEventListener('open-diary-view', openDiary);
    window.addEventListener('open-world-invite', openInvite);
    return () => {
      window.removeEventListener('open-diary-view', openDiary);
      window.removeEventListener('open-world-invite', openInvite);
    };
  }, [iframeMounted, scrollToStep, clearTransitionTimers]);

  // Intro timeline when section enters viewport (observe stickyRef, NOT the 560vh outer runway!)
  useEffect(() => {
    if (reducedMotion || introStarted) return;
    const target = stickyRef.current || sectionRef.current;
    if (!target) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIntroStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [reducedMotion, introStarted]);

  useEffect(() => {
    if (reducedMotion || !introStarted || introDone) return;
    const tCover = window.setTimeout(() => setCoverOpened(true), 1750);
    const tDone = window.setTimeout(() => {
      setIntroDone(true);
      setCutoutStanding(true);
      setStringDrawn(true);
    }, 2250);
    return () => {
      window.clearTimeout(tCover);
      window.clearTimeout(tDone);
    };
  }, [reducedMotion, introStarted, introDone]);

  // Preload 3D Sketch World iframe as visitor approaches
  useEffect(() => {
    if (iframeMounted) return;
    const sec = sectionRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIframeMounted(true);
          setIframeStatus('loading');
          io.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, [iframeMounted]);

  // Strict origin- & source-validated handshake
  useEffect(() => {
    if (!iframeMounted || iframeStatus === 'ready') return;
    const onMessage = (event: MessageEvent) => {
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;
      if (event.origin !== expectedOrigin) return;
      if (event.data?.type === 'SKETCH_WORLD_READY' && event.data?.ready === true) {
        if (timeoutRef.current) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        setIframeStatus('ready');
      }
    };
    window.addEventListener('message', onMessage);
    timeoutRef.current = window.setTimeout(() => {
      setIframeStatus((prev) => (prev === 'ready' ? 'ready' : 'error'));
    }, 12000);
    return () => {
      window.removeEventListener('message', onMessage);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [iframeMounted, iframeStatus, expectedOrigin, iframeKey]);

  // Spring physics for tilt & 1.65x cyan-ink magnifier
  useEffect(() => {
    if (viewMode !== 'diary') return;
    lensRef.current.tu = MAG_REST_U;
    lensRef.current.tv = MAG_REST_V;
    lensRef.current.u = MAG_REST_U;
    lensRef.current.v = MAG_REST_V;
    lensRef.current.tr = MAG_REST_ROT;
    lensRef.current.r = MAG_REST_ROT;

    if (reducedMotion) {
      setRenderPose({ tiltX: 0, tiltY: 0, u: MAG_REST_U, v: MAG_REST_V, r: MAG_REST_ROT });
      return;
    }

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const t = tiltRef.current;
      const l = lensRef.current;

      if (!isStacked) {
        t.vx += ((t.tx - t.x) * 40 - t.vx * 11) * dt;
        t.vy += ((t.ty - t.y) * 40 - t.vy * 11) * dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
      } else {
        t.x = 0;
        t.y = 0;
      }

      l.vu += ((l.tu - l.u) * 120 - l.vu * 20) * dt;
      l.vv += ((l.tv - l.v) * 120 - l.vv * 20) * dt;
      l.u += l.vu * dt;
      l.v += l.vv * dt;

      l.vr += ((l.tr - l.r) * 80 - l.vr * 16) * dt;
      l.r += l.vr * dt;

      setRenderPose({
        tiltX: t.x,
        tiltY: t.y,
        u: l.u,
        v: l.v,
        r: l.r,
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [viewMode, isStacked, reducedMotion]);

  const applyStepTransition = useCallback(
    (step: number) => {
      desiredStepRef.current = step;
      if (turningRef.current) return;

      const curView = viewModeRef.current;
      const curIdx = caseIdxRef.current;

      // Step 6 -> Close diary smoothly into "BORED ALREADY? EXPLORE MORE." + live WebGL tear
      if (step >= ENTRIES.length) {
        if (curView === 'invite') return;
        clearTransitionTimers();
        turningRef.current = true;
        pointerInsideRef.current = false;
        lensRef.current.tu = MAG_REST_U;
        lensRef.current.tv = MAG_REST_V;
        lensRef.current.tr = MAG_REST_ROT;
        setActivePin(null);
        setItemsHidden(true);
        setViewMode('closing-book');
        if (!iframeMounted) {
          setIframeMounted(true);
          setIframeStatus('loading');
        }
        scheduleTransitionTimer(
          () => {
            setViewMode('invite');
            turningRef.current = false;
            if (desiredStepRef.current < ENTRIES.length) {
              applyStepTransition(desiredStepRef.current);
            }
          },
          reducedMotion ? 0 : 620
        );
        return;
      }

      // Scrolling back UP from invitation -> reopen diary straight to target page
      if (curView === 'invite') {
        clearTransitionTimers();
        setCaseIdx(step);
        setInkIdx(step);
        setBannerText(ENTRIES[step].banner);
        setViewMode('diary');
        setItemsHidden(false);
        setCopyFading(false);
        setBannerFading(false);
        setCutoutStanding(true);
        setStringDrawn(true);
        turningRef.current = false;
        return;
      }

      if (curView !== 'diary' || step === curIdx) return;

      const dir: 'next' | 'prev' = step > curIdx ? 'next' : 'prev';

      // Politely glide magnifier back to lower-right resting spot so it never parks over RB or DOSSIER ↗
      pointerInsideRef.current = false;
      if (leaveTimerRef.current) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      lensRef.current.tu = MAG_REST_U;
      lensRef.current.tv = MAG_REST_V;
      lensRef.current.tr = MAG_REST_ROT;

      if (reducedMotion) {
        setCaseIdx(step);
        setInkIdx(step);
        setBannerText(ENTRIES[step].banner);
        setActivePin(null);
        setCutoutStanding(true);
        setStringDrawn(true);
        return;
      }

      clearTransitionTimers();
      turningRef.current = true;
      setActivePin(null);
      setItemsHidden(true);
      setStringDrawn(false);
      setCutoutStanding(false);
      setBannerFading(true);
      setCopyFading(true);

      scheduleTransitionTimer(() => {
        setBannerText(ENTRIES[step].banner);
        setBannerFading(false);
      }, 300);

      scheduleTransitionTimer(() => {
        setTurnState({ active: true, dir, oldIdx: curIdx, newIdx: step, flipped: false });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTurnState((prev) => ({ ...prev, flipped: true }));
          });
        });
      }, 190);

      scheduleTransitionTimer(() => {
        setInkIdx(step);
      }, 190 + 420);

      scheduleTransitionTimer(() => {
        setCaseIdx(step);
        setTurnState({ active: false, dir, oldIdx: step, newIdx: step, flipped: false });
        setItemsHidden(false);
        setCopyFading(false);
      }, 190 + 820);

      scheduleTransitionTimer(() => {
        setCutoutStanding(true);
        setStringDrawn(true);
      }, 190 + 820 + 280);

      scheduleTransitionTimer(() => {
        turningRef.current = false;
        const latest = desiredStepRef.current;
        if (latest >= ENTRIES.length || latest !== caseIdxRef.current) {
          applyStepTransition(latest);
        }
      }, 190 + 820 + 360);
    },
    [iframeMounted, reducedMotion, clearTransitionTimers, scheduleTransitionTimer]
  );

  const transitionToInvite = useCallback(() => {
    if (isStacked) {
      clearTransitionTimers();
      turningRef.current = false;
      desiredStepRef.current = ENTRIES.length;
      lastStepRef.current = ENTRIES.length;
      setActivePin(null);
      setItemsHidden(false);
      setTurnState((s) => ({ ...s, active: false }));
      setViewMode('invite');
      if (!iframeMounted) {
        setIframeMounted(true);
        setIframeStatus('loading');
      }
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!scrollToStep(6)) {
      clearTransitionTimers();
      turningRef.current = false;
      setActivePin(null);
      setItemsHidden(false);
      setViewMode('invite');
    }
  }, [isStacked, iframeMounted, clearTransitionTimers, scrollToStep]);

  const reopenDiary = useCallback(() => {
    if (isStacked) {
      clearTransitionTimers();
      turningRef.current = false;
      desiredStepRef.current = 0;
      lastStepRef.current = 0;
      setCaseIdx(0);
      setInkIdx(0);
      setBannerText(ENTRIES[0].banner);
      setActivePin(null);
      setItemsHidden(false);
      setCopyFading(false);
      setBannerFading(false);
      setIntroStarted(true);
      setCoverOpened(true);
      setIntroDone(true);
      setCutoutStanding(true);
      setStringDrawn(true);
      setTurnState((s) => ({ ...s, active: false }));
      setViewMode('diary');
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!scrollToStep(0)) {
      applyStepTransition(0);
    }
  }, [isStacked, clearTransitionTimers, scrollToStep, applyStepTransition]);

  const goToCase = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(ENTRIES.length, next));
      if (isStacked) {
        if (clamped >= ENTRIES.length) {
          transitionToInvite();
          return;
        }
        clearTransitionTimers();
        turningRef.current = false;
        desiredStepRef.current = clamped;
        lastStepRef.current = clamped;
        setCaseIdx(clamped);
        setInkIdx(clamped);
        setBannerText(ENTRIES[clamped].banner);
        setActivePin(null);
        setItemsHidden(false);
        setCopyFading(false);
        setBannerFading(false);
        setIntroStarted(true);
        setCoverOpened(true);
        setIntroDone(true);
        setCutoutStanding(true);
        setStringDrawn(true);
        setTurnState((s) => ({ ...s, active: false }));
        setViewMode('diary');
        return;
      }
      if (!scrollToStep(clamped)) {
        applyStepTransition(clamped);
      }
    },
    [isStacked, clearTransitionTimers, transitionToInvite, scrollToStep, applyStepTransition]
  );

  // Drive diary pages directly off Lenis's single scroll loop (ZERO 60fps React re-renders!)
  useEffect(() => {
    if (isStacked) return;

    const updateFromScroll = () => {
      const el = sectionRef.current;
      if (!el || worldPhase !== 'idle') return;
      const rect = el.getBoundingClientRect();
      const stickyH = Math.max(window.innerHeight - 64, 420);
      const travel = Math.max(1, el.offsetHeight - stickyH);
      const p = Math.max(0, Math.min(1, (64 - rect.top) / travel));

      // Update thin burgundy hairline bar directly on DOM — zero React re-render per tick!
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${(p * 100).toFixed(2)}%`;
      }

      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 80 && !introStarted) {
        setIntroStarted(true);
      }

      const step = Math.min(SCROLL_STEPS - 1, Math.floor(p * SCROLL_STEPS));
      if (step > 0 && !introDone) {
        setIntroStarted(true);
        setCoverOpened(true);
        setIntroDone(true);
        setCutoutStanding(true);
        setStringDrawn(true);
      }
      if (step !== lastStepRef.current && (introDone || step > 0)) {
        lastStepRef.current = step;
        applyStepTransition(step);
      }
    };

    type LenisLike = { on: (e: string, cb: () => void) => void; off: (e: string, cb: () => void) => void };
    let boundLenis: LenisLike | null = null;
    const attachLenis = (inst: LenisLike | undefined) => {
      if (!inst || boundLenis === inst) return;
      if (boundLenis) boundLenis.off('scroll', updateFromScroll);
      boundLenis = inst;
      boundLenis.on('scroll', updateFromScroll);
    };

    attachLenis((window as unknown as { __lenis?: LenisLike }).__lenis);
    const onLenisReady = (ev: Event) => attachLenis((ev as CustomEvent<LenisLike>).detail);
    window.addEventListener('lenis-ready', onLenisReady);
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    window.addEventListener('resize', updateFromScroll);
    updateFromScroll();

    return () => {
      window.removeEventListener('lenis-ready', onLenisReady);
      window.removeEventListener('scroll', updateFromScroll);
      window.removeEventListener('resize', updateFromScroll);
      if (boundLenis) boundLenis.off('scroll', updateFromScroll);
    };
  }, [isStacked, worldPhase, introStarted, introDone, applyStepTransition]);

  // Keyboard shortcuts while section is in view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (worldPhase !== 'idle' || viewMode !== 'diary') return;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 120 || r.top > window.innerHeight - 120) return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'e') {
        goToCase(caseIdx + 1);
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'q') {
        goToCase(caseIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [caseIdx, goToCase, worldPhase, viewMode]);

  // Native non-passive horizontal trackpad swipe (deltaX) to turn Diary pages one at a time
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (worldPhase !== 'idle' || viewModeRef.current !== 'diary') return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.25 || Math.abs(e.deltaX) < 18) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelSwipeAtRef.current < 850) return;
      wheelSwipeAtRef.current = now;
      const dir = e.deltaX > 0 ? 1 : -1;
      const next = Math.max(0, Math.min(ENTRIES.length, caseIdxRef.current + dir));
      if (next !== caseIdxRef.current) {
        goToCase(next);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [worldPhase, goToCase]);

  const handleDiaryPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      type: e.pointerType,
    };
  };

  const handleDiaryPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    swipeStartRef.current = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const minDist = start.type === 'mouse' ? 50 : 38;
    if (Math.abs(dx) >= minDist && Math.abs(dx) > Math.abs(dy) * 1.25) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 220);
      const next = Math.max(0, Math.min(ENTRIES.length, caseIdxRef.current + (dx < 0 ? 1 : -1)));
      if (next !== caseIdxRef.current) {
        goToCase(next);
      }
    }
  };

  const openAwardIfNotSwiped = () => {
    if (suppressClickRef.current) return;
    if (curAward) onInspectAward(curAward);
  };

  const handleSectionPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
    const deg = Math.atan2(ny, nx) * (180 / Math.PI) * 0.22 - 10;
    if (compassNeedleRef.current) {
      compassNeedleRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    }

    if (viewMode !== 'diary' || isStacked) return;
    tiltRef.current.tx = -(e.clientY / window.innerHeight - 0.5) * 9;
    tiltRef.current.ty = (e.clientX / window.innerWidth - 0.5) * 11;

    const st = stageRef.current;
    if (!st || !introDone) return;
    const sr = st.getBoundingClientRect();
    const scaleX = sr.width / 1020;
    const sx = (e.clientX - sr.left) / Math.max(scaleX, 0.01);
    const sy = (e.clientY - sr.top) / Math.max(scaleX, 0.01);
    const [u, v] = unprojectPoint(sx, sy, MAG_Z, tiltRef.current.x, tiltRef.current.y);

    if (u >= 8 && u <= BOOK_W - 8 && v >= 8 && v <= BOOK_H - 8) {
      pointerInsideRef.current = true;
      if (leaveTimerRef.current) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      lensRef.current.tu = u;
      lensRef.current.tv = v;
      lensRef.current.tr = MAG_REST_ROT + ((u - 450) / 450) * 12;
    } else if (pointerInsideRef.current) {
      pointerInsideRef.current = false;
      if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = window.setTimeout(() => {
        lensRef.current.tu = MAG_REST_U;
        lensRef.current.tv = MAG_REST_V;
        lensRef.current.tr = MAG_REST_ROT;
      }, 700);
    }
  };

  const handleSectionPointerLeave = () => {
    if (reducedMotion || viewMode !== 'diary') return;
    tiltRef.current.tx = 0;
    tiltRef.current.ty = 0;
    pointerInsideRef.current = false;
    if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      lensRef.current.tu = MAG_REST_U;
      lensRef.current.tv = MAG_REST_V;
      lensRef.current.tr = MAG_REST_ROT;
    }, 700);
  };

  // Exact depth-compensated placement math
  const itemPosStyle = (
    x: number,
    y: number,
    w: number,
    h: number,
    z: number,
    rot: number,
    extraTransform = ''
  ): CSSProperties => {
    const [sx, sy] = projectPoint(x, y, 0, renderPose.tiltX, renderPose.tiltY);
    const [ux, uy] = unprojectPoint(sx, sy, z, renderPose.tiltX, renderPose.tiltY);
    return {
      position: 'absolute',
      left: ux - w / 2,
      top: uy - h / 2,
      width: w,
      height: h,
      transform: `translateZ(${z}px) rotate(${rot}deg) ${extraTransform}`,
      transformStyle: 'preserve-3d',
    };
  };

  // World enter / exit handlers (kept cleanly synced with Lenis)
  const finishClose = useCallback(() => {
    setWorldPhase('idle');
    document.body.style.overflow = '';
    const lenis = (window as unknown as {
      __lenis?: {
        resize: () => void;
        start: () => void;
        reset: () => void;
        scrollTo: (y: number, o?: { immediate?: boolean; force?: boolean }) => void;
      };
    }).__lenis;
    if (lenis) {
      lenis.resize();
      lenis.start();
      lenis.scrollTo(savedScrollYRef.current, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const triggerExit = useCallback(
    (_fromPopState = false) => {
      if (worldPhase !== 'open') return;
      pushedHistoryRef.current = false;
      if (window.location.hash === '#3d-world-open') {
        const cleanUrl =
          savedUrlRef.current || `${window.location.pathname}${window.location.search}#story`;
        window.history.replaceState(null, '', cleanUrl);
      }
      if (reducedMotion) {
        finishClose();
        return;
      }
      setWorldPhase('exiting');
    },
    [worldPhase, reducedMotion, finishClose]
  );

  useEffect(() => {
    if (worldPhase !== 'open') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerExit(false);
    };
    const onPop = () => {
      if (worldPhase === 'open') triggerExit(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onPop);
    };
  }, [worldPhase, triggerExit]);

  const triggerEnter = useCallback(
    (initialProgress = 0.2) => {
      if (worldPhase !== 'idle') return;
      if (!iframeMounted) {
        setIframeMounted(true);
        setIframeStatus('loading');
      }
      savedScrollYRef.current = window.scrollY;
      savedUrlRef.current = `${window.location.pathname}${window.location.search}${
        window.location.hash === '#3d-world-open' ? '#story' : window.location.hash
      }`;
      document.body.style.overflow = 'hidden';
      (window as unknown as { __lenis?: { stop: () => void } }).__lenis?.stop();

      if (!pushedHistoryRef.current) {
        window.history.pushState({ sketchWorldOpen: true }, '', '#3d-world-open');
        pushedHistoryRef.current = true;
      }

      if (reducedMotion) {
        setWorldPhase('open');
        return;
      }
      setTearStartP(initialProgress);
      setWorldPhase('entering');
    },
    [worldPhase, iframeMounted, reducedMotion]
  );

  const retryIframe = () => {
    setIframeStatus('loading');
    setIframeKey((k) => k + 1);
  };

  const leftBaseUrl = turnState.active
    ? ASSETS[ENTRIES[turnState.dir === 'next' ? turnState.oldIdx : turnState.newIdx].base]
    : ASSETS[cur.base];
  const rightBaseUrl = turnState.active
    ? ASSETS[ENTRIES[turnState.dir === 'next' ? turnState.newIdx : turnState.oldIdx].base]
    : ASSETS[cur.base];
  const leafFrontUrl = turnState.active
    ? ASSETS[ENTRIES[turnState.dir === 'next' ? turnState.oldIdx : turnState.newIdx].base]
    : ASSETS[cur.base];
  const leafBackUrl = turnState.active
    ? ASSETS[ENTRIES[turnState.dir === 'next' ? turnState.newIdx : turnState.oldIdx].base]
    : ASSETS[cur.base];

  const stringD =
    cur.pins.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') +
    (cur.stringClosed ? ' Z' : '');

  const binderLeftH = 138 * (SPRITES.binder.h / SPRITES.binder.w);
  const bannerH = 384 * (SPRITES.banner.h / SPRITES.banner.w);
  const binderCardH = 104 * (SPRITES.binder.h / SPRITES.binder.w);
  const pinH = 22 * (SPRITES.pin.h / SPRITES.pin.w);
  const cardH = Math.round(cur.cardW * 0.72);
  const photoAH = Math.round(cur.photoAW * 1.06);
  const photoBH = Math.round(cur.photoBW * 1.06);

  const isWorldVisible =
    worldPhase === 'open' || worldPhase === 'entering' || worldPhase === 'exiting';
  const isBlurred = worldPhase === 'entering' || worldPhase === 'exiting';

  // The interactive 3D Diary Stage (shared by desktop unified frame & stacked mobile view)
  const bookStageNode = (
    <div
      ref={stageRef}
      className={`${isStacked ? 'relative' : 'absolute'} cursor-grab active:cursor-grabbing select-none`}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={handleDiaryPointerDown}
      style={{
        left: isStacked ? 0 : 432,
        top: isStacked ? 0 : 18,
        width: 1020,
        height: 650,
        perspective: '1428.4px',
        perspectiveOrigin: '528.7px 295.8px',
        transform: isStacked ? `scale(${stageWrapScale})` : undefined,
        transformOrigin: 'top left',
        opacity: viewMode === 'closing-book' ? 0 : introStarted ? 1 : 0,
        transition:
          viewMode === 'closing-book'
            ? 'opacity 0.6s ease-in, transform 0.65s ease-in'
            : 'opacity 0.6s ease-out 0.2s',
        touchAction: 'pan-y',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <div
        className="absolute"
        style={{
          left: 72,
          top: 4,
          width: BOOK_W,
          height: BOOK_H,
          transformStyle: 'preserve-3d',
          transformOrigin: 'center center',
          transform:
            viewMode === 'closing-book'
              ? 'translate(-20px, 44px) scale(0.76) rotateZ(-8deg) rotateX(28deg) rotateY(8deg)'
              : introStarted
                ? `rotateZ(${BASE_RZ}deg) rotateX(${(BASE_RX + renderPose.tiltX).toFixed(
                    3
                  )}deg) rotateY(${(BASE_RY + renderPose.tiltY).toFixed(3)}deg) scale(${POSE_S})`
                : `translate(140px, 110px) scale(0.86) rotateZ(${BASE_RZ}deg) rotateX(${BASE_RX}deg) rotateY(${BASE_RY}deg)`,
          transition: introDone
            ? viewMode === 'closing-book'
              ? 'transform 0.65s cubic-bezier(.5,0,.8,.4)'
              : undefined
            : 'transform 1.1s cubic-bezier(.16,.8,.24,1) 0.2s',
        }}
      >
        {/* Warm natural shadow resting on the cream #F6F1E7 desk */}
        <div
          aria-hidden="true"
          className="absolute"
          style={{
            inset: '18px -6px -22px 26px',
            transform: 'translateZ(-40px)',
            background: 'rgba(64,38,20,0.3)',
            borderRadius: 18,
            filter: 'blur(26px)',
            clipPath: coverOpened ? undefined : 'inset(-60px -60px -60px 450px)',
          }}
        />

        {/* Three edge slabs for book thickness */}
        {[
          { inset: '6px -3px -7px 3px', z: -9, bg: '#3b2a1f' },
          { inset: '4px -2px -5px 2px', z: -6, bg: '#d9c8b0' },
          { inset: '2px -1px -3px 1px', z: -3, bg: '#e6d7c1' },
        ].map((slab, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="absolute"
            style={{
              inset: slab.inset,
              transform: `translateZ(${slab.z}px)`,
              background: slab.bg,
              borderRadius: 10,
              clipPath: coverOpened ? undefined : 'inset(-60px -60px -60px 450px)',
            }}
          />
        ))}

        {/* Left & Right Spread Half Pages */}
        <div
          className="absolute top-0 left-0"
          style={{
            width: 450,
            height: BOOK_H,
            borderRadius: '10px 0 0 10px',
            backgroundImage: `url(${leftBaseUrl})`,
            backgroundSize: '900px 605px',
            backgroundPosition: '0 0',
            backfaceVisibility: 'hidden',
            opacity: coverOpened ? 1 : 0,
            filter:
              turnState.active && turnState.dir === 'prev' ? 'brightness(0.72)' : 'brightness(1)',
            transition: 'filter 0.45s ease',
          }}
        />
        <div
          className="absolute top-0"
          style={{
            left: 450,
            width: 450,
            height: BOOK_H,
            borderRadius: '0 10px 10px 0',
            backgroundImage: `url(${rightBaseUrl})`,
            backgroundSize: '900px 605px',
            backgroundPosition: '-450px 0',
            backfaceVisibility: 'hidden',
            transform: introStarted ? 'translateZ(0px)' : 'translateZ(28px)',
            transition: 'transform 1.05s cubic-bezier(.6,.05,.3,1) 0.65s, filter 0.45s ease',
            filter:
              turnState.active && turnState.dir === 'next' ? 'brightness(0.72)' : 'brightness(1)',
          }}
        />

        {/* Real 3D Thick Closed Book Intro Cover */}
        {!coverOpened && (
          <div aria-hidden="true" className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
            <div
              className="absolute top-0"
              style={{
                left: 900,
                width: 37,
                height: BOOK_H,
                transformOrigin: 'left center',
                transform: 'translateZ(-9px) rotateY(-90deg)',
                background:
                  'repeating-linear-gradient(90deg, #f3e8d5 0px, #f3e8d5 1.6px, #d6c3a6 1.6px, #d6c3a6 2.5px)',
                borderRight: '4px solid #2a1a10',
              }}
            />
            <div
              className="absolute"
              style={{
                left: 450,
                top: BOOK_H,
                width: 450,
                height: 37,
                transformOrigin: 'top center',
                transform: 'translateZ(-9px) rotateX(90deg)',
                background:
                  'repeating-linear-gradient(180deg, #f3e8d5 0px, #f3e8d5 1.6px, #d6c3a6 1.6px, #d6c3a6 2.5px)',
                borderBottom: '4px solid #2a1a10',
              }}
            />
            <div
              className="absolute"
              style={{
                left: 450,
                top: -37,
                width: 450,
                height: 37,
                transformOrigin: 'bottom center',
                transform: 'translateZ(-9px) rotateX(-90deg)',
                background:
                  'repeating-linear-gradient(180deg, #f3e8d5 0px, #f3e8d5 1.6px, #d6c3a6 1.6px, #d6c3a6 2.5px)',
                borderTop: '4px solid #2a1a10',
              }}
            />
            <div
              className="absolute"
              style={{
                left: 413,
                top: -4,
                width: 37,
                height: 613,
                transformOrigin: 'right center',
                transform: 'translateZ(-9px) rotateY(90deg)',
                background: 'linear-gradient(90deg, #24170f, #3d2a1d 45%, #2b1c13)',
              }}
            />

            <div
              className="absolute"
              style={{
                left: 450,
                top: -4,
                width: 456,
                height: 613,
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                transform: introStarted
                  ? 'translateZ(2px) rotateY(-180deg)'
                  : 'translateZ(29px) rotateY(0deg)',
                transition: 'transform 1.05s cubic-bezier(.6,.05,.3,1) 0.65s',
              }}
            >
              <div
                className="absolute inset-0 flex flex-col items-center justify-center"
                style={{
                  backfaceVisibility: 'hidden',
                  borderRadius: '0 10px 10px 0',
                  background:
                    'radial-gradient(90% 70% at 30% 18%, rgba(255,220,170,.16), transparent 60%), linear-gradient(115deg, #55392a, #2c1d14 58%, #3e2a1d)',
                  boxShadow:
                    'inset 0 0 0 2px #1d130d, inset 0 0 0 16px #33231a, inset 0 0 0 17.5px #8a6640, inset 0 0 0 19px #2c1e15, inset 0 0 40px rgba(0,0,0,.35)',
                }}
              >
                <div
                  className="absolute top-0 bottom-0 left-0 w-[30px]"
                  style={{
                    background: 'linear-gradient(90deg, #1c120c, #3b2819 55%, #24180f)',
                    borderRight: '1px solid rgba(201,160,102,.35)',
                  }}
                />
                <span
                  style={{
                    marginLeft: 26,
                    fontFamily: '"Source Serif 4", Georgia, serif',
                    fontWeight: 900,
                    fontSize: 34,
                    letterSpacing: '0.08em',
                    color: '#c9a46a',
                    textShadow: '0 -1px 0 rgba(0,0,0,.55), 0 1px 0 rgba(255,225,170,.28)',
                  }}
                >
                  MY DIARY
                </span>
                <span
                  style={{
                    marginLeft: 26,
                    marginTop: 14,
                    width: 120,
                    height: 2,
                    background:
                      'linear-gradient(90deg, transparent, #c9a46a 25%, #c9a46a 75%, transparent)',
                  }}
                />
              </div>

              <div
                className="absolute inset-0"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  borderRadius: '10px 0 0 10px',
                  backgroundImage: `url(${ASSETS.base07})`,
                  backgroundSize: '900px 605px',
                  backgroundPosition: '0 0',
                }}
              />
            </div>
          </div>
        )}

        {/* Active 3D Turning Leaf */}
        {turnState.active && (
          <div
            aria-hidden="true"
            className="absolute top-0"
            style={{
              left: 450,
              width: 450,
              height: BOOK_H,
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              transform: turnState.flipped
                ? turnState.dir === 'next'
                  ? 'translateZ(20px) rotateY(-180deg)'
                  : 'translateZ(20px) rotateY(0deg)'
                : turnState.dir === 'next'
                  ? 'translateZ(1px) rotateY(0deg)'
                  : 'translateZ(1px) rotateY(-180deg)',
              transition: 'transform 0.95s cubic-bezier(.55,.05,.35,1)',
              zIndex: 35,
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                backgroundImage: `url(${leafFrontUrl})`,
                backgroundSize: '900px 605px',
                backgroundPosition: '-450px 0',
                borderRadius: '0 10px 10px 0',
                boxShadow: 'inset 8px 0 18px rgba(40,18,6,.2)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                backgroundImage: `url(${leafBackUrl})`,
                backgroundSize: '900px 605px',
                backgroundPosition: '0 0',
                borderRadius: '10px 0 0 10px',
                boxShadow: 'inset -8px 0 18px rgba(40,18,6,.2)',
              }}
            />
          </div>
        )}

        {/* Floating Props & Content Layer */}
        {coverOpened && (
          <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
            {/* Red string SVG */}
            <svg
              viewBox={`0 0 ${BOOK_W} ${BOOK_H}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{
                transform: 'translateZ(3px)',
                opacity: itemsHidden ? 0 : 1,
                transition: 'opacity 0.25s ease',
              }}
            >
              <path
                d={stringD}
                pathLength="1"
                fill="none"
                stroke="#b02a20"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: 'drop-shadow(0 2px 1.5px rgba(40,10,4,.35))',
                  strokeDasharray: 1,
                  strokeDashoffset: stringDrawn ? 0 : 1,
                  transition: 'stroke-dashoffset 0.9s cubic-bezier(.45,0,.2,1) 0.2s',
                }}
              />
            </svg>

            {/* Clickable Red Map Pins */}
            {cur.pins.map((p, i) => (
              <button
                key={`${cur.id}-pin-${i}`}
                type="button"
                onClick={() => setActivePin((prev) => (prev === i ? null : i))}
                title={p.tip}
                aria-label={p.tip}
                className="pointer-events-auto bg-transparent border-0 p-0 cursor-pointer transition-transform duration-300 hover:scale-110"
                style={{
                  ...itemPosStyle(p.x, p.y - 9, 22, pinH, 5, 0),
                  opacity: itemsHidden ? 0 : introDone ? 1 : 0,
                  transition: 'opacity 0.35s ease, transform 0.38s cubic-bezier(.3,1.5,.5,1)',
                  filter:
                    'drop-shadow(0 5px 5px rgba(40,16,4,.33)) drop-shadow(0 12px 12px rgba(40,16,4,.18))',
                }}
              >
                <div style={spriteStyle('pin')} />
                {activePin === i && (
                  <span className="absolute left-1/2 -top-8 -translate-x-1/2 whitespace-nowrap rounded px-2.5 py-1 font-mono text-[10px] font-bold text-[#faf4e8] bg-[#2c1d14] border border-[#f3b562]/80 shadow-xl z-50">
                    {p.tip}
                  </span>
                )}
              </button>
            ))}

            {/* CLEAN BLANK HAND-TORN NOTE (no colliding detective text underneath!) */}
            <div
              role="note"
              aria-label={`Field note: ${cur.noteLine}`}
              className="pointer-events-auto group"
              style={{
                ...itemPosStyle(148, 108, 256, 154, 15, -3),
                opacity: introDone ? 1 : 0,
                transition: 'opacity 0.55s ease',
              }}
            >
              <div
                className="relative w-full h-full px-6 py-5 flex flex-col justify-center transition-transform duration-500 group-hover:rotate-[1.8deg]"
                style={{
                  transformOrigin: '50% 6%',
                  background: 'linear-gradient(155deg, #f9f1e1 0%, #eddfc2 100%)',
                  clipPath:
                    'polygon(0% 3%, 11% 0%, 29% 4%, 51% 0%, 73% 3%, 91% 0%, 100% 4%, 98% 27%, 100% 64%, 97% 98%, 80% 95%, 56% 100%, 31% 96%, 9% 100%, 1% 93%, 3% 52%)',
                  boxShadow:
                    '0 6px 10px rgba(40,16,4,0.22), 0 14px 20px rgba(40,16,4,0.16), inset 0 0 0 1px rgba(90,62,36,0.28)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#e2ca96]/85 border-x border-dashed border-[#3a2618]/35"
                />
                <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#6E1423]">
                  {cur.badge}
                </span>
                <p
                  className="m-0 mt-1.5 leading-[1.1] text-[#2c1d14]"
                  style={{ fontFamily: '"Caveat", cursive', fontSize: 22, fontWeight: 700 }}
                >
                  {cur.noteLine}
                </p>
              </div>
            </div>

            {/* Persistent Left Binder Clip */}
            <div
              aria-hidden="true"
              style={{
                ...itemPosStyle(8, 423, 138, binderLeftH, 22, 90),
                opacity: introDone ? 1 : 0,
                transition: 'opacity 0.55s ease',
                filter:
                  'drop-shadow(0 5px 5px rgba(40,16,4,.33)) drop-shadow(0 14px 16px rgba(40,16,4,.18))',
              }}
            >
              <div style={spriteStyle('binder')} />
            </div>

            {/* Persistent Ribbon Banner — completely clear of magnifier! */}
            <div
              style={{
                ...itemPosStyle(236, 512, 384, bannerH, 12, 3.5),
                opacity: introDone ? 1 : 0,
                transition: 'opacity 0.55s ease',
                filter:
                  'drop-shadow(0 5px 5px rgba(40,16,4,.3)) drop-shadow(0 12px 16px rgba(40,16,4,.16))',
              }}
            >
              <div style={spriteStyle('banner')} className="relative flex items-center justify-center">
                <span
                  className="absolute whitespace-nowrap"
                  style={{
                    inset: '0 0 14% 0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: '"Caveat", cursive',
                    fontWeight: 700,
                    fontSize: 46,
                    letterSpacing: '0.01em',
                    color: '#3a2618',
                    opacity: bannerFading ? 0 : 1,
                    filter: bannerFading ? 'blur(6px)' : 'blur(0px)',
                    transition: 'opacity 0.35s ease, filter 0.35s ease',
                  }}
                >
                  {bannerText}
                </span>
              </div>
            </div>

            {/* Optional Brass Watch / Key Cut-out standing off the page */}
            {cur.cutout && (
              <div
                role="img"
                aria-label={cur.cutout.label}
                style={{
                  ...itemPosStyle(
                    cur.cutout.x,
                    cur.cutout.y,
                    cur.cutout.w,
                    cur.cutout.w * (SPRITES[cur.cutout.sprite].h / SPRITES[cur.cutout.sprite].w),
                    24,
                    cur.cutout.rot,
                    cutoutStanding ? 'rotateX(-38deg)' : 'rotateX(0deg)'
                  ),
                  transformOrigin: '50% 100%',
                  opacity: itemsHidden ? 0 : 1,
                  transition: 'opacity 0.32s ease, transform 0.8s cubic-bezier(.2,.7,.25,1)',
                  filter:
                    'drop-shadow(0 6px 6px rgba(40,16,4,.34)) drop-shadow(0 16px 16px rgba(40,16,4,.2))',
                }}
              >
                <div style={spriteStyle(cur.cutout.sprite)} />
              </div>
            )}

            {/* Main Clipped Illustrated Winning Card (covers old printed CASEBOOK cleanly!) */}
            <button
              type="button"
              onClick={openAwardIfNotSwiped}
              title={`Inspect ${cur.title}`}
              className="pointer-events-auto cursor-pointer bg-[#f8f1e4] border border-[#3b2a1f]/55 p-3 pb-2.5 text-left group flex flex-col"
              style={{
                ...itemPosStyle(cur.cardX, cur.cardY, cur.cardW, cardH, 13, cur.cardRot),
                opacity: itemsHidden ? 0 : 1,
                transform: `translateZ(${itemsHidden ? 90 : 13}px) rotate(${
                  itemsHidden ? cur.cardRot - 3 : cur.cardRot
                }deg) ${itemsHidden ? 'translateY(-24px)' : ''}`,
                transition: 'opacity 0.35s ease, transform 0.6s cubic-bezier(.2,.7,.25,1)',
                boxShadow: '0 14px 24px rgba(40,14,4,.3)',
              }}
            >
              <div className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#6E1423] mb-1 shrink-0">
                <span className="truncate">{cur.title}</span>
              </div>
              <img
                src={cur.cardImg}
                alt={cur.cardAlt}
                draggable={false}
                className="w-full flex-1 min-h-0 object-contain bg-[#f4ebda] rounded-[2px]"
              />
              <div className="flex items-center justify-between gap-2 mt-1 text-[8.5px] font-mono font-medium text-[#4a3425] shrink-0">
                <span className="truncate">{cur.dateVenue}</span>
                <span className="shrink-0 font-bold text-[#6E1423] group-hover:underline">
                  DOSSIER ↗
                </span>
              </div>
            </button>

            {/* Binder Clip cleanly above top edge of card (never blocks text!) */}
            <div
              aria-hidden="true"
              style={{
                ...itemPosStyle(
                  cur.cardX + cur.cardW * 0.08,
                  cur.cardY - cardH / 2 - 12,
                  104,
                  binderCardH,
                  24,
                  88
                ),
                opacity: itemsHidden ? 0 : 1,
                transition: 'opacity 0.32s ease',
                filter:
                  'drop-shadow(0 5px 5px rgba(40,16,4,.32)) drop-shadow(0 12px 14px rgba(40,16,4,.16))',
              }}
            >
              <div style={spriteStyle('binder')} />
            </div>

            {/* Polaroid A */}
            <button
              type="button"
              onClick={openAwardIfNotSwiped}
              aria-label={cur.photoALabel}
              className="pointer-events-auto cursor-pointer bg-[#faf4e8] border border-[#3b2a1f]/45 p-1.5 pb-2 hover:z-30 flex flex-col"
              style={{
                ...itemPosStyle(cur.photoAX, cur.photoAY, cur.photoAW, photoAH, 11, cur.photoARot),
                opacity: itemsHidden ? 0 : 1,
                transition: 'opacity 0.35s ease, transform 0.45s cubic-bezier(.2,.8,.3,1.2)',
                boxShadow: '0 10px 18px rgba(40,14,4,.3)',
              }}
            >
              <img
                src={cur.photoA}
                alt={cur.photoALabel}
                draggable={false}
                className="w-full flex-1 min-h-0 object-cover"
              />
              <span
                className="block text-center mt-1 shrink-0 leading-none text-[#3a2618]"
                style={{ fontFamily: '"Caveat", cursive', fontSize: 16, fontWeight: 700 }}
              >
                {cur.photoALabel}
              </span>
            </button>

            {/* Polaroid B */}
            <button
              type="button"
              onClick={openAwardIfNotSwiped}
              aria-label={cur.photoBLabel}
              className="pointer-events-auto cursor-pointer bg-[#faf4e8] border border-[#3b2a1f]/45 p-1.5 pb-2 hover:z-30 flex flex-col"
              style={{
                ...itemPosStyle(cur.photoBX, cur.photoBY, cur.photoBW, photoBH, 14, cur.photoBRot),
                opacity: itemsHidden ? 0 : 1,
                transition: 'opacity 0.35s ease, transform 0.45s cubic-bezier(.2,.8,.3,1.2)',
                boxShadow: '0 12px 20px rgba(40,14,4,.32)',
              }}
            >
              <img
                src={cur.photoB}
                alt={cur.photoBLabel}
                draggable={false}
                className="w-full flex-1 min-h-0 object-cover"
              />
              <span
                className="block text-center mt-1 shrink-0 leading-none text-[#3a2618]"
                style={{ fontFamily: '"Caveat", cursive', fontSize: 16, fontWeight: 700 }}
              >
                {cur.photoBLabel}
              </span>
            </button>

            {/* LB Tab */}
            <button
              type="button"
              onClick={() => goToCase(caseIdx - 1)}
              disabled={caseIdx === 0}
              aria-label="Previous entry"
              className="pointer-events-auto bg-transparent border-0 p-0 text-white cursor-pointer disabled:opacity-40 disabled:cursor-default flex flex-col items-center gap-1.5 group"
              style={{
                ...itemPosStyle(-36, 318, 64, 110, 10, 0, isStacked ? 'scale(1.5)' : ''),
                opacity: introDone ? 1 : 0,
                transition: 'opacity 0.55s ease',
              }}
            >
              <svg
                viewBox="0 0 44 68"
                className="w-[44px] h-[68px] transition-transform duration-300 group-hover:scale-110"
                style={{ filter: 'drop-shadow(0 4px 6px rgba(30,10,2,.35))' }}
              >
                <path d="M22 2 42 34 22 66 2 34Z" fill="#1C1817" stroke="#F6F1E7" strokeWidth="2.4" />
                <path
                  d="M26 22 15 34l11 12"
                  fill="none"
                  stroke="#F6F1E7"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {!isStacked && (
                <span className="w-[40px] py-[2px] rounded-[5px] bg-[#1C1817] border border-[#1C1817]/20 font-sans font-extrabold text-[12px] text-[#F6F1E7] text-center leading-tight">
                  LB
                </span>
              )}
            </button>

            {/* RB Tab (after Entry 06 closes the diary smoothly on the same cream canvas!) */}
            <button
              type="button"
              onClick={() => goToCase(caseIdx + 1)}
              aria-label={caseIdx === ENTRIES.length - 1 ? 'Finish diary and explore world' : 'Next entry'}
              className="pointer-events-auto bg-transparent border-0 p-0 text-white cursor-pointer flex flex-col items-center gap-1.5 group"
              style={{
                ...itemPosStyle(930, 276, 64, 110, 10, 0, isStacked ? 'scale(1.5)' : ''),
                opacity: introDone ? 1 : 0,
                transition: 'opacity 0.55s ease',
              }}
            >
              <svg
                viewBox="0 0 44 68"
                className="w-[44px] h-[68px] transition-transform duration-300 group-hover:scale-110"
                style={{ filter: 'drop-shadow(0 4px 6px rgba(30,10,2,.35))' }}
              >
                <path
                  d="M22 2 42 34 22 66 2 34Z"
                  fill={caseIdx === ENTRIES.length - 1 ? '#6E1423' : '#1C1817'}
                  stroke="#F6F1E7"
                  strokeWidth="2.4"
                />
                <path
                  d="M18 22l11 12-11 12"
                  fill="none"
                  stroke="#F6F1E7"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {!isStacked && (
                <span className="w-[40px] py-[2px] rounded-[5px] bg-[#1C1817] border border-[#1C1817]/20 font-sans font-extrabold text-[12px] text-[#F6F1E7] text-center leading-tight">
                  {caseIdx === ENTRIES.length - 1 ? 'GO' : 'RB'}
                </span>
              )}
            </button>

            {/* Real 1.65x Cyan-Ink Magnifying Glass — rests cleanly at far bottom-right */}
            <div
              aria-hidden="true"
              className="absolute pointer-events-none"
              style={{
                left: renderPose.u - MAG_RING_X,
                top: renderPose.v - MAG_RING_Y,
                width: MAG_W,
                transformOrigin: `${MAG_RING_X}px ${MAG_RING_Y}px`,
                transform: `translateZ(${MAG_Z}px) rotate(${renderPose.r.toFixed(2)}deg)`,
                opacity: introDone ? 1 : 0,
                transition: 'opacity 0.6s ease',
                zIndex: 42,
              }}
            >
              <div
                className="absolute rounded-full overflow-hidden"
                style={{
                  left: MAG_RING_X - MAG_LENS_R,
                  top: MAG_RING_Y - MAG_LENS_R,
                  width: MAG_LENS_R * 2,
                  height: MAG_LENS_R * 2,
                  backgroundColor: '#efe4d4',
                  transform: `rotate(${(-renderPose.r).toFixed(2)}deg)`,
                  boxShadow: 'inset 0 0 14px rgba(40,18,6,.35)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    width: BOOK_W * MAG_ZOOM,
                    height: BOOK_H * MAG_ZOOM,
                    left: MAG_LENS_R - renderPose.u * MAG_ZOOM,
                    top: MAG_LENS_R - renderPose.v * MAG_ZOOM,
                    backgroundImage: `url(${ASSETS[ENTRIES[inkIdx].ink]})`,
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                  }}
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(60% 55% at 34% 28%, rgba(255,255,255,.38), transparent 60%), radial-gradient(circle, transparent 62%, rgba(60,30,10,.28))',
                  }}
                />
              </div>
              <div
                style={{
                  ...spriteStyle('magnifier'),
                  position: 'relative',
                  filter: 'drop-shadow(0 14px 18px rgba(32,12,4,.36))',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Shared Left Harbour Plate (stays continuously mounted across Diary & Invitation — zero jump!)
  const harbourPlate = (
    <div
      className="relative w-full max-w-[440px] pt-7 pb-7 px-3 sm:px-5 transition-transform duration-700 ease-out"
      style={{
        transform: isInvite ? 'scale(1.04)' : 'scale(0.96)',
      }}
    >
      {/* Top-Left Caveat Annotation */}
      <div
        aria-hidden="true"
        className="absolute -top-1 left-2 sm:left-3 z-30 pointer-events-none select-none -rotate-[4deg]"
      >
        <span
          className="text-[22px] sm:text-[26px] leading-none text-[#5A4636]"
          style={{ fontFamily: '"Caveat", cursive', fontWeight: 700 }}
        >
          Beyond the ordinary.
        </span>
        <svg viewBox="0 0 64 26" className="w-11 h-5 ml-12 -mt-0.5 text-[#6E1423]" fill="none">
          <path d="M2 4 C20 18, 40 20, 58 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M52 10 L60 14 L54 20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Existing Sunset Harbor Wave GIF — seamless radial-soft edge fade into #F6F1E7 (zero box seam!) */}
      <div
        onMouseEnter={() => setInviteHovered(true)}
        onMouseLeave={() => setInviteHovered(false)}
        className="relative w-full aspect-square overflow-hidden bg-[#F6F1E7] transition-transform duration-700 ease-out"
        style={{
          transform: inviteHovered ? 'translateY(-4px) scale(1.015)' : 'translateY(0) scale(1)',
          WebkitMaskImage:
            'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 85%, rgba(0,0,0,0) 100%)',
          maskImage:
            'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 85%, rgba(0,0,0,0) 100%)',
        }}
      >
        <img
          ref={gifRef}
          src={HARBOUR_GIF}
          alt="Rishabh waving at Sunset Harbour"
          className="w-full h-full object-cover object-center block"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 12%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 12%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
          }}
        />
      </div>

      {/* Vintage SVG Compass Responding Subtly to Pointer (direct DOM ref = zero re-renders) */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-0 sm:-left-1 z-30 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F6F1E7] border border-[#5A4636]/40 shadow-[0_6px_14px_rgba(28,24,23,0.1)] flex items-center justify-center pointer-events-none"
      >
        <svg viewBox="0 0 80 80" className="w-full h-full p-1">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#5A4636" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
          <text x="40" y="13" textAnchor="middle" fontSize="8" fontFamily="serif" fill="#6E1423" fontWeight="700">N</text>
          <text x="40" y="73" textAnchor="middle" fontSize="7" fontFamily="serif" fill="#5A4636">S</text>
          <text x="70" y="42.5" textAnchor="middle" fontSize="7" fontFamily="serif" fill="#5A4636">E</text>
          <text x="10" y="42.5" textAnchor="middle" fontSize="7" fontFamily="serif" fill="#5A4636">W</text>
          <g
            ref={compassNeedleRef}
            style={{
              transform: 'rotate(-10deg)',
              transformOrigin: '40px 40px',
              transition: 'transform 0.35s ease-out',
            }}
          >
            <polygon points="40,16 44,40 40,44 36,40" fill="#6E1423" />
            <polygon points="40,64 44,40 40,36 36,40" fill="#5A4636" opacity="0.55" />
            <circle cx="40" cy="40" r="3" fill="#F6F1E7" stroke="#1C1817" strokeWidth="1.2" />
          </g>
        </svg>
      </div>

      {/* Bottom-Right Caveat Annotation */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-3 sm:right-5 z-30 pointer-events-none select-none -rotate-[2deg]"
      >
        <span
          className="text-[20px] sm:text-[24px] leading-none text-[#5A4636]"
          style={{ fontFamily: '"Caveat", cursive', fontWeight: 700 }}
        >
          {isInvite ? 'The journey begins here \u2192' : 'Flip through my wins \u2192'}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* ============ ONE UNIFIED STICKY SCROLL-DRIVEN #F6F1E7 CREAM EXPEDITION SECTION ============ */}
      <section
        ref={sectionRef}
        id="story"
        aria-label="Know Me More — Interactive Diary & 3D World"
        onPointerMove={handleSectionPointerMove}
        onPointerUp={handleDiaryPointerEnd}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
        onPointerLeave={() => {
          swipeStartRef.current = null;
          handleSectionPointerLeave();
        }}
        className="relative w-full border-t border-b border-[#1C1817]/[0.12] bg-[#F6F1E7] text-[#1C1817] select-none"
        style={{
          height: isStacked ? 'auto' : '560vh',
        }}
      >
        {/* Anchor alias for #3d-world */}
        <span id="3d-world" className="absolute top-0 left-0 pointer-events-none" />

        <div
          ref={stickyRef}
          className={
            isStacked
              ? 'relative w-full overflow-hidden'
              : 'sticky top-16 w-full h-[calc(100vh-4rem)] overflow-hidden'
          }
        >
        {/* Delicate Handmade Paper Texture + Subtle Registration Hairlines (shared across BOTH views!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply"
          style={{
            backgroundImage: 'url(/assets/paper-texture.webp)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.14]"
        >
          <path d="M46 30 L1394 28" stroke="#5A4636" strokeWidth="0.9" strokeDasharray="10 8" />
          <path d="M46 790 L1180 792" stroke="#5A4636" strokeWidth="0.9" strokeDasharray="10 8" />
          <path d="M36 48 H68 M52 32 V64" stroke="#6E1423" strokeWidth="1.2" />
        </svg>

        {/* ============ DESKTOP UNIFIED 1440x860 STAGE (Diary + GIF -> Book disappears -> Invitation + Auto Corner Tear!) ============ */}
        {!isStacked ? (
          <div className="relative z-10 w-full h-full">
            <div
              className="absolute left-1/2 top-1/2"
              style={{
                width: 1440,
                height: 860,
                transform: `translate(-50%, -50%) scale(${frameScale})`,
                transformOrigin: 'center center',
              }}
            >
              {/* Eyebrow & Heading (stays on left smoothly during Diary, hides on Invite where right column holds main headline) */}
              <div
                className="absolute pointer-events-none"
                style={{
                  left: 48,
                  top: 34,
                  opacity: isInvite ? 0 : 1,
                  transform: isInvite ? 'translateY(-12px)' : 'translateY(0)',
                  transition: 'opacity 0.55s ease, transform 0.55s ease',
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="h-[1px] w-7 bg-[#6E1423]/45" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6E1423]">
                    04 / Personal Diary
                  </span>
                </div>
                <h2
                  className="m-0 p-0 whitespace-nowrap"
                  style={{
                    fontFamily: '"Source Serif 4", Georgia, serif',
                    fontWeight: 900,
                    fontSize: 46,
                    lineHeight: 1,
                    letterSpacing: '0.015em',
                    color: '#1C1817',
                  }}
                >
                  KNOW ME MORE
                </h2>
              </div>

              {/* CONTINUOUS LEFT HARBOUR GIF (NEVER unmounts, NEVER jumps!) */}
              <div
                className="absolute"
                style={{
                  left: isInvite ? 94 : 44,
                  top: isInvite ? 190 : 162,
                  width: isInvite ? 470 : 380,
                  transition:
                    'left 0.85s cubic-bezier(.22,1,.36,1), top 0.85s cubic-bezier(.22,1,.36,1), width 0.85s cubic-bezier(.22,1,.36,1)',
                  zIndex: 15,
                }}
              >
                {harbourPlate}
              </div>

              {/* RIGHT HALF (STATE A): 3D INTERACTIVE DIARY */}
              {!isInvite && (
                <>
                  {bookStageNode}

                  {/* Bottom-Right Copy with generous clearance below scaled book */}
                  <div
                    aria-live="polite"
                    className="absolute"
                    style={{
                      left: 730,
                      top: 688,
                      width: 656,
                      fontSize: 15,
                      lineHeight: '21px',
                      color: '#3a2e28',
                      opacity: viewMode === 'closing-book' || copyFading ? 0 : introStarted ? 1 : 0,
                      transform: copyFading
                        ? 'translateY(-8px)'
                        : introStarted
                          ? 'translateY(0)'
                          : 'translateY(14px)',
                      filter: copyFading ? 'blur(4px)' : 'blur(0px)',
                      transition:
                        'opacity 0.5s ease, transform 0.6s cubic-bezier(.2,.7,.2,1), filter 0.35s ease',
                    }}
                  >
                    <p className="m-0 font-medium">{cur.copy1}</p>
                    <div className="flex items-center justify-between gap-4 mt-2.5">
                      <p className="m-0 font-serif italic text-[14.5px] text-[#635954]">{cur.copy2}</p>
                      {curAward && (
                        <button
                          type="button"
                          onClick={() => onInspectAward(curAward)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#6E1423]/40 bg-[#F6F1E7] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E1423] hover:bg-[#6E1423] hover:text-[#F6F1E7] transition-colors cursor-pointer shrink-0"
                        >
                          <span>Dossier</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Bottom-Left Controls matched cleanly to Cream + Burgundy aesthetic */}
                  <nav
                    aria-label="Diary controls"
                    className="absolute flex items-center"
                    style={{
                      left: 56,
                      top: 726,
                      opacity: viewMode === 'closing-book' ? 0 : introStarted ? 1 : 0,
                      transition: 'opacity 0.7s ease 0.6s',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => goToCase(caseIdx + 1)}
                      className="flex items-center bg-transparent border-0 p-1 cursor-pointer group"
                    >
                      <svg
                        viewBox="0 0 42 42"
                        width="40"
                        height="40"
                        className="transition-transform duration-300 group-hover:scale-110"
                      >
                        <path
                          d="M15 3h12v12h12v12H27v12H15V27H3V15h12z"
                          fill="#1C1817"
                          stroke="#1C1817"
                          strokeWidth="1"
                        />
                        <polygon points="21,6 18,12 24,12" fill="#F6F1E7" />
                        <polygon points="21,36 18,30 24,30" fill="#F6F1E7" />
                        <polygon points="6,21 12,18 12,24" fill="#F6F1E7" />
                        <polygon points="36,21 30,18 30,24" fill="#F6F1E7" />
                      </svg>
                      <div className="ml-4 text-left text-[#1C1817]">
                        <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#635954]">
                          {caseIdx === ENTRIES.length - 1
                            ? 'Finish Diary &'
                            : `Next (${caseIdx + 1}/6)`}
                        </span>
                        <span className="block font-bebas text-[28px] leading-none tracking-[0.03em] text-[#6E1423]">
                          {caseIdx === ENTRIES.length - 1 ? 'Explore' : `Entry ${cur.id}`}
                        </span>
                      </div>
                    </button>

                    <span aria-hidden="true" className="w-[1px] h-[38px] bg-[#1C1817]/[0.18] mx-6" />

                    <button
                      type="button"
                      onClick={() => (caseIdx > 0 ? goToCase(caseIdx - 1) : onGoBack?.())}
                      className="flex items-center bg-transparent border-0 p-1 cursor-pointer group"
                    >
                      <svg
                        viewBox="0 0 42 42"
                        width="38"
                        height="38"
                        className="transition-transform duration-300 group-hover:scale-110"
                      >
                        <circle cx="21" cy="21" r="18.5" fill="none" stroke="#6E1423" strokeWidth="2.8" />
                        <text
                          x="21"
                          y="28"
                          textAnchor="middle"
                          fill="#6E1423"
                          style={{
                            fontFamily: '"Source Serif 4", Georgia, serif',
                            fontWeight: 900,
                            fontSize: 20,
                          }}
                        >
                          B
                        </text>
                      </svg>
                      <div className="ml-3 text-left text-[#1C1817]">
                        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#635954]">
                          Go
                        </span>
                        <span className="block font-bebas text-[24px] leading-none">
                          Back
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={transitionToInvite}
                      className="ml-7 inline-flex items-center gap-1.5 rounded-full border border-[#6E1423]/40 bg-[#F6F1E7] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-[#6E1423] hover:bg-[#6E1423] hover:text-[#F6F1E7] transition-colors cursor-pointer"
                    >
                      <span>Skip to Adventure</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </nav>
                </>
              )}

              {/* RIGHT HALF (STATE B): AFTER ENTRY 06 — INTERACTIVE HAND-DRAWN 3D WORLD MAP + LEGEND */}
              {isInvite && (
                <div
                  className="absolute space-y-5"
                  style={{ left: 612, top: 88, width: 774 }}
                >
                  {/* Eyebrow + Live Preload Status Dot */}
                  <div className="flex items-center justify-between gap-4 pr-8">
                    <div className="flex items-center gap-3">
                      <span className="h-[1px] w-8 bg-[#6E1423]/45" />
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6E1423]">
                        Beyond the Portfolio
                      </span>
                    </div>
                    {iframeStatus === 'error' ? (
                      <button
                        type="button"
                        onClick={retryIframe}
                        className="inline-flex items-center gap-2 rounded-full border border-[#6E1423]/40 bg-[#FAF6EE] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#6E1423] hover:bg-[#6E1423] hover:text-[#FAF6EE] transition-colors cursor-pointer"
                      >
                        <span className="h-2 w-2 rounded-full bg-current" />
                        <span>Click to Retry</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#5A4636]/25 bg-[#FAF6EE] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5A4636]">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            iframeStatus === 'ready'
                              ? 'bg-emerald-600'
                              : 'bg-amber-500 animate-pulse'
                          }`}
                        />
                        {iframeStatus === 'ready' ? 'World Ready' : 'Warming Up'}
                      </span>
                    )}
                  </div>

                  {/* Headline */}
                  <h2 className="font-bebas text-[66px] leading-[0.86] text-[#1C1817]">
                    Bored already?{' '}
                    <span className="text-[#6E1423]">Explore more.</span>
                  </h2>

                  {/* Two-Column Composition: Interactive World Map Card | Legend + Ledger + CTA */}
                  <div className="flex items-start gap-7">
                    {/* Taped Cartographer's Hand-Drawn Map Plate */}
                    <div
                      className="relative shrink-0 bg-[#FAF6EE] border border-[#3B2A1E]/25 p-3 shadow-[0_14px_30px_rgba(40,22,10,0.12)] -rotate-[1.2deg] transition-transform duration-500 hover:rotate-0"
                      style={{ width: 356, aspectRatio: '1351 / 1290' }}
                    >
                      {/* Masking tape strips holding the map */}
                      <span
                        aria-hidden="true"
                        className="absolute -top-2.5 left-10 w-14 h-4 bg-[#e2ca96]/85 border-x border-dashed border-[#3a2618]/30 -rotate-[4deg] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -top-2.5 right-10 w-14 h-4 bg-[#e2ca96]/85 border-x border-dashed border-[#3a2618]/30 rotate-[5deg] z-20"
                      />

                      <div className="relative w-full h-full border border-[#5A4636]/[0.18] bg-[#f7f1e3] overflow-hidden">
                        {/* Base monochrome hand-drawn corridor map blended cleanly into parchment */}
                        <img
                          src={MAP_BASE}
                          alt="Hand-drawn map of the 3D Sketch World"
                          className="w-full h-full object-contain mix-blend-multiply pointer-events-none select-none"
                        />

                        {/* All 4 watercolor layers gently tinted by default (0.48) so the atlas feels lush immediately; active pops to 1.0 */}
                        {MAP_REGIONS.map((reg) => {
                          const isActive = activeDoor === reg.id;
                          return (
                            <img
                              key={reg.id}
                              src={reg.painted}
                              alt=""
                              aria-hidden="true"
                              className="absolute inset-0 w-full h-full object-contain mix-blend-multiply pointer-events-none transition-opacity duration-500"
                              style={{
                                opacity: !activeDoor ? 0.52 : isActive ? 1 : 0.22,
                              }}
                            />
                          );
                        })}

                        {/* Subtle hand-drawn dotted expedition trail + sepia compass watermark inside corridor */}
                        <svg
                          viewBox="0 0 100 95"
                          fill="none"
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
                        >
                          {/* Subtle parchment grid ticks */}
                          <line x1="6" y1="50" x2="10" y2="50" stroke="#5A4636" strokeWidth="0.35" opacity="0.5" />
                          <line x1="90" y1="50" x2="94" y2="50" stroke="#5A4636" strokeWidth="0.35" opacity="0.5" />
                          {/* Dotted route threading from entrance up the corridor toward infinity doors */}
                          <path
                            d="M 50 86 C 50 74, 48 64, 50 54 C 52 44, 48 34, 50 18"
                            stroke="#6E1423"
                            strokeWidth="0.7"
                            strokeDasharray="1.8 1.8"
                            opacity="0.55"
                          />
                          {/* Branch ticks into each of the 4 rooms */}
                          <path d="M 48 38 L 36 38" stroke="#6E1423" strokeWidth="0.55" strokeDasharray="1.2 1.4" opacity="0.45" />
                          <path d="M 49 69 L 36 69" stroke="#6E1423" strokeWidth="0.55" strokeDasharray="1.2 1.4" opacity="0.45" />
                          <path d="M 51 27 L 64 27" stroke="#6E1423" strokeWidth="0.55" strokeDasharray="1.2 1.4" opacity="0.45" />
                          <path d="M 51 54 L 62 54" stroke="#6E1423" strokeWidth="0.55" strokeDasharray="1.2 1.4" opacity="0.45" />
                          {/* Tiny sepia compass rose bottom-right */}
                          <g transform="translate(86 84)" stroke="#5A4636" strokeWidth="0.4" opacity="0.48">
                            <circle cx="0" cy="0" r="5" />
                            <polygon points="0,-4.5 1,-1 4.5,0 1,1 0,4.5 -1,1 -4.5,0 -1,-1" fill="#6E1423" fillOpacity="0.28" />
                          </g>
                        </svg>

                        {/* Delicate Caveat handwritten landmark tags directly on the map */}
                        {MAP_REGIONS.map((reg) => {
                          const isActive = activeDoor === reg.id;
                          return (
                            <span
                              key={`tag-${reg.id}`}
                              aria-hidden="true"
                              className="absolute pointer-events-none select-none transition-all duration-300"
                              style={{
                                left: reg.tagLeft,
                                top: reg.tagTop,
                                fontFamily: '"Caveat", cursive',
                                fontWeight: 700,
                                fontSize: 13.5,
                                lineHeight: 1,
                                color: isActive ? '#6E1423' : '#4a382b',
                                opacity: !activeDoor ? 0.86 : isActive ? 1 : 0.4,
                                transform: isActive ? 'scale(1.08)' : 'scale(1)',
                              }}
                            >
                              {reg.label}
                            </span>
                          );
                        })}

                        {/* Subtle "Start ↑" marker inside bottom corridor with crisp parchment backing */}
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 bottom-[13%] -translate-x-1/2 pointer-events-none font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-[#6E1423] bg-[#f7f1e3]/90 px-1.5 py-[1px] rounded-sm whitespace-nowrap"
                        >
                          Start ↑
                        </span>

                        {/* Clean clickable landmark hotspots (ring only on hover — no dot covering artwork!) */}
                        {MAP_REGIONS.map((reg) => {
                          const isActive = activeDoor === reg.id;
                          return (
                            <button
                              key={reg.id}
                              type="button"
                              aria-label={`${reg.label}: ${reg.desc}`}
                              onClick={() => triggerEnter(0.2)}
                              onMouseEnter={() => {
                                setActiveDoor(reg.id);
                                setInviteHovered(true);
                              }}
                              onMouseLeave={() => {
                                setActiveDoor(null);
                                setInviteHovered(false);
                              }}
                              className="absolute bg-transparent border-0 p-0 cursor-pointer focus:outline-none z-10 rounded-xl transition-all duration-300"
                              style={{
                                ...reg.box,
                                boxShadow: isActive
                                  ? 'inset 0 0 0 1.5px rgba(110,20,35,0.45), 0 0 18px rgba(110,20,35,0.1)'
                                  : 'none',
                              }}
                            />
                          );
                        })}

                        {/* Gliding hand-drawn red-pencil map pin */}
                        {(() => {
                          const target =
                            MAP_REGIONS.find((r) => r.id === activeDoor) || MAP_REGIONS[0];
                          return (
                            <img
                              src={MAP_PIN}
                              alt=""
                              aria-hidden="true"
                              className="absolute w-6 h-auto pointer-events-none z-20 drop-shadow-[2px_4px_4px_rgba(40,14,10,0.35)]"
                              style={{
                                left: target.pinLeft,
                                top: target.pinTop,
                                transform: 'translate(-45%, -88%)',
                                transition:
                                  'left 0.45s cubic-bezier(.22,1,.36,1), top 0.45s cubic-bezier(.22,1,.36,1)',
                              }}
                            />
                          );
                        })()}

                        {/* Tiny corner cartographer caption */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1.5 right-2 font-mono text-[8px] uppercase tracking-[0.16em] text-[#5A4636]/75"
                        >
                          Sketch World Atlas
                        </span>
                      </div>

                      {/* Live handwritten field note under map */}
                      <p
                        className="m-0 mt-2 text-center text-[19px] leading-none text-[#6E1423]"
                        style={{ fontFamily: '"Caveat", cursive', fontWeight: 700 }}
                      >
                        {activeDoor
                          ? `“${MAP_REGIONS.find((r) => r.id === activeDoor)?.note}”`
                          : 'Hover a landmark to paint it →'}
                      </p>
                    </div>

                    {/* Spoiler-free Editorial Invitation beside Atlas Map */}
                    <div className="flex-1 min-w-0 space-y-4 pt-1">
                      <p className="font-serif italic text-[19px] leading-relaxed text-[#5A4636]">
                        Not everything fits on a flat page. Pick a place — or tear the corner and wander.
                      </p>

                      {/* 4 Mysterious Chapter Whispers (no UI spoilers!) */}
                      <ul className="m-0 p-0 list-none divide-y divide-[#1C1817]/10 border-y border-[#1C1817]/[0.14]">
                        {MAP_REGIONS.map((reg) => {
                          const isActive = activeDoor === reg.id;
                          return (
                            <li key={reg.id}>
                              <button
                                type="button"
                                onClick={() => triggerEnter(0.2)}
                                onMouseEnter={() => {
                                  setActiveDoor(reg.id);
                                  setInviteHovered(true);
                                }}
                                onMouseLeave={() => {
                                  setActiveDoor(null);
                                  setInviteHovered(false);
                                }}
                                className={`w-full flex items-center justify-between gap-3 py-2.5 px-2 text-left transition-colors cursor-pointer bg-transparent border-0 ${
                                  isActive
                                    ? 'bg-[#FAF6EE]/85 text-[#6E1423]'
                                    : 'text-[#1C1817]'
                                }`}
                              >
                                <span className="min-w-0">
                                  <span className="flex items-center gap-2.5">
                                    <span className="font-serif italic text-[13px] w-4 text-[#6E1423]">
                                      {reg.num}
                                    </span>
                                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.15em]">
                                      {reg.label}
                                    </span>
                                  </span>
                                  <span className="block pl-[26px] mt-0.5 font-serif italic text-[13.5px] leading-tight text-[#635954]">
                                    {reg.desc}
                                  </span>
                                </span>
                                <span
                                  className="text-sm shrink-0 text-[#6E1423] transition-transform duration-300"
                                  style={{ transform: isActive ? 'translate(2px, -2px)' : 'none' }}
                                >
                                  ↗
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Quiet handwritten whisper instead of feature tags or KPI clutter */}
                      <p
                        className="m-0 pt-0.5 text-[21px] text-[#6E1423]/90"
                        style={{ fontFamily: '"Caveat", cursive', fontWeight: 700 }}
                      >
                        Psst — best wandered with sound on.
                      </p>

                      {/* Primary CTA + Mini Glowing Doorway + Reopen Diary */}
                      <div className="pt-1 flex flex-wrap items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => triggerEnter(0.2)}
                          onMouseEnter={() => {
                            setInviteHovered(true);
                            setTearHovered(true);
                          }}
                          onMouseLeave={() => {
                            setInviteHovered(false);
                            setTearHovered(false);
                          }}
                          className="group inline-flex items-center gap-3 rounded-full bg-[#6E1423] pl-5 pr-1.5 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#F6F1E7] shadow-[0_14px_30px_rgba(110,20,35,0.22)] hover:bg-[#520B17] transition-all duration-300 cursor-pointer"
                        >
                          <span>Step Into the World</span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F1E7] text-[#6E1423] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={reopenDiary}
                          className="inline-flex items-center gap-1.5 bg-transparent border-0 p-0 font-mono text-[10px] uppercase tracking-[0.15em] text-[#635954] hover:text-[#6E1423] transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Reopen Diary</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ============ TABLET & PHONE STACKED UNIFIED VIEW ============ */
          <div className="relative z-10 flex flex-col w-full px-5 py-12 gap-6">
            {!isInvite ? (
              <>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E1423]">
                    04 / Personal Diary
                  </span>
                  <h2
                    className="m-0 mt-1"
                    style={{
                      fontFamily: '"Source Serif 4", Georgia, serif',
                      fontWeight: 900,
                      fontSize: 'clamp(34px, 9vw, 54px)',
                      lineHeight: 1,
                      color: '#1C1817',
                    }}
                  >
                    KNOW ME MORE
                  </h2>
                </div>

                <div
                  ref={stageWrapRef}
                  className="w-full overflow-hidden"
                  style={{ height: Math.round(650 * stageWrapScale) }}
                >
                  {bookStageNode}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="w-full max-w-[260px] shrink-0">{harbourPlate}</div>
                  <div className="space-y-2.5 text-sm leading-relaxed text-[#3a2e28]">
                    <p className="m-0 font-medium">{cur.copy1}</p>
                    <p className="m-0 font-serif italic text-[#635954]">{cur.copy2}</p>
                  </div>
                </div>

                <nav aria-label="Diary controls" className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => goToCase(caseIdx + 1)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#6E1423] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F6F1E7] cursor-pointer"
                  >
                    <span>
                      {caseIdx === ENTRIES.length - 1 ? 'Explore More →' : `Next (${caseIdx + 1}/6)`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={transitionToInvite}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#6E1423]/40 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E1423] cursor-pointer"
                  >
                    <span>Skip to Adventure</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </nav>
              </>
            ) : (
              <div className="flex flex-col items-center text-center gap-6 py-6 pb-36">
                <div className="w-full max-w-[300px]">{harbourPlate}</div>
                <div className="space-y-4 w-full max-w-md mx-auto">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6E1423]">
                      Beyond the Portfolio
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5A4636]/25 bg-[#FAF6EE] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5A4636]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          iframeStatus === 'ready'
                            ? 'bg-emerald-600'
                            : iframeStatus === 'error'
                              ? 'bg-[#6E1423]'
                              : 'bg-amber-500 animate-pulse'
                        }`}
                      />
                      {iframeStatus === 'ready'
                        ? 'World Ready'
                        : iframeStatus === 'error'
                          ? 'Retry'
                          : 'Warming Up'}
                    </span>
                  </div>
                  <h2 className="font-bebas text-5xl sm:text-6xl leading-[0.88] text-[#1C1817]">
                    Bored already? <span className="block text-[#6E1423]">Explore more.</span>
                  </h2>
                  <p className="font-serif italic text-base sm:text-lg text-[#5A4636] max-w-sm mx-auto">
                    Not everything fits on a flat page. Pick a place — or tear the corner and wander.
                  </p>
                  <button
                    type="button"
                    onClick={() => triggerEnter(0.2)}
                    className="relative w-full max-w-[300px] mx-auto bg-[#FAF6EE] border border-[#3B2A1E]/25 p-2.5 shadow-[0_12px_24px_rgba(40,22,10,0.12)] -rotate-[1deg] cursor-pointer block"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 left-8 w-12 h-3.5 bg-[#e2ca96]/85 border-x border-dashed border-[#3a2618]/30 -rotate-[4deg] z-20"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 right-8 w-12 h-3.5 bg-[#e2ca96]/85 border-x border-dashed border-[#3a2618]/30 rotate-[5deg] z-20"
                    />
                    <div className="relative w-full aspect-[1351/1290] border border-[#5A4636]/[0.18] bg-[#f7f1e3] overflow-hidden">
                      <img
                        src={MAP_BASE}
                        alt="Hand-drawn 3D Sketch World map"
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                      {MAP_REGIONS.map((reg) => (
                        <img
                          key={`mob-${reg.id}`}
                          src={reg.painted}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-contain mix-blend-multiply opacity-55 pointer-events-none"
                        />
                      ))}
                      <img
                        src={MAP_PIN}
                        alt=""
                        aria-hidden="true"
                        className="absolute w-5 h-auto pointer-events-none z-20 drop-shadow-[2px_4px_4px_rgba(40,14,10,0.35)]"
                        style={{
                          left: MAP_REGIONS[0].pinLeft,
                          top: MAP_REGIONS[0].pinTop,
                          transform: 'translate(-45%, -88%)',
                        }}
                      />
                    </div>
                  </button>
                  <ul className="m-0 p-0 list-none divide-y divide-[#1C1817]/10 border-y border-[#1C1817]/[0.14] text-left max-w-[320px] mx-auto">
                    {MAP_REGIONS.map((reg) => (
                      <li key={`mob-row-${reg.id}`}>
                        <button
                          type="button"
                          onClick={() => triggerEnter(0.2)}
                          className="w-full flex items-center justify-between gap-2 py-2 px-1 bg-transparent border-0 text-[#1C1817] cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <span className="font-serif italic text-[12px] w-4 text-[#6E1423]">{reg.num}</span>
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]">{reg.label}</span>
                          </span>
                          <span className="text-xs text-[#6E1423]">↗</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p
                    className="m-0 text-[20px] text-[#6E1423]/90"
                    style={{ fontFamily: '"Caveat", cursive', fontWeight: 700 }}
                  >
                    Psst — best wandered with sound on.
                  </p>
                  <div className="pt-1 flex flex-col items-center gap-3.5 relative z-40">
                    <button
                      type="button"
                      onClick={() => triggerEnter(0.2)}
                      className="inline-flex items-center gap-3 rounded-full bg-[#6E1423] pl-6 pr-2 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#F6F1E7] cursor-pointer"
                    >
                      <span>Step Into the World</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F1E7] text-[#6E1423]">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={reopenDiary}
                      className="inline-flex items-center gap-2 bg-transparent border-0 py-2 px-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#635954] hover:text-[#6E1423] cursor-pointer relative z-40"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Reopen Diary</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Minimal Scroll Progress Dots (01..06 -> World) */}
        {!isStacked && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-full bg-[#F6F1E7]/90 border border-[#1C1817]/15 px-3.5 py-1.5 backdrop-blur-sm shadow-sm">
            {ENTRIES.map((en, idx) => {
              const active = !isInvite && caseIdx === idx;
              return (
                <button
                  key={en.id}
                  type="button"
                  onClick={() => goToCase(idx)}
                  title={en.title}
                  className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? '#6E1423' : 'transparent',
                    color: active ? '#F6F1E7' : '#635954',
                  }}
                >
                  {en.id}
                </button>
              );
            })}
            <span aria-hidden="true" className="h-3 w-[1px] bg-[#1C1817]/20 mx-0.5" />
            <button
              type="button"
              onClick={transitionToInvite}
              title="Swipe left or right across the book to turn pages"
              className="font-mono text-[9.5px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full transition-colors cursor-pointer"
              style={{
                backgroundColor: isInvite ? '#6E1423' : 'transparent',
                color: isInvite ? '#F6F1E7' : '#6E1423',
              }}
            >
              {isInvite ? 'World ✓' : '← Swipe / Scroll ↓'}
            </button>
          </div>
        )}

        {/* Thin Hairline Scroll Progress Bar Along Top Edge of Sticky Frame (direct DOM ref) */}
        {!isStacked && (
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="absolute top-0 left-0 h-[2.5px] bg-[#6E1423] z-30"
            style={{ width: '0%' }}
          />
        )}

        {/* ============ COMPACT LIVE WEBGL CORNER TEAR (strictly bottom-right, clear of CTA!) ============ */}
        {isInvite && (
          <>
            <CornerPaperTear
              hovered={tearHovered}
              onHoverChange={setTearHovered}
              onTriggerTear={(liveP) => triggerEnter(Math.max(0.24, liveP))}
              paperColor="#F6F1E7"
              revealColor="#6E1423"
            />
            <button
              type="button"
              onClick={() => triggerEnter(0.24)}
              onMouseEnter={() => setTearHovered(true)}
              onMouseLeave={() => setTearHovered(false)}
              className="group absolute bottom-5 left-5 sm:left-auto sm:bottom-16 sm:right-[236px] z-30 inline-flex items-center gap-2 rounded-full bg-[#1C1817]/90 hover:bg-[#6E1423] px-4 py-2 font-mono text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F6F1E7] shadow-lg transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Tear corner</span>
              <span className="hidden sm:inline">Tear or scroll corner</span>
              <span className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
                ↖
              </span>
            </button>
          </>
        )}
        </div>
      </section>

      {/* ============ PORTALED FULLSCREEN 3D WORLD + WEBGL TEAR + ANTI-CLOCKWISE COMPASS REWIND ============ */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            {iframeMounted && (
              <div
                aria-hidden={worldPhase !== 'open'}
                className="fixed inset-0 z-[9990]"
                style={{
                  width: '100vw',
                  height: '100dvh',
                  visibility: isWorldVisible ? 'visible' : 'hidden',
                  opacity: isWorldVisible ? 1 : 0,
                  pointerEvents: worldPhase === 'open' ? 'auto' : 'none',
                  filter: isBlurred ? 'blur(12px)' : 'blur(0px)',
                  transform: isBlurred ? 'scale(1.05)' : 'scale(1)',
                  transition: 'filter 0.65s ease-out, transform 0.65s ease-out',
                }}
              >
                {worldPhase === 'open' && (
                  <button
                    type="button"
                    onClick={() => triggerExit(false)}
                    className="fixed bottom-5 left-5 z-[9992] inline-flex items-center gap-2 rounded-full border border-[#1C1817]/25 bg-[#FAF6EE]/95 backdrop-blur-sm px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1817] hover:bg-[#6E1423] hover:text-[#FAF6EE] hover:border-[#6E1423] shadow-lg transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Portfolio</span>
                  </button>
                )}

                {worldPhase === 'open' && iframeStatus === 'loading' && (
                  <div className="fixed inset-0 z-[9991] bg-[#f2e9d8]/95 flex items-center justify-center p-6 pointer-events-none">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6E1423]">
                      Opening handmade world...
                    </span>
                  </div>
                )}

                {worldPhase === 'open' && iframeStatus === 'error' && (
                  <div className="fixed inset-0 z-[9991] bg-[#f2e9d8] flex flex-col items-center justify-center p-6 text-center gap-4">
                    <h3 className="font-bebas text-4xl text-[#1C1817]">
                      The 3D World Is Still Loading
                    </h3>
                    <p className="text-sm text-[#635954] max-w-md">
                      Check that the 3D Sketch World is running at{' '}
                      <code className="font-mono text-[#6E1423]">{SKETCH_WORLD_URL}</code>, then retry.
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={retryIframe}
                        className="inline-flex items-center gap-2 rounded-full border border-[#6E1423] bg-[#6E1423] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#FAF6EE] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerExit(false)}
                        className="rounded-full border border-[#1C1817]/30 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#1C1817] cursor-pointer"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                <iframe
                  key={iframeKey}
                  ref={iframeRef}
                  src={SKETCH_WORLD_URL}
                  title="Rishabh Verma 3D Sketch World"
                  className="w-full h-full border-0 bg-[#f2e9d8]"
                  allow="autoplay; fullscreen"
                  onError={() => setIframeStatus('error')}
                />
              </div>
            )}

            {worldPhase === 'entering' && (
              <WebGLPaperTear
                direction="open"
                snapshotImg={gifRef.current}
                mapSnapshotImg={mapImgRef.current}
                startProgress={tearStartP}
                paperColor="#F6F1E7"
                inkColor="#6E1423"
                durationMs={1500}
                headlineTop="BORED ALREADY?"
                headlineAccent="EXPLORE MORE."
                subline="Hover any landmark to paint it to life."
                onComplete={() => setWorldPhase('open')}
              />
            )}

            {worldPhase === 'exiting' && (
              <>
                <WebGLPaperTear
                  direction="close"
                  snapshotImg={gifRef.current}
                  mapSnapshotImg={mapImgRef.current}
                  paperColor="#F6F1E7"
                  inkColor="#6E1423"
                  durationMs={1550}
                  headlineTop="BORED ALREADY?"
                  headlineAccent="EXPLORE MORE."
                  subline="Hover any landmark to paint it to life."
                  onComplete={finishClose}
                />
                <TimeRewindCompass active />
              </>
            )}
          </>,
          document.body
        )}
    </>
  );
}

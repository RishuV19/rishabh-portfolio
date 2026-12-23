/**
 * Studio Content Data — Rishabh Verma's Interactive Monitor Towers
 */

export const PLATFORM_CONFIG = {
  youtube: {
    color: '#00D9FF',
    accentColor: '#5BE7FF',
    icon: '▶',
    label: 'Hackathon Win',
    shape: 'tv',
  },
  blog: {
    color: '#5BE7FF',
    accentColor: '#00D9FF',
    icon: '📝',
    label: 'Case Study',
    shape: 'monitor',
  },
  tiktok: {
    color: '#00D9FF',
    accentColor: '#5BE7FF',
    icon: '📱',
    label: 'Patent R&D',
    shape: 'phone',
  },
  linkedin: {
    color: '#00D9FF',
    accentColor: '#5BE7FF',
    icon: 'in',
    label: 'Milestone',
    shape: 'monitor',
  },
  codrops: {
    color: '#00D9FF',
    accentColor: '#5BE7FF',
    icon: '💧',
    label: 'Featured',
    shape: 'monitor',
  },
};

const RAW_CONTENT_DATA = [
  {
    id: 'studio-bharat-intelligence',
    platform: 'blog',
    title: 'Bharat Intelligence: Multi-LLM Civic Governance OS',
    description:
      'Automatic API fallback across Groq, NVIDIA & Gemini paired with Three.js, D3.js & Leaflet geospatial telemetry across six strategic domains.',
    frontTexture: '/textures/studio/monitorfront_postnafbdoublewinner.webp',
    paintedFrontTexture: '/textures/studio/monitorfront_postnafbdoublewinner_painted.webp',
    thumbnail: null,
    url: 'https://bharat-intelligence-eight.vercel.app',
    date: '2026-04-01',
    readTime: '6 min',
  },
  {
    id: 'studio-iit-pre-ai',
    platform: 'youtube',
    title: 'IIT Ropar Pre-AI: 1st Prize Underwater AI (Team ArcLight)',
    description:
      'EnhancementNet + YOLO + 2D/3D CNN pipeline removing aquatic haze and low contrast in real time—ahead of Microsoft, Google & Mastercard.',
    frontTexture: '/textures/studio/tvfront_filmikprojektdlamultiego.webp',
    paintedFrontTexture: '/textures/studio/tvfront_filmikprojektdlamultiego_painted.webp',
    thumbnail: null,
    url: 'https://capable-alpha.vercel.app',
    date: '2026-02-07',
    readTime: '5 min',
  },
  {
    id: 'studio-peace-of-code',
    platform: 'youtube',
    title: 'Peace of Code (IIT Ropar): 3D Brain MRI Classifier (₹15K)',
    description:
      '24-hour Runner-Up win fusing volumetric 3D T1-weighted MRI volumes with clinical metadata to stage CN, MCI & Alzheimer’s cohorts.',
    frontTexture: '/textures/studio/tvfront_filmikedytowaniezdjec.webp',
    paintedFrontTexture: '/textures/studio/tvfront_filmikedytowaniezdjec_painted.webp',
    thumbnail: null,
    url: 'https://github.com/RishuV19',
    date: '2026-04-04',
    readTime: '5 min',
  },
  {
    id: 'studio-mailiq',
    platform: 'linkedin',
    title: 'STACK SPRINT 1.0 Winner: MailIQ Gemini + Twilio Voice',
    description:
      'Reads live Gmail threads via Google Gemini 2.5 Flash to extract real deadlines and places Neon PostgreSQL rate-limited Twilio Voice wake-up calls.',
    thumbnail: null,
    url: 'https://stacksprint-uv4q.vercel.app',
    date: '2026-03-15',
    readTime: '4 min',
  },
  {
    id: 'studio-cogniflow',
    platform: 'blog',
    title: 'CogniFlow AI: 2nd Place National Vibe Coding Hackathon',
    description:
      'RuleGPT (Groq Llama 3.3 70B + Gemini) compiling natural-language policies into JSON Logic ASTs with PSI/KS drift checks.',
    thumbnail: null,
    url: 'https://cogniflow-ai-analytics-dashboard.vercel.app',
    date: '2026-06-12',
    readTime: '6 min',
  },
  {
    id: 'studio-patents',
    platform: 'tiktok',
    title: '10 Deep-Tech Patent Filings: NeuroSync, AquaCool & SafeLift',
    description:
      'From EEG circadian sleep masks and passive cooling skins to zero-power fire escape windows and predictive vehicle stabilization jacks.',
    frontTexture: '/textures/studio/phonefront_followmeontiktok.webp',
    paintedFrontTexture: '/textures/studio/phonefront_followmeontiktok_painted.webp',
    thumbnail: null,
    url: 'https://github.com/RishuV19',
    date: '2026-05-20',
    views: '10 IP',
    likes: '2026',
  },
];

const ytTextures = [
  '/textures/studio/tvfront_filmikprojektdlamultiego.webp',
  '/textures/studio/tvfront_filmikedytowaniezdjec.webp',
];
const ytPaintedTextures = [
  '/textures/studio/tvfront_filmikprojektdlamultiego_painted.webp',
  '/textures/studio/tvfront_filmikedytowaniezdjec_painted.webp',
];
const blogTextures = ['/textures/studio/monitorfront_postnafbdoublewinner.webp'];
const blogPaintedTextures = ['/textures/studio/monitorfront_postnafbdoublewinner_painted.webp'];
const ttTextures = ['/textures/studio/phonefront_followmeontiktok.webp'];
const ttPaintedTextures = ['/textures/studio/phonefront_followmeontiktok_painted.webp'];

let ytIdx = 0, blogIdx = 0, ttIdx = 0;
let ytPIdx = 0, blogPIdx = 0, ttPIdx = 0;

export const CONTENT_DATA = RAW_CONTENT_DATA.map((item) => ({
  ...item,
  frontTexture:
    item.frontTexture ||
    (item.platform === 'youtube'
      ? ytTextures[ytIdx++ % ytTextures.length]
      : item.platform === 'blog'
        ? blogTextures[blogIdx++ % blogTextures.length]
        : ttTextures[ttIdx++ % ttTextures.length]),
  paintedFrontTexture:
    item.paintedFrontTexture ||
    (item.platform === 'youtube'
      ? ytPaintedTextures[ytPIdx++ % ytPaintedTextures.length]
      : item.platform === 'blog'
        ? blogPaintedTextures[blogPIdx++ % blogPaintedTextures.length]
        : ttPaintedTextures[ttPIdx++ % ttPaintedTextures.length]),
}));

export const getContentByPlatform = (platform) => {
  if (platform === 'all') return CONTENT_DATA;
  return CONTENT_DATA.filter((item) => item.platform === platform);
};

export const getLatestContent = () => {
  return [...CONTENT_DATA].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
};

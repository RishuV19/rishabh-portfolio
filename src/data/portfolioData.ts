export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: 'AI & Governance' | 'Orbital & 3D' | 'Enterprise SaaS' | 'Placement & FinTech';
  year: string;
  summary: string;
  highlights: string[];
  stack: string[];
  metrics: { label: string; value: string }[];
  githubUrl: string;
  liveUrl?: string;
  accent: string;
  secondaryAccent: string;
  visualType: 'globe' | 'orbital' | 'drift' | 'salary' | 'triage' | 'twin' | 'market' | 'comm';
  renderImage: string;
}

export interface DossierShelfItem {
  id: string;
  kind: 'PATENT' | 'AWARD';
  decadeOrYear: string;
  code: string;
  title: string;
  subtitle: string;
  orgOrStatus: string;
  summary: string;
  highlights: string[];
  tags: string[];
  accentColor: string;
  spineColor: string;
  illustrationStyle: 'neuro' | 'solar' | 'hydro' | 'window' | 'jack' | 'vault' | 'fire' | 'trophy' | 'mri' | 'ai';
  storyImage?: string;
  proofImage?: string;
  storyDetail?: string;
}

export interface CapabilityPillar {
  number: string;
  name: string;
  tagline: string;
  description: string;
  tools: string[];
}

export const THREE_ROW_SHOWCASE = [
  {
    direction: 'forward' as const,
    duration: 32,
    items: [
      { name: 'Bharat Intelligence', role: 'Next.js 16 · Multi-LLM', badge: 'LIVE' },
      { name: 'Aether Orbital', role: 'Collision Avoidance AI', badge: '3D' },
      { name: 'CogniFlow AI', role: 'RuleGPT · 2nd National', badge: 'AWARD' },
      { name: 'CapAble Platform', role: '12k+ Hiring Records ML', badge: 'ML' },
    ],
  },
  {
    direction: 'reverse' as const,
    duration: 35,
    items: [
      { name: 'IIT Ropar 1st Prize', role: 'Pre-AI Summit National', badge: 'GOLD' },
      { name: 'NeuroSync Patent', role: 'App No. 202611092906', badge: 'PAT' },
      { name: 'IIT Ropar 2nd Prize', role: '3D MRI Alzheimer CNN', badge: 'SILVER' },
      { name: 'STACK SPRINT 1st', role: 'MailIQ Gemini Triage', badge: 'GOLD' },
    ],
  },
  {
    direction: 'forward' as const,
    duration: 30,
    items: [
      { name: 'ENERGIVIEW', role: 'Electrochromic Solar Window', badge: 'PAT' },
      { name: 'DevoidX Security', role: 'Hardware Dual-Mode OS', badge: 'PAT' },
      { name: 'SafeLift AI Jack', role: 'Predictive Stabilization', badge: 'PAT' },
      { name: 'Wipro Intern', role: 'Android App Engineering', badge: 'EXP' },
    ],
  },
];

export const PROFILE = {
  name: 'Rishabh Verma',
  firstName: 'Rishabh',
  handle: 'RishuV19',
  role: 'Full-Stack & AI Systems Architect',
  university: 'Chandigarh University',
  degree: 'B.E. in Computer Science (2024 – Present)',
  location: 'Punjab, India',
  email: 'rishabh19v16@gmail.com',
  phone: '+91-8294854966',
  github: 'https://github.com/RishuV19',
  linkedin: 'https://www.linkedin.com/in/rishabhverma1916/',
  avatar: 'https://avatars.githubusercontent.com/u/201097054?v=4',
  hero3D: '/assets/rishabh-portrait.jpg',
  aboutParagraph:
    "Computer Science Engineering builder crafting production AI platforms, multi-LLM orchestration pipelines, and real-time 3D spatial interfaces. From national hackathon podiums at IIT Ropar to 10 patent filings and 7 published applications, I turn ambitious technical architectures into resilient software.",
};

export const STATS = [
  { label: 'Hackathon Podiums', value: '5x', detail: '3 First-Place & 2 Runner-Up (incl. IIT Ropar)' },
  { label: 'Patent Filings', value: '10', detail: '7 Published Applications across AI & Hardware' },
  { label: 'Public Repos', value: '13+', detail: 'Full-Stack AI, WebGL, Python & Next.js' },
  { label: 'Certifications', value: '25+', detail: 'Data Science, Full-Stack & Cybersecurity' },
];

export const EXPERIENCE = [
  {
    id: 'rotaract',
    role: 'Web Developer',
    org: 'Rotaract International Club',
    period: 'Jun 2025 – Present',
    badge: 'ACTIVE ROLE',
    color: '#F3B562',
    panelColor: '#2B2114',
    summary:
      'Develop and maintain responsive web interfaces for community initiatives, collaborating across cross-functional student teams to ship functional, user-friendly digital solutions.',
    bullets: [
      'Architect and maintain full-stack web portals for club operations and outreach events.',
      'Drive frontend integration, debugging, and rapid technical issue resolution.',
    ],
  },
  {
    id: 'wipro',
    role: 'Android App Developer Intern',
    org: 'Wipro',
    period: 'Nov 2024 – Jan 2025',
    badge: 'INDUSTRY INTERNSHIP',
    color: '#6EB5FF',
    panelColor: '#122236',
    summary:
      'Contributed directly to production Android application development, elevating UI responsiveness, profiling memory/render paths, and resolving complex mobile integration issues.',
    bullets: [
      'Enhanced Android UI components and improved runtime application performance.',
      'Collaborated with engineering mentors to diagnose defects and ship reliable builds.',
    ],
  },
  {
    id: 'cu',
    role: 'B.E. CSE & Hackathon Lead',
    org: 'Chandigarh University',
    period: '2024 – Present',
    badge: 'EXCELLENCE ACHIEVER',
    color: '#6BBF7A',
    panelColor: '#132618',
    summary:
      'Awarded the Excellence Achievers Award (May 2026). Actively lead rapid-prototyping squads across national hackathons, project expos, and applied deep-tech patent R&D.',
    bullets: [
      'Winner of Internal Smart India Hackathon (SIH) & Stack Sprint 1.0.',
      'Class XII & X from Doon Sr. Sec. School before entering CSE at Chandigarh University.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'bharat-intelligence',
    number: '01',
    title: 'Bharat Intelligence',
    subtitle: 'AI-Powered National Decision & Civic Governance Platform',
    category: 'AI & Governance',
    year: 'Apr 2026',
    summary:
      'Full-stack national intelligence and civic-governance OS uniting a multi-LLM pipeline (Groq, NVIDIA, Gemini) with live RSS, World Bank, and financial telemetry across six strategic domains.',
    highlights: [
      'Engineered multi-LLM routing with automatic API fallback and key rotation across Groq, NVIDIA & Gemini.',
      'Built geospatial & network visualizations using Three.js, D3.js, and Leaflet for crisis simulations and bias tracking.',
      'Delivered citizen portal with AI assistant (ARIA), scheme discovery, severity scoring & OTP verification.',
    ],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Supabase', 'Three.js', 'D3.js', 'Leaflet', 'Groq/Gemini'],
    metrics: [
      { label: 'Domains', value: '6 Strategic' },
      { label: 'LLM Failover', value: '3 Providers' },
      { label: '3D Viz', value: 'Three.js + D3' },
    ],
    githubUrl: 'https://github.com/RishuV19/bharat-intelligence',
    liveUrl: 'https://bharat-intelligence-eight.vercel.app',
    accent: '#F3B562',
    secondaryAccent: '#C47A52',
    visualType: 'globe',
    renderImage: '/assets/render-bharat.jpg',
  },
  {
    id: 'capable',
    number: '02',
    title: 'CapAble Platform',
    subtitle: 'AI-Augmented Campus Placement Intelligence & ArcLight ML',
    category: 'Placement & FinTech',
    year: '2026',
    summary:
      'Replaces static resumes with verifiable skill profiles, live assessment telemetry, browser proctoring, and ArcLight—a FastAPI + scikit-learn salary-tier predictor trained on 12,000+ hiring records.',
    highlights: [
      'Built multi-role portals for candidates, employers, institutions, and faculty with Monaco Editor coding suites.',
      'Developed ArcLight ML microservice (logistic regression on 12,000+ records) for job-market analytics.',
      'Integrated voice-based AI mock interviews and real-time face-detection + tab-switch proctoring.',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'FastAPI', 'scikit-learn', 'Firebase', 'Monaco Editor'],
    metrics: [
      { label: 'Hiring Records', value: '12,000+' },
      { label: 'Portals', value: '4 Roles' },
      { label: 'AI Mock', value: 'Voice + Proctored' },
    ],
    githubUrl: 'https://github.com/RishuV19',
    liveUrl: 'https://capable-alpha.vercel.app',
    accent: '#6EB5FF',
    secondaryAccent: '#9D8CFF',
    visualType: 'salary',
    renderImage: '/assets/render-capable.jpg',
  },
  {
    id: 'cogniflow',
    number: '03',
    title: 'CogniFlow AI',
    subtitle: 'Enterprise Decision Intelligence & RuleGPT Governance',
    category: 'AI & Governance',
    year: 'Jun 2026',
    summary:
      '2nd Place National Vibe Coding Hackathon platform featuring RuleGPT (Groq Llama 3.3 70B + Gemini) to compile natural-language policies into executable JSON Logic with drift & bias auditing.',
    highlights: [
      'Converts plain-English compliance rules into deterministic JSON Logic ASTs via LangGraph pipelines.',
      'Real-time statistical drift monitoring (PSI, KS statistics), Monte Carlo risk simulations & A/B rule testing.',
      'Full decision explainability traces and automated bias-audit reporting for regulated workflows.',
    ],
    stack: ['React', 'TypeScript', 'FastAPI', 'LangGraph', 'Groq Llama 3.3', 'Python', 'SQL'],
    metrics: [
      { label: 'Engine', value: 'RuleGPT 70B' },
      { label: 'Drift Metrics', value: 'PSI & KS' },
      { label: 'Award', value: '2nd National' },
    ],
    githubUrl: 'https://github.com/RishuV19/cogniflow-ai-analytics-dashboard',
    liveUrl: 'https://cogniflow-ai-analytics-dashboard.vercel.app',
    accent: '#E882B4',
    secondaryAccent: '#F3B562',
    visualType: 'drift',
    renderImage: '/assets/render-cogniflow.svg',
  },
  {
    id: 'aether',
    number: '04',
    title: 'Aether Orbital',
    subtitle: 'Real-Time Satellite Orbital Simulation & Collision Avoidance',
    category: 'Orbital & 3D',
    year: '2026',
    summary:
      'High-precision orbital mechanics and conjunction-assessment engine computing satellite trajectories, debris encounter probabilities, and AI-assisted avoidance maneuvers in real time.',
    highlights: [
      'Models orbital perturbations and real-time conjunction geometry across multi-shell constellations.',
      'Computes minimum miss-distance alerts and fuel-optimal delta-v avoidance burn trajectories.',
      'Built in Python with analytical telemetry streaming for 3D orbital visualization.',
    ],
    stack: ['React', 'Three.js', 'FastAPI', 'Python', 'SciPy'],
    metrics: [
      { label: 'Domain', value: 'LEO / MEO' },
      { label: 'Solver', value: 'Collision AI' },
      { label: 'Core', value: 'React + FastAPI' },
    ],
    githubUrl: 'https://github.com/RishuV19/aether',
    liveUrl: 'https://frontend-silk-one-18fssednq0.vercel.app',
    accent: '#6BBF7A',
    secondaryAccent: '#6EB5FF',
    visualType: 'orbital',
    renderImage: '/assets/render-aether.jpg',
  },
  {
    id: 'arclight-ai',
    number: '05',
    title: 'ArcLight Urban OS',
    subtitle: 'Urban Digital Twin for Energy, Waste & Air Quality',
    category: 'Orbital & 3D',
    year: '2026',
    summary:
      'Smart-city digital twin command center monitoring urban waste routing, energy grid load, and live AQI telemetry with predictive anomaly detection.',
    highlights: [
      'Real-time spatial monitoring across city zones with interactive digital-twin telemetry layers.',
      'Deployed live on Vercel with modular sensor ingestion and executive KPI scorecards.',
    ],
    stack: ['Next.js 15', 'TypeScript', 'Leaflet', 'Recharts', 'Tailwind CSS'],
    metrics: [
      { label: 'Modules', value: 'Waste · Grid · AQI' },
      { label: 'Status', value: 'Live App' },
      { label: 'Stack', value: 'Next.js 15 + TS' },
    ],
    githubUrl: 'https://github.com/RishuV19/arclight-ai',
    liveUrl: 'https://arclight-ai.vercel.app',
    accent: '#F4845F',
    secondaryAccent: '#F3B562',
    visualType: 'twin',
    renderImage: '/assets/render-arclight.jpg',
  },
  {
    id: 'mailiq',
    number: '06',
    title: 'MailIQ Triage',
    subtitle: 'Gemini 2.5 Flash Email Triage & Twilio Voice Escalation',
    category: 'Enterprise SaaS',
    year: 'Mar 2026',
    summary:
      '1st Prize STACK SPRINT 1.0 winning SaaS using Google Gemini 2.5 Flash to extract genuine deadlines from cluttered Gmail threads and trigger automated Twilio Voice phone alerts.',
    highlights: [
      'Structured JSON triage agent extracts verifiable deadlines and actionable tasks with sender-based rate limits.',
      'Integrated Twilio Voice API for automated phone escalation backed by Neon PostgreSQL circuit-breaker logs.',
    ],
    stack: ['React 18', 'Node.js', 'Neon PostgreSQL', 'Gmail API', 'Twilio Voice', 'Gemini 2.5'],
    metrics: [
      { label: 'Agent', value: 'Gemini 2.5 Flash' },
      { label: 'Escalation', value: 'Twilio Voice' },
      { label: 'Award', value: '1st Place CU' },
    ],
    githubUrl: 'https://github.com/RishuV19/Mailiq',
    liveUrl: 'https://stacksprint-uv4q.vercel.app',
    accent: '#D9B892',
    secondaryAccent: '#F4845F',
    visualType: 'triage',
    renderImage: '/assets/render-mailiq.jpg',
  },
];

export const EXTRA_REPOS = [
  {
    name: 'VendorHub',
    language: 'Next.js 16 · TS',
    desc: 'Full-stack multi-vendor marketplace with Firebase, Razorpay payments & Gemini AI pricing.',
    url: 'https://github.com/RishuV19/vendorhub',
    liveUrl: 'https://vendorhub-indol.vercel.app',
  },
  {
    name: 'Vectivora',
    language: 'Flutter · NestJS',
    desc: 'AI-powered Personal Operating System unifying communication, identity & workflows (PostgreSQL, Redis, Prisma).',
    url: 'https://github.com/RishuV19/Vectivora',
    liveUrl: undefined as string | undefined,
  },
];

export const DOSSIER_SHELF: DossierShelfItem[] = [
  {
    id: 'neurosync',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611092906',
    title: 'NeuroSync',
    subtitle: 'AI Circadian Sleep & Cognitive Mask',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'AI-assisted wearable sleep & cognitive optimization mask combining EEG, heart rate, SpO₂, and motion bio-signal feedback with adaptive circadian light therapy.',
    highlights: [
      'Proposed "Smart Don’t Wake Me Yet" mechanism for sleep-stage-aware intelligent awakening.',
      'Integrated adaptive circadian lighting, silent haptic alerts & red-light cognitive boost.',
      'On-device AI processing, voice recognition, and mobile analytics sync.',
    ],
    tags: ['EEG + SpO₂', 'On-Device AI', 'Circadian Optics'],
    accentColor: '#6EB5FF',
    spineColor: '#172336',
    illustrationStyle: 'neuro',
  },
  {
    id: 'photonic-mask',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611092904',
    title: 'Photonic Sleep Mask',
    subtitle: 'Adaptive Sunrise Wake Simulation',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'Intelligent sleep mask pairing multi-spectrum sunrise/sunset LED simulation with neuro-adaptive EEG and motion sleep-stage tracking.',
    highlights: [
      'Multi-spectrum optical emitters replicate natural dawn gradients for cortisol-friendly waking.',
      'Real-time EEG & IMU fusion detects light-sleep windows for optimal wake timing.',
    ],
    tags: ['Multi-Spectrum LED', 'Bio-Sensing', 'Mobile Control'],
    accentColor: '#F3B562',
    spineColor: '#2B2012',
    illustrationStyle: 'solar',
  },
  {
    id: 'aquacool',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611114827',
    title: 'AquaCool Skin',
    subtitle: 'Atmospheric Water & Passive Cooling',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'Multifunctional layered architectural skin performing zero-pump atmospheric moisture harvesting alongside radiative and evaporative passive thermal cooling.',
    highlights: [
      'Hydrophilic-hydrophobic micro-channels transport condensed water passively without pumps.',
      'Modular integration engineered for building facades, roofs, and arid-climate envelopes.',
    ],
    tags: ['Radiative Cooling', 'Water Harvesting', 'Passive Microfluidics'],
    accentColor: '#5ED3C6',
    spineColor: '#112927',
    illustrationStyle: 'hydro',
  },
  {
    id: 'energiview',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611114830',
    title: 'ENERGIVIEW',
    subtitle: 'Self-Healing Electrochromic Smart Window',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'Energy-generating smart window integrating transparent photovoltaics, self-healing polymer layers, electrochromic tinting, and multi-sensor environmental automation.',
    highlights: [
      'Detects sunlight, temperature, rain, dust, and physical impact to automate tint & blinds.',
      'Self-healing dielectric surface preserves optical clarity and durability under weather stress.',
    ],
    tags: ['Transparent Solar', 'Electrochromic', 'Self-Healing'],
    accentColor: '#6BBF7A',
    spineColor: '#142819',
    illustrationStyle: 'window',
  },
  {
    id: 'safelift',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611119280',
    title: 'SafeLift AI Jack',
    subtitle: 'Predictive Stabilization & Air Cushion',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'Intelligent vehicle jack detecting load, tilt, vibration, and ground-contact instability with servo-actuated lateral stabilizer plates and a four-chamber emergency air cushion.',
    highlights: [
      'Servo-operated lateral plates dynamically counter tipping moments before mechanical failure.',
      'Four-chamber inflatable cushion deploys as secondary load support during critical instability.',
    ],
    tags: ['Predictive AI', 'Servo Stabilization', 'Safety Hardware'],
    accentColor: '#F4845F',
    spineColor: '#2E1813',
    illustrationStyle: 'jack',
  },
  {
    id: 'devoidx',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611106954',
    title: 'DevoidX',
    subtitle: 'Hardware-Enforced Dual-Mode Secure Device',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'Hardware-controlled Monk Mode & Smart Mode mobile architecture featuring time/location enforcement, autonomous storage isolation, and auto-detachable self-destruct security.',
    highlights: [
      'Hardware time-lock & geofenced automatic switching enforce distraction-free Monk Mode.',
      'Autonomous isolated storage module with threat detection and anti-theft protection.',
    ],
    tags: ['Hardware Security', 'Dual-Mode OS', 'Self-Destruct'],
    accentColor: '#E882B4',
    spineColor: '#2B1522',
    illustrationStyle: 'vault',
  },
  {
    id: 'thermavent',
    kind: 'PATENT',
    decadeOrYear: '2026',
    code: 'APP NO. 202611112995',
    title: 'ThermaVent',
    subtitle: 'Passive Heat-Activated Fire Escape Window',
    orgOrStatus: 'Patent Application Filed',
    summary:
      'Zero-electricity passive fire safety window using a calibrated bi-metal thermal actuator and spring-loaded hinge to unlock and swing open automatically in extreme heat.',
    highlights: [
      'Operates completely without batteries or grid power during structural fire emergencies.',
      'Adjustable temperature-trigger mechanism with manual reset for repeatable testing.',
    ],
    tags: ['Bi-Metal Actuator', 'Zero-Power Safety', 'Mechanical'],
    accentColor: '#FF6B4A',
    spineColor: '#2E1510',
    illustrationStyle: 'fire',
  },
  {
    id: 'iit-pre-ai',
    kind: 'AWARD',
    decadeOrYear: 'Feb 2026',
    code: '1ST PRIZE · NATIONAL',
    title: 'IIT Ropar Pre-AI',
    subtitle: 'Underwater Enhancement & YOLO Vision',
    orgOrStatus: 'SAIDE · IIT Ropar',
    summary:
      'Won First Place at the Hackathon on AI for Social Good (Pre-AI Summit Event, 6–7 Feb 2026) at IIT Ropar with Team ArcLight for low-light underwater image restoration and object analysis.',
    storyDetail:
      'Inside S. Ramanujan Block at IIT Ropar, Team ArcLight (Rishabh Verma, Divya Verma, Deven & Sushant Kumar) engineered an EnhancementNet + YOLO + 2D/3D CNN pipeline that clears aquatic color distortion, haze, and severe low contrast in real time—earning First Place before national engineers from Microsoft, Google & Mastercard.',
    highlights: [
      'Combined EnhancementNet, YOLO, and 2D/3D CNNs to remove aquatic color distortion and haze.',
      'Delivered real-time contrast restoration followed by accurate object-level detection.',
      '6th–7th February 2026 · School of Artificial Intelligence & Data Engineering, IIT Ropar.',
    ],
    tags: ['EnhancementNet', 'YOLO', '2D/3D CNN'],
    accentColor: '#F3B562',
    spineColor: '#2E2311',
    illustrationStyle: 'trophy',
    storyImage: '/assets/story-iit-preai.png',
    proofImage: '/assets/proof-iit-preai.jpg',
  },
  {
    id: 'stack-sprint',
    kind: 'AWARD',
    decadeOrYear: 'Mar 2026',
    code: '1ST PRIZE · UNIVERSITY',
    title: 'STACK SPRINT 1.0',
    subtitle: 'MailIQ Gemini Triage & Voice Alerts',
    orgOrStatus: 'Chandigarh University',
    summary:
      'First Prize winner at STACK SPRINT 1.0 for engineering MailIQ, an AI email triage agent using Google Gemini 2.5 Flash with automated Twilio Voice phone escalation before critical deadlines.',
    storyDetail:
      'Lifting the tall golden crown trophy after an intense university sprint, the squad shipped MailIQ: a full-stack React 18 + Node.js + Neon PostgreSQL assistant reading live Gmail threads through Gemini 2.5 Flash to catch high-stakes deadlines and ring users via Twilio Voice with strict sender rate-limiting.',
    highlights: [
      'Parsed live Gmail threads with Google Gemini 2.5 Flash and prioritized actionable academic & career deadlines.',
      'Triggered automated Twilio Voice phone alerts backed by PostgreSQL circuit-breaker rate limits.',
    ],
    tags: ['Gemini 2.5', 'Twilio Voice', 'PostgreSQL'],
    accentColor: '#D9B892',
    spineColor: '#292118',
    illustrationStyle: 'ai',
    storyImage: '/assets/story-stacksprint.png',
    proofImage: '/assets/proof-stacksprint.jpg',
  },
  {
    id: 'iit-peace',
    kind: 'AWARD',
    decadeOrYear: 'Apr 2026',
    code: '2ND PRIZE · ₹15,000',
    title: 'IIT Ropar Peace of Code',
    subtitle: "3D T1-Weighted Alzheimer's Classifier",
    orgOrStatus: 'IIT Ropar (National)',
    summary:
      'Secured Runner-Up (₹15,000) in the 24-hour Peace of Code hackathon at IIT Ropar (3rd–4th Apr 2026) for fusing 3D T1-weighted brain MRI volumes with clinical metadata.',
    storyDetail:
      'Returning to IIT Ropar’s iconic stone pillars two months later for Peace of Code (Nirvana × Compassion Unites × Annam AI), Team ArcLight built a volumetric 3D deep learning diagnostic classifier staging Cognitively Normal, Mild Cognitive Impairment, and Alzheimer’s cohorts—taking Runner-Up honors and ₹15,000.',
    highlights: [
      'Fused volumetric 3D T1-weighted MRI scan features with structured clinical metadata.',
      'Achieved multi-class staging across Cognitively Normal, MCI, and Alzheimer’s Disease.',
    ],
    tags: ['3D CNN', 'Medical MRI', 'PyTorch'],
    accentColor: '#6EB5FF',
    spineColor: '#152236',
    illustrationStyle: 'mri',
    storyImage: '/assets/story-peaceofcode.png',
    proofImage: '/assets/proof-peaceofcode.jpg',
  },
  {
    id: 'sih-winner',
    kind: 'AWARD',
    decadeOrYear: '2026',
    code: 'WINNER · TEKATHON 5.0',
    title: 'Internal SIH Winner',
    subtitle: 'Unified ML Career & Skill Platform',
    orgOrStatus: 'Chandigarh University',
    summary:
      'Winner of TEKATHON 5.0 (Internal Smart India Hackathon 2026 Round) for architecting a unified job discovery, coding practice, technical assessment, and ML candidate evaluation suite.',
    storyDetail:
      'Standing six-strong at TEKATHON 5.0 (Office of Academic Affairs, Chandigarh University), our squad won the Internal SIH 2026 round by eliminating unverified PDF claims—combining live coding suites, proctored assessments, and scikit-learn placement salary-tier scoring into CapAble.',
    highlights: [
      'Replaced self-reported resume claims with automated technical evaluation and ML skill scoring.',
      'Engineered multi-role candidate, employer, institution, and faculty telemetry portals.',
    ],
    tags: ['SIH Winner', 'ML Evaluation', 'Full-Stack'],
    accentColor: '#6BBF7A',
    spineColor: '#14291A',
    illustrationStyle: 'trophy',
    storyImage: '/assets/story-tekathon.png',
    proofImage: '/assets/proof-tekathon.jpg',
  },
  {
    id: 'vibe-coding',
    kind: 'AWARD',
    decadeOrYear: 'Jun 2026',
    code: '2ND POSITION · ONLINE',
    title: 'Vibe Coding Hack',
    subtitle: 'CogniFlow Enterprise Decision AI',
    orgOrStatus: 'National Hackathon',
    summary:
      'Second Position nationally in the Online Vibe Coding Hackathon (Jun 2026) for CogniFlow AI, compiling plain-English policies into executable JSON Logic rules with drift & bias audits.',
    storyDetail:
      'Coding furiously from my desk during the online national sprint, I shipped CogniFlow AI end-to-end: LangGraph pipelines + RuleGPT (Groq Llama 3.3 70B & Gemini) translating natural-language business rules into deterministic JSON Logic ASTs with PSI/KS drift checks and Monte Carlo simulations.',
    highlights: [
      'Built RuleGPT (Llama 3.3 70B + Gemini), PSI/KS drift monitors, and Monte Carlo simulations.',
      'Earned 2nd Position nationally across enterprise AI architecture tracks.',
    ],
    tags: ['RuleGPT', 'LangGraph', 'Monte Carlo'],
    accentColor: '#E882B4',
    spineColor: '#2B1522',
    illustrationStyle: 'ai',
    storyImage: '/assets/story-vibecoding.png',
  },
  {
    id: 'excellence-award',
    kind: 'AWARD',
    decadeOrYear: 'May 2026',
    code: 'UNIVERSITY HONOUR',
    title: 'Excellence Achievers Award',
    subtitle: 'Abhyutthanam · Academic & Research Distinction',
    orgOrStatus: 'Chandigarh University',
    summary:
      'Honoured with the university-level Excellence Achievers Award (May 2026) recognizing national hackathon podiums, 10 patent filings, and applied AI leadership.',
    storyDetail:
      'Awarded onstage at Chandigarh University’s Abhyutthanam ceremony in full academic blazer attire, celebrating the combined arc of two national IIT Ropar podiums, university hackathon wins, and seven published deep-tech patent applications.',
    highlights: [
      'Recognized by the Department of Academic Affairs (May 2026) for national innovation impact.',
      'Culmination of 5 hackathon podiums and 10 patent filings during B.E. CSE.',
    ],
    tags: ['Abhyutthanam', 'University Honour', 'R&D Impact'],
    accentColor: '#6E1423',
    spineColor: '#261418',
    illustrationStyle: 'trophy',
    storyImage: '/assets/story-excellence.png',
    proofImage: '/assets/proof-excellence.jpg',
  },
];

export const CAPABILITIES_MATRIX = [
  {
    category: 'AI & Multi-LLM',
    items: [
      'Multi-LLM Routing (Gemini / Groq / NVIDIA)',
      'LangGraph Agent Workflows',
      'Deep Learning (CNN, 3D MRI, YOLO)',
      'Predictive ML & Drift (PSI, KS, Monte Carlo)',
    ],
  },
  {
    category: 'Full-Stack Web',
    items: [
      'Next.js 16 & React 19 Architecture',
      'TypeScript & Node.js / Express',
      'FastAPI High-Throughput Microservices',
      'PostgreSQL, Supabase & Firebase',
    ],
  },
  {
    category: '3D & Visualization',
    items: [
      'Three.js / WebGL Shaders & Particles',
      'D3.js Knowledge & Bias Graphs',
      'Leaflet Geospatial Crisis Maps',
      'Framer Motion & GSAP Choreography',
    ],
  },
  {
    category: 'Mobile & Hardware',
    items: [
      'Android App Development (Wipro)',
      'Sensor & Bio-Signal Fusion (EEG/SpO₂)',
      'Twilio Voice & Gmail API Automation',
      '10 Patent Filings & CAD-to-Code R&D',
    ],
  },
];

export const SERVICE_PILLARS: CapabilityPillar[] = [
  {
    number: '01',
    name: 'Multi-LLM & Agentic AI',
    tagline: 'Resilient Intelligence Pipelines',
    description:
      'Architecting production AI systems with automatic provider fallback, key rotation, LangGraph orchestration, and deterministic JSON Logic rule compilation across Gemini, Groq, and NVIDIA NIM.',
    tools: ['Gemini 2.5', 'Groq Llama 3.3', 'LangGraph', 'NVIDIA NIM', 'FastAPI'],
  },
  {
    number: '02',
    name: 'Full-Stack Systems',
    tagline: 'End-to-End Product Engineering',
    description:
      'Shipping scalable multi-portal web platforms with Next.js 16, React 19, TypeScript, Node.js, FastAPI, PostgreSQL, Supabase, and Firebase—built for low-latency real-time telemetry.',
    tools: ['Next.js 16', 'React 19', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Supabase'],
  },
  {
    number: '03',
    name: '3D WebGL & Spatial Data',
    tagline: 'Interactive Digital Twins & Maps',
    description:
      'Transforming complex national, orbital, and civic datasets into interactive 3D globes, orbital collision simulations, knowledge graphs, and fluid shader experiences using Three.js, D3.js, and Leaflet.',
    tools: ['Three.js', 'WebGL GLSL', 'D3.js', 'Leaflet', 'Framer Motion', 'GSAP'],
  },
  {
    number: '04',
    name: 'Computer Vision & ML',
    tagline: 'Applied Deep Learning & Analytics',
    description:
      'Training predictive models and visual perception pipelines—from underwater EnhancementNet + YOLO detectors and 3D MRI Alzheimer’s classifiers to 12,000-record hiring analytics.',
    tools: ['scikit-learn', 'YOLO', '2D/3D CNNs', 'Python', 'PSI / KS Drift'],
  },
  {
    number: '05',
    name: 'Rapid R&D & Patent Systems',
    tagline: 'Zero-to-One Invention',
    description:
      'Combining software engineering, embedded sensor architecture, and Android mobile systems to take ideas from whiteboard to national hackathon wins and formal patent applications.',
    tools: ['Android', 'C++ / C', 'Bio-Sensors', 'Twilio / Gmail API', 'Patent Drafting'],
  },
];

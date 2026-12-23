export const projects = [
  {
    id: "bharat-intelligence",
    title: "Bharat Intelligence",
    category: "AI & Civic Governance OS",
    shortDescription:
      "Full-stack national intelligence platform uniting multi-LLM routing (Groq, NVIDIA, Gemini) with live RSS, World Bank, and financial telemetry across six strategic domains.",
    tags: ["Next.js 16", "React 19", "TypeScript", "Supabase", "Three.js", "D3.js"],
    image: "/assets/render-bharat.jpg",
    caseStudy: {
      overview:
        "A full-stack civic-governance and intelligence platform featuring automatic multi-LLM failover, key rotation, live geospatial visualization, and a citizen assistant (ARIA).",
      challenge:
        "Maintaining low-latency intelligence synthesis across heterogeneous feeds while avoiding single-provider LLM outages or rate limits.",
      approach:
        "Engineered a multi-provider routing layer (Groq, NVIDIA, Gemini) paired with Supabase persistence and interactive Three.js / D3.js / Leaflet views.",
      solution:
        "Delivered crisis simulations, bias tracking, scheme discovery, severity scoring, and OTP verification in one unified platform.",
      technologies: ["Next.js 16", "React 19", "TypeScript", "Supabase", "Three.js", "D3.js", "Leaflet"],
      keyFeatures: [
        "Multi-LLM routing with automatic API fallback & key rotation",
        "Geospatial & network telemetry visualizations in Three.js & D3",
        "Citizen portal with ARIA AI assistant & scheme discovery"
      ],
      performance: "6 strategic domains with real-time streaming & resilient 3-provider failover.",
      outcome: "Deployed live on Vercel as a flagship applied AI governance build.",
      results: "Live at bharat-intelligence-eight.vercel.app"
    }
  },
  {
    id: "capable",
    title: "CapAble Platform",
    category: "Placement Intelligence & ArcLight ML",
    shortDescription:
      "Winner of TEKATHON 5.0 (Internal SIH 2026). Replaces static resumes with proctored coding suites, voice AI interviews, and ArcLight ML trained on 12,000+ records.",
    tags: ["React", "TypeScript", "FastAPI", "scikit-learn", "Firebase", "Monaco"],
    image: "/assets/render-capable.jpg",
    url: "https://capable-alpha.vercel.app",
    caseStudy: {
      overview:
        "Multi-role platform connecting candidates, employers, institutions, and faculty through verified assessment telemetry instead of unverified PDF resumes.",
      challenge:
        "Eliminating resume inflation while running real-time coding evaluation, browser proctoring, and salary-tier analytics together.",
      approach:
        "Built 4 role-specific React portals powered by Node.js, Firebase, Monaco Editor, and a FastAPI + scikit-learn ArcLight ML microservice.",
      solution:
        "Combined voice-based AI mock interviews, face-detection + tab-switch proctoring, and logistic-regression salary predictions on 12,000+ hiring records.",
      technologies: ["React", "TypeScript", "Node.js", "FastAPI", "scikit-learn", "Firebase", "Monaco Editor"],
      keyFeatures: [
        "4 dedicated portals: candidate, employer, institution & faculty",
        "ArcLight ML salary-tier predictor trained on 12,000+ records",
        "Voice AI mock interviews + live face-detection proctoring"
      ],
      performance: "FastAPI microservice delivering sub-second ML scoring.",
      outcome: "Won Internal Smart India Hackathon (TEKATHON 5.0).",
      results: "1st Place · Internal SIH 2026 Winner"
    }
  },
  {
    id: "cogniflow",
    title: "CogniFlow AI",
    category: "Enterprise Decision Intelligence",
    shortDescription:
      "2nd Place National Vibe Coding Hackathon. Compiles plain-English compliance policies into executable JSON Logic ASTs with PSI/KS drift checks and Monte Carlo sims.",
    tags: ["React", "FastAPI", "LangGraph", "Groq Llama 3.3", "Python"],
    image: "/assets/render-cogniflow.svg",
    url: "https://cogniflow-ai-analytics-dashboard.vercel.app",
    caseStudy: {
      overview:
        "Enterprise AI governance suite featuring RuleGPT (Groq Llama 3.3 70B + Gemini) for deterministic rule compilation and statistical drift auditing.",
      challenge:
        "Turning ambiguous natural-language regulations into auditable, executable rules with verifiable explainability.",
      approach:
        "Designed LangGraph orchestration pipelines generating JSON Logic ASTs alongside real-time PSI/KS drift trackers and Monte Carlo risk simulations.",
      solution:
        "Delivered A/B rule testing, full decision explainability traces, and automated bias-audit reporting.",
      technologies: ["React", "TypeScript", "FastAPI", "LangGraph", "Groq Llama 3.3", "Python", "SQL"],
      keyFeatures: [
        "RuleGPT 70B natural-language → JSON Logic AST compiler",
        "Real-time PSI & KS statistical drift monitoring",
        "Monte Carlo risk simulations & automated bias audits"
      ],
      performance: "Deterministic rule execution with full explainability traces.",
      outcome: "Earned 2nd Position nationally in the Online Vibe Coding Hackathon.",
      results: "2nd Position · National Online (Jun 2026)"
    }
  },
  {
    id: "aether",
    title: "Aether Orbital",
    category: "Orbital Simulation & Collision AI",
    shortDescription:
      "Real-time satellite orbital mechanics and conjunction-assessment engine computing debris encounter probabilities and fuel-optimal avoidance burns.",
    tags: ["React", "Three.js", "FastAPI", "Python", "SciPy"],
    image: "/assets/render-aether.jpg",
    url: "https://frontend-silk-one-18fssednq0.vercel.app",
    caseStudy: {
      overview:
        "High-precision simulation environment modelling LEO/MEO constellation trajectories, close-approach alerts, and AI-assisted maneuver planning.",
      challenge:
        "Computing accurate conjunction geometry across multi-shell orbits while streaming telemetry for smooth 3D inspection.",
      approach:
        "Engineered a FastAPI + NumPy + SciPy physics backend paired with a React + Three.js orbital visualizer.",
      solution:
        "Outputs fuel-optimal delta-v avoidance burn trajectories ready for 3D orbital visualization.",
      technologies: ["React", "Three.js", "FastAPI", "Python", "SciPy"],
      keyFeatures: [
        "Real-time LEO/MEO conjunction geometry assessment",
        "Fuel-optimal delta-v collision avoidance solver",
        "Analytical telemetry streaming for 3D visualization"
      ],
      performance: "Real-time multi-satellite perturbation simulation.",
      outcome: "Deployed live on Vercel & Render.",
      results: "Live at frontend-silk-one-18fssednq0.vercel.app"
    }
  },
  {
    id: "mailiq",
    title: "MailIQ Triage",
    category: "AI Email Triage & Twilio Voice",
    shortDescription:
      "1st Prize STACK SPRINT 1.0 winner. Uses Google Gemini 2.5 Flash to detect critical Gmail deadlines and trigger automated Twilio Voice wake-up calls.",
    tags: ["React 18", "Node.js", "Neon PostgreSQL", "Gmail API", "Twilio Voice", "Gemini 2.5"],
    image: "/assets/render-mailiq.jpg",
    url: "https://stacksprint-uv4q.vercel.app",
    caseStudy: {
      overview:
        "Full-stack SaaS preventing missed academic and career deadlines by combining LLM triage with real-time voice escalation.",
      challenge:
        "Filtering urgent actionable deadlines out of noisy inboxes without triggering duplicate spam phone calls.",
      approach:
        "Connected Gmail OAuth to Gemini 2.5 Flash structured JSON triage agents with Neon PostgreSQL rate-limiting safeguards controlling Twilio Voice dispatch.",
      solution:
        "Automated phone escalations fire strictly on verified high-priority sender rules and deadlines.",
      technologies: ["React 18", "Node.js", "Neon PostgreSQL", "Gmail API", "Twilio Voice", "Gemini 2.5"],
      keyFeatures: [
        "Live Gmail OAuth ingestion with dynamic sender filters",
        "Gemini 2.5 Flash deadline & urgency extraction agent",
        "PostgreSQL circuit-breaker Twilio Voice phone escalation"
      ],
      performance: "Zero duplicate alerts via transactional PG rate-limit locks.",
      outcome: "Won 1st Prize at STACK SPRINT 1.0, Chandigarh University.",
      results: "Live at stacksprint-uv4q.vercel.app"
    }
  }
];

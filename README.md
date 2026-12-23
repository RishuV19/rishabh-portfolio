# Rishabh Verma — Interactive Portfolio & 3D Sketch World

Editorial cream-and-burgundy developer portfolio (`React 18` + `Vite` + `Lenis` + `GSAP` + `WebGL`) seamlessly connected via a live WebGL curling paper tear to an interactive hand-drawn 3D Sketch World (`React 19` + `Three.js` + `React Three Fiber` + `Vite`).

## Live Deployment (Single Vercel Project)

- **Portfolio:** https://rishabh-verma-portfolio-three.vercel.app
- **3D Sketch World:** https://rishabh-verma-portfolio-three.vercel.app/world/
- **GitHub:** https://github.com/RishuV19/rishabh-portfolio

## Featured Projects (Verified Live Links & Stacks)

| # | Project | Stack | Live Link |
|---|---|---|---|
| 01 | **Bharat Intelligence** | Next.js 16 · React 19 · TypeScript · Supabase · Three.js · D3.js · Leaflet | [bharat-intelligence-eight.vercel.app](https://bharat-intelligence-eight.vercel.app) |
| 02 | **CapAble Platform** | React · TypeScript · Node.js · FastAPI · scikit-learn · Firebase · Monaco Editor | [capable-alpha.vercel.app](https://capable-alpha.vercel.app) |
| 03 | **CogniFlow AI** | React · TypeScript · FastAPI · LangGraph · Groq Llama 3.3 · Gemini · PostgreSQL | [cogniflow-ai-analytics-dashboard.vercel.app](https://cogniflow-ai-analytics-dashboard.vercel.app) |
| 04 | **Aether Orbital** | React · Three.js · FastAPI · Python · SciPy | [frontend-silk-one-18fssednq0.vercel.app](https://frontend-silk-one-18fssednq0.vercel.app) |
| 05 | **ArcLight Urban OS** | Next.js 15 · TypeScript · Leaflet · Recharts · Tailwind CSS | [arclight-ai.vercel.app](https://arclight-ai.vercel.app) |
| 06 | **MailIQ Triage** | React 18 · Node.js · Neon PostgreSQL · Gmail API · Twilio Voice · Gemini 2.5 Flash | [stacksprint-uv4q.vercel.app](https://stacksprint-uv4q.vercel.app) |

### Additional Open-Source Builds
- **VendorHub** (Next.js 16 · Firebase · Razorpay · Gemini AI): [vendorhub-indol.vercel.app](https://vendorhub-indol.vercel.app) · [Repo](https://github.com/RishuV19/vendorhub)
- **Vectivora** (Flutter · NestJS · PostgreSQL · Redis · Prisma): [Repo](https://github.com/RishuV19/Vectivora)

## Repository Structure

```text
.
├── src/                  # Main portfolio (React 18, TypeScript, Tailwind CSS v3, Lenis, GSAP)
├── public/               # Active portfolio media, hand-drawn map layers & story illustrations
├── sketch-portfolio/     # 3D Sketch World (React 19, Three.js, React Three Fiber, Vite)
├── vercel.json           # Main portfolio Vercel build config
└── sketch-portfolio/vercel.json  # 3D Sketch World Vercel build config
```

## Local Development

```bash
# 1. Main portfolio (http://127.0.0.1:5173)
npm install
npm run dev

# 2. 3D Sketch World (http://127.0.0.1:5174)
cd sketch-portfolio
npm install
npm run dev
```

In production, `npm run build:all` builds the main portfolio into `dist/` and the 3D Sketch World into `dist/world/`, served together from **one single Vercel project** via `vercel.json` rewrites. `src/components/JourneyDiaryPortal.tsx` connects automatically to `/world/` (same-origin, zero CORS) and still supports overriding via `VITE_SKETCH_WORLD_URL`.

## Credits

The 3D Sketch World (`sketch-portfolio/`) builds upon [shajith23/sketch-portfolio](https://github.com/shajith23/sketch-portfolio), customized with Rishabh Verma's beige/burgundy palette, waving ink sketch avatar, and cross-origin `SKETCH_WORLD_READY` handshake.

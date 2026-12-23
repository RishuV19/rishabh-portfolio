import { useEffect, useRef } from 'react';

interface WebGLPaperTearProps {
  direction: 'open' | 'close';
  /** When true, user can drag/scroll to tear the paper; auto-completes past threshold. */
  interactive?: boolean;
  /** Already-loaded Sunset Harbor GIF element to paint onto the ripping sheet so THIS page tears open. */
  snapshotImg?: HTMLImageElement | null;
  /** Already-loaded hand-drawn 3D World map image to paint on the ripping sheet so it matches 1:1. */
  mapSnapshotImg?: HTMLImageElement | null;
  onComplete: () => void;
  onCancel?: () => void;
  startProgress?: number;
  paperColor?: string;
  inkColor?: string;
  durationMs?: number;
  headlineTop?: string;
  headlineAccent?: string;
  subline?: string;
}

interface CornerPaperTearProps {
  /** Whether the user is hovering the tear corner or its label. */
  hovered: boolean;
  /** Fired when pointer enters/leaves the corner grab zone directly. */
  onHoverChange?: (hover: boolean) => void;
  /** Fired when user drags, scrolls on corner, or clicks the corner tear. */
  onTriggerTear: (currentProgress: number) => void;
  paperColor?: string;
  revealColor?: string;
}

const N = 220;
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function buildNoise(count: number): number[] {
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = (i * 90) / count;
    return (
      Math.sin(t * 0.23) * 0.6 +
      Math.sin(t * 0.71 + 2) * 0.3 +
      Math.sin(t * 2.3 + 1) * 0.14 +
      (Math.random() - 0.5) * 0.3
    );
  });
}

// Cached Voronoi crease relief canvas so clicking/tearing NEVER stalls the main thread
let cachedPaperMap: HTMLCanvasElement | null = null;
function getCachedPaperMap(): HTMLCanvasElement {
  if (cachedPaperMap) return cachedPaperMap;
  const rw = 280;
  const rh = 180;
  const m = document.createElement('canvas');
  m.width = rw;
  m.height = rh;
  const ctx = m.getContext('2d');
  if (!ctx) return m;

  const img = ctx.createImageData(rw, rh);
  const rnd = (i: number, j: number, k: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const facet = (x: number, y: number, k: number) => {
    const cx = Math.floor(x);
    const cy = Math.floor(y);
    let sum = 0;
    let total = 0;
    for (let i = cx - 1; i <= cx + 1; i++) {
      for (let j = cy - 1; j <= cy + 1; j++) {
        const dx = x - i - rnd(i, j, k);
        const dy = y - j - rnd(i, j, k + 1);
        const wt = Math.exp(-14 * (dx * dx + dy * dy));
        sum +=
          wt *
          ((rnd(i, j, k + 2) - 0.5) +
            dx * (rnd(i, j, k + 3) - 0.5) * 2 +
            dy * (rnd(i, j, k + 4) - 0.5) * 2);
        total += wt;
      }
    }
    return total ? sum / total : 0;
  };

  for (let y = 0, n = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++, n += 4) {
      const wx = x + Math.sin(y * 0.08) * 5;
      const wy = y + Math.sin(x * 0.07) * 5;
      const v =
        128 +
        facet(wx / 58, wy / 58, 1) * 42 +
        facet(wx / 20, wy / 20, 9) * 16 +
        (Math.random() - 0.5) * 20;
      img.data[n] = img.data[n + 1] = img.data[n + 2] = v;
      img.data[n + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  cachedPaperMap = m;
  return m;
}

// Warm up cache during idle browser time right after module import
if (typeof window !== 'undefined') {
  const warm = () => {
    getCachedPaperMap();
  };
  if ('requestIdleCallback' in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
      warm
    );
  } else {
    globalThis.setTimeout(warm, 600);
  }
}

const VERT_SRC = `
  attribute vec2 a, t;
  attribute float s, al;
  uniform vec2 res, off;
  varying vec2 v;
  varying float k, va;
  void main() {
    v = t;
    k = s;
    va = al;
    vec2 q = (a + off) / res * 2.0 - 1.0;
    gl_Position = vec4(q.x, -q.y, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  uniform sampler2D img;
  uniform float mode;
  uniform vec3 revealCol;
  varying vec2 v;
  varying float k, va;
  void main() {
    if (mode < 2.5) {
      if (v.x < 0.0 || v.x > 1.0 || v.y < 0.0 || v.y > 1.0) discard;
    }
    if (mode < 0.5) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 0.026 * va);
    } else if (mode < 1.5) {
      vec3 c = texture2D(img, v).rgb * k;
      gl_FragColor = vec4(c * va, va);
    } else if (mode < 2.5) {
      float grain = 0.1 * (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - 0.5);
      vec3 col = vec3(0.97, 0.945, 0.90) * (k + grain);
      gl_FragColor = vec4(col * va, va);
    } else {
      float dCorner = length(vec2(1.0, 1.0) - v);
      float grain = 0.045 * (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - 0.5);
      float glow = smoothstep(0.24, 0.02, dCorner);
      vec3 base = revealCol * (0.78 + k * 0.28 + grain);
      vec3 col = mix(base, vec3(0.94, 0.72, 0.36), glow * 0.42);
      gl_FragColor = vec4(col * va, va);
    }
  }
`;

function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function createTearProgram(gl: WebGLRenderingContext) {
  const prog = gl.createProgram();
  if (!prog) return null;

  const vShader = gl.createShader(gl.VERTEX_SHADER)!;
  gl.shaderSource(vShader, VERT_SRC);
  gl.compileShader(vShader);
  gl.attachShader(prog, vShader);

  const fShader = gl.createShader(gl.FRAGMENT_SHADER)!;
  gl.shaderSource(fShader, FRAG_SRC);
  gl.compileShader(fShader);
  gl.attachShader(prog, fShader);

  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);

  const attrs: Array<readonly [string, number, number]> = [
    ['a', 2, 0],
    ['t', 2, 8],
    ['s', 1, 16],
    ['al', 1, 20],
  ];
  for (const [name, size, offset] of attrs) {
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 24, offset);
  }

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    prog,
    buf,
    tex,
    vShader,
    fShader,
    uRes: gl.getUniformLocation(prog, 'res'),
    uOff: gl.getUniformLocation(prog, 'off'),
    uMode: gl.getUniformLocation(prog, 'mode'),
    uRevealCol: gl.getUniformLocation(prog, 'revealCol'),
  };
}

function createRipAudio() {
  let audioCtx: AudioContext | null = null;
  let volumeNode: GainNode | null = null;
  const ensure = () => {
    if (audioCtx) {
      audioCtx.resume().catch(() => {});
      return;
    }
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      audioCtx = new AudioCtor();
      const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.03 ? 1 : 0.18);
      }
      const src = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      volumeNode = audioCtx.createGain();
      volumeNode.gain.value = 0;
      src.buffer = buf;
      src.loop = true;
      filter.type = 'bandpass';
      filter.frequency.value = 3200;
      filter.Q.value = 0.6;
      src.connect(filter).connect(volumeNode).connect(audioCtx.destination);
      src.start();
    } catch {
      // Ignore blocked audio contexts
    }
  };
  const setLevel = (level: number) => {
    if (volumeNode && audioCtx) {
      volumeNode.gain.setTargetAtTime(level, audioCtx.currentTime, 0.02);
    }
  };
  const close = () => {
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
      volumeNode = null;
    }
  };
  return { ensure, setLevel, close };
}

/**
 * Full-screen WebGL curling paper tear (instantaneous 0ms start thanks to cached Voronoi relief!).
 * Matches the live Invite screen 1:1 (GIF + headline + 4 doors + ledger + CTA + compass + Caveat notes).
 * When direction="close", reverses cleanly from torn-open -> sealed while an optional anti-clockwise
 * adventure compass-watch rewinds time overhead.
 */
export function WebGLPaperTear({
  direction,
  interactive = false,
  snapshotImg = null,
  mapSnapshotImg = null,
  onComplete,
  onCancel,
  startProgress = 0.22,
  paperColor = '#F6F1E7',
  inkColor = '#6E1423',
  durationMs = 1550,
  headlineTop = 'BORED ALREADY?',
  headlineAccent = 'EXPLORE MORE.',
  subline = 'Explore the hand-drawn world map — hover any landmark to paint it to life.',
}: WebGLPaperTearProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  const onCancelRef = useRef(onCancel);
  onCompleteRef.current = onComplete;
  onCancelRef.current = onCancel;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onCompleteRef.current();
      return;
    }

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true });
    if (!gl) {
      const t = window.setTimeout(() => onCompleteRef.current(), 320);
      return () => window.clearTimeout(t);
    }

    const gpu = createTearProgram(gl);
    if (!gpu) {
      onCompleteRef.current();
      return;
    }

    const noise = buildNoise(N);
    const audio = createRipAudio();
    audio.ensure();

    let W = window.innerWidth;
    let H = window.innerHeight;
    const face = document.createElement('canvas');
    const fctx = face.getContext('2d');

    const paintFace = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.min(Math.round(W * d), 1920);
      canvas.height = Math.min(Math.round(H * d), 1200);
      face.width = canvas.width;
      face.height = canvas.height;
      gl.viewport(0, 0, canvas.width, canvas.height);

      if (!fctx) return;
      fctx.setTransform(face.width / W, 0, 0, face.height / H, 0, 0);

      // Base warm cream sheet matching the portfolio
      fctx.fillStyle = paperColor;
      fctx.fillRect(0, 0, W, H);

      // Subtle dashed editorial registration lines matching live section
      fctx.save();
      fctx.strokeStyle = 'rgba(90, 70, 54, 0.16)';
      fctx.lineWidth = 1;
      fctx.setLineDash([10, 8]);
      fctx.beginPath();
      fctx.moveTo(46, 88);
      fctx.lineTo(W - 46, 86);
      fctx.moveTo(46, H - 30);
      fctx.lineTo(W - 180, H - 28);
      fctx.stroke();
      fctx.restore();

      const scale = Math.min(W / 1440, H / 860);
      const offX = (W - 1440 * scale) / 2;
      const offY = (H - 860 * scale) / 2 + 12 * scale;
      const sx = (v: number) => offX + v * scale;
      const sy = (v: number) => offY + v * scale;

      // 1. Paint exact Left Sunset Harbor GIF plate + Caveat notes + compass
      const gifSize = 420 * scale;
      const gx = sx(104);
      const gy = sy(196);
      if (snapshotImg && snapshotImg.complete && snapshotImg.naturalWidth > 0) {
        fctx.save();
        fctx.drawImage(snapshotImg, gx, gy, gifSize, gifSize);
        const fade = gifSize * 0.12;
        const gL = fctx.createLinearGradient(gx, 0, gx + fade, 0);
        gL.addColorStop(0, paperColor);
        gL.addColorStop(1, 'rgba(246,241,231,0)');
        fctx.fillStyle = gL;
        fctx.fillRect(gx - 2, gy - 2, fade + 4, gifSize + 4);
        const gR = fctx.createLinearGradient(gx + gifSize, 0, gx + gifSize - fade, 0);
        gR.addColorStop(0, paperColor);
        gR.addColorStop(1, 'rgba(246,241,231,0)');
        fctx.fillStyle = gR;
        fctx.fillRect(gx + gifSize - fade - 2, gy - 2, fade + 4, gifSize + 4);
        const gT = fctx.createLinearGradient(0, gy, 0, gy + fade);
        gT.addColorStop(0, paperColor);
        gT.addColorStop(1, 'rgba(246,241,231,0)');
        fctx.fillStyle = gT;
        fctx.fillRect(gx - 2, gy - 2, gifSize + 4, fade + 4);
        const gB = fctx.createLinearGradient(0, gy + gifSize, 0, gy + gifSize - fade);
        gB.addColorStop(0, paperColor);
        gB.addColorStop(1, 'rgba(246,241,231,0)');
        fctx.fillStyle = gB;
        fctx.fillRect(gx - 2, gy + gifSize - fade - 2, gifSize + 4, fade + 4);
        fctx.restore();
      }

      // Caveat annotations around GIF
      fctx.save();
      fctx.fillStyle = '#5A4636';
      fctx.font = `700 ${Math.round(25 * scale)}px "Caveat", cursive`;
      fctx.textAlign = 'left';
      fctx.fillText('Beyond the ordinary.', gx + 10 * scale, gy - 12 * scale);
      fctx.textAlign = 'right';
      fctx.fillText('The journey begins here \u2192', gx + gifSize - 6 * scale, gy + gifSize + 24 * scale);
      fctx.restore();

      // Small vintage compass circle bottom-left of GIF
      const cr = 30 * scale;
      const cx = gx + 6 * scale;
      const cy = gy + gifSize - 10 * scale;
      fctx.save();
      fctx.fillStyle = paperColor;
      fctx.strokeStyle = 'rgba(90,70,54,0.45)';
      fctx.lineWidth = 1.4;
      fctx.beginPath();
      fctx.arc(cx, cy, cr, 0, Math.PI * 2);
      fctx.fill();
      fctx.stroke();
      fctx.fillStyle = inkColor;
      fctx.beginPath();
      fctx.moveTo(cx, cy - cr * 0.65);
      fctx.lineTo(cx + 4 * scale, cy);
      fctx.lineTo(cx - 4 * scale, cy);
      fctx.closePath();
      fctx.fill();
      fctx.restore();

      // 2. Right Column: Exact Match of Live Invite Map Layout
      const rx = sx(622);
      const ry = sy(108);

      fctx.textAlign = 'left';
      fctx.fillStyle = inkColor;
      fctx.font = `600 ${Math.round(11 * scale)}px monospace`;
      fctx.fillText('—  BEYOND THE PORTFOLIO', rx, ry);

      fctx.font = `${Math.round(64 * scale)}px "Bebas Neue", Impact, sans-serif`;
      const maxHeadlineW = (1440 - 622 - 48) * scale;
      const fullHead = `${headlineTop} ${headlineAccent}`;
      const fullW = fctx.measureText(fullHead).width;
      const headScaleX = fullW > maxHeadlineW ? maxHeadlineW / fullW : 1;
      fctx.save();
      fctx.translate(rx, ry + 62 * scale);
      fctx.scale(headScaleX, 1);
      fctx.fillStyle = '#1C1817';
      fctx.fillText(`${headlineTop} `, 0, 0);
      const topW = fctx.measureText(`${headlineTop} `).width;
      fctx.fillStyle = inkColor;
      fctx.fillText(headlineAccent, topW, 0);
      fctx.restore();

      // Taped Parchment Map Card (left half of right column)
      const mapW = 350 * scale;
      const mapH = 334 * scale;
      const mx = rx;
      const my = ry + 96 * scale;
      fctx.save();
      fctx.translate(mx + mapW / 2, my + mapH / 2);
      fctx.rotate(-0.02);
      fctx.fillStyle = '#FAF6EE';
      fctx.strokeStyle = 'rgba(59, 42, 30, 0.24)';
      fctx.lineWidth = 1.2;
      fctx.fillRect(-mapW / 2, -mapH / 2, mapW, mapH);
      fctx.strokeRect(-mapW / 2, -mapH / 2, mapW, mapH);
      if (mapSnapshotImg && mapSnapshotImg.complete && mapSnapshotImg.naturalWidth > 0) {
        fctx.globalCompositeOperation = 'multiply';
        fctx.drawImage(
          mapSnapshotImg,
          -mapW / 2 + 12 * scale,
          -mapH / 2 + 12 * scale,
          mapW - 24 * scale,
          mapH - 24 * scale
        );
        fctx.globalCompositeOperation = 'source-over';
      }
      fctx.restore();

      // Right sub-column beside map: Legend + Ledger + CTA (wrapped cleanly inside frame width)
      const lx = mx + mapW + 30 * scale;
      const maxSubW = Math.max(120 * scale, offX + 1440 * scale - 44 * scale - lx);
      fctx.font = `italic ${Math.round(17 * scale)}px Georgia, serif`;
      fctx.fillStyle = '#635954';
      const subWords = subline.split(/\s+/);
      let subLine = '';
      let subY = my + 24 * scale;
      let linesUsed = 0;
      for (const word of subWords) {
        const test = subLine ? `${subLine} ${word}` : word;
        if (fctx.measureText(test).width > maxSubW && subLine && linesUsed < 1) {
          fctx.fillText(subLine, lx, subY);
          subLine = word;
          subY += 22 * scale;
          linesUsed++;
        } else {
          subLine = test;
        }
      }
      if (subLine) fctx.fillText(subLine, lx, subY, maxSubW);

      const rooms = ['I  ABOVE THE CLOUDS', 'II  THE OVERLOOK', 'III  THE PIER', 'IV  LATE NIGHT DESK'];
      rooms.forEach((rm, i) => {
        const py = my + (64 + i * 34) * scale;
        fctx.fillStyle = inkColor;
        fctx.beginPath();
        fctx.arc(lx + 4 * scale, py - 4 * scale, 3 * scale, 0, Math.PI * 2);
        fctx.fill();
        fctx.fillStyle = '#1C1817';
        fctx.font = `600 ${Math.round(10.5 * scale)}px monospace`;
        fctx.fillText(rm, lx + 16 * scale, py);
      });

      const ly = my + 220 * scale;
      fctx.fillStyle = inkColor;
      fctx.font = `700 ${Math.round(20 * scale)}px "Caveat", cursive`;
      fctx.fillText('Psst — best wandered with sound on.', lx, ly);

      // Solid burgundy CTA pill (with fallback if roundRect unavailable)
      const pillW = 246 * scale;
      const pillH = 48 * scale;
      const py = ly + 36 * scale;
      fctx.fillStyle = inkColor;
      fctx.beginPath();
      if (typeof fctx.roundRect === 'function') {
        fctx.roundRect(lx, py, pillW, pillH, pillH / 2);
      } else {
        fctx.rect(lx, py, pillW, pillH);
      }
      fctx.fill();
      fctx.fillStyle = paperColor;
      fctx.font = `600 ${Math.round(11 * scale)}px monospace`;
      fctx.textAlign = 'center';
      fctx.fillText('STEP INTO THE WORLD  \u2197', lx + pillW / 2, py + pillH * 0.58);

      // Instant cached Voronoi paper crease relief overlay (0ms stutter!)
      const rel = getCachedPaperMap();
      fctx.globalCompositeOperation = 'hard-light';
      fctx.globalAlpha = 0.58;
      fctx.drawImage(rel, 0, 0, W, H);
      fctx.globalAlpha = 1;
      fctx.globalCompositeOperation = 'source-over';

      // Light organic paper fibres (fast count)
      fctx.lineWidth = 0.55;
      for (let i = 0; i < 650; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const r = () => (Math.random() - 0.5) * 10;
        fctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.3)' : 'rgba(58,42,32,0.12)';
        fctx.beginPath();
        fctx.moveTo(x, y);
        fctx.quadraticCurveTo(x + r(), y + r(), x + r(), y + r());
        fctx.stroke();
      }

      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, face);
    };

    paintFace();

    const buildSide = (sg: number, tip: number, away: number, edgeOnly = 0) => {
      const L = Math.hypot(W, H);
      const dx = -W / L;
      const dy = -H / L;
      const nx = -dy * sg;
      const ny = dx * sg;
      const R = edgeOnly === 2 ? 7 : edgeOnly ? 1 : 12;
      const far = ((W * H) / L) * 1.02;
      const out: number[] = [];

      const vert = (i: number, j: number): [number, number, number, number, number, number] => {
        const u = i / N;
        const rag = noise[i] * Math.min(W, H) * 0.032 * Math.min(1, u * 8, (1 - u) * 8);
        const curl =
          Math.max(0, tip - u) *
          Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08)) *
          Math.min(W, H) *
          0.18;
        const v =
          edgeOnly === 2
            ? (j / R) * curl
            : edgeOnly
              ? j * (3 + Math.abs(noise[(i * 37) % N]) * 9)
              : far * (j / R) ** 1.4;
        const bx = W + dx * u * L;
        const by = H + dy * u * L;
        const x = bx + nx * (v + rag * sg * Math.max(0, 1 - (v / far) * 2));
        const y = by + ny * (v + rag * sg * Math.max(0, 1 - (v / far) * 2));
        const open = Math.max(0, tip - u);
        const near = 1 - Math.min(1, v / far);
        const gap = open ** 1.25 * L * 0.2 * (0.35 + 0.65 * near * near) + away * L;
        const lift =
          open * near ** 3 +
          (edgeOnly === 2 ? Math.sin((j / R) * Math.PI) * open * 0.5 : 0);
        const px = x + nx * gap - dx * lift * 48;
        const py = y + ny * gap - dy * lift * 48 - lift * 42 + away * away * H;
        const z = 1 + lift * 0.12;
        const shade =
          edgeOnly === 2
            ? 0.68 + 0.34 * Math.sin((j / R) * 2.3 + 0.3)
            : 1 +
              (sg > 0 ? 0.24 : -0.34) * open * near +
              0.08 * Math.sin((v / far) * 9) * open;
        return [W / 2 + (px - W / 2) * z, H / 2 + (py - H / 2) * z, x / W, y / H, shade, 1];
      };

      for (let i = 0; i < N; i++) {
        for (let j = 0; j < R; j++) {
          const a = vert(i, j);
          const b = vert(i + 1, j);
          const e = vert(i, j + 1);
          const d = vert(i + 1, j + 1);
          out.push(...a, ...b, ...e, ...b, ...d, ...e);
        }
      }
      return new Float32Array(out);
    };

    const drawMesh = (data: Float32Array, mode: number, off: number) => {
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
      gl.uniform1f(gpu.uMode, mode);
      gl.uniform2f(gpu.uOff, off, off);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
    };

    const renderFrame = (p: number) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(gpu.uRes, W, H);
      gl.uniform3fv(gpu.uRevealCol, hexToVec3(inkColor));
      if (p >= 2) return;

      let tip = 0.5 * smooth(clamp01(p)) + 0.55 * smooth(clamp01((p - 1) / 0.55));
      tip += Math.sin(p * 31) * 0.005 * clamp01(tip * 8);
      const away = smooth(clamp01((p - 1.45) / 0.55)) * 0.9;

      const sides = [-1, 1].map((sg) => ({ sg, body: buildSide(sg, tip, away) }));
      if (tip > 0) {
        for (const { body } of sides) {
          for (let o = 2; o <= 24; o += 4) drawMesh(body, 0, o);
        }
      }
      for (const { sg, body } of sides) {
        drawMesh(body, 1, 0);
        if (tip > 0) drawMesh(buildSide(sg, tip, away, 1), 2, 0);
        if (tip > 0 && sg < 0) drawMesh(buildSide(sg, tip, away, 2), 2, 0);
      }
    };

    let p = interactive ? startProgress : direction === 'open' ? startProgress : 2;
    let target = p;
    let speed = 0;
    let autoFinish = !interactive;
    let dragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragBase = startProgress;
    let finished = false;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive || autoFinish) return;
      audio.ensure();
      dragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragBase = target;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !dragging || autoFinish) return;
      const dx = dragStartX - e.clientX;
      const dy = dragStartY - e.clientY;
      const diag = (dx * 0.7 + dy * 0.7) / Math.max(Math.min(W, H) * 0.45, 220);
      target = Math.max(0, Math.min(2, dragBase + diag * 1.35));
      if (target >= 0.92) {
        dragging = false;
        autoFinish = true;
      }
    };

    const onPointerUp = () => {
      if (!interactive || !dragging || autoFinish) return;
      dragging = false;
      if (target >= 0.65) {
        autoFinish = true;
      } else {
        target = 0;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!interactive) return;
      e.preventDefault();
      audio.ensure();
      if (autoFinish) return;
      const delta = Math.max(-90, Math.min(90, e.deltaY * (e.deltaMode ? 30 : 1)));
      target = Math.max(0, Math.min(2, target + delta / 420));
      if (target >= 0.92) autoFinish = true;
    };

    if (interactive) {
      window.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('wheel', onWheel, { passive: false });
    }

    const onResize = () => paintFace();
    window.addEventListener('resize', onResize);

    // Paint first frame synchronously so zero flash occurs!
    renderFrame(p);

    let raf = 0;
    let start = performance.now();
    let autoFromP = p;
    const total = direction === 'open' ? durationMs : Math.round(durationMs * 1.05);

    const tick = (now: number) => {
      if (finished) return;
      const prevP = p;

      if (autoFinish && !interactive) {
        const k = clamp01((now - start) / total);
        p =
          direction === 'open'
            ? autoFromP +
              (2 - autoFromP) *
                (k < 0.36 ? smooth(k / 0.36) * 0.42 : 0.42 + smooth((k - 0.36) / 0.64) * 0.58)
            : (1 - smooth(k)) * 2;
        if (k >= 1) {
          finished = true;
          onCompleteRef.current();
          return;
        }
      } else if (autoFinish && interactive) {
        const rem = Math.max(540, (2 - autoFromP) * 580);
        const k = clamp01((now - start) / rem);
        p = autoFromP + (2 - autoFromP) * smooth(k);
        if (k >= 1) {
          finished = true;
          onCompleteRef.current();
          return;
        }
      } else {
        speed = (speed + (target - p) * 0.085) * 0.78;
        p += speed;
        if (target === 0 && p < 0.015 && Math.abs(speed) < 0.008) {
          finished = true;
          onCancelRef.current?.();
          return;
        }
        start = now;
        autoFromP = p;
      }

      renderFrame(p);

      const vel = Math.abs(p - prevP) * 18;
      const level = p > 0.02 && p < 1.65 ? Math.min(0.38, vel) * (0.4 + Math.random()) : 0;
      audio.setLevel(level);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      finished = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (interactive) {
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('wheel', onWheel);
      }
      try {
        gl.deleteBuffer(gpu.buf);
        gl.deleteTexture(gpu.tex);
        gl.deleteShader(gpu.vShader);
        gl.deleteShader(gpu.fShader);
        gl.deleteProgram(gpu.prog);
      } catch {
        // Ignore lost context cleanup errors
      }
      audio.close();
    };
  }, [
    direction,
    interactive,
    snapshotImg,
    mapSnapshotImg,
    startProgress,
    paperColor,
    inkColor,
    durationMs,
    headlineTop,
    headlineAccent,
    subline,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 z-[9995] w-full h-full ${
        interactive ? 'cursor-grab active:cursor-grabbing touch-none' : 'pointer-events-none'
      }`}
    />
  );
}

/**
 * Vintage Brass Adventure Compass-Watch Rewind Overlay played during reverse page rejoin.
 * Hands and compass needle sweep smoothly ANTI-CLOCKWISE as time rewinds and torn pages rejoin!
 */
export function TimeRewindCompass({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <>
      <style>{`
        @keyframes rewindHourCCW {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-420deg); }
        }
        @keyframes rewindMinuteCCW {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-1080deg); }
        }
        @keyframes rewindRingCCW {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-180deg); }
        }
        @keyframes compassFadeInOut {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.72); }
          18% { opacity: 1; transform: translate(-50%, -50%) scale(1.04); }
          82% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.86); }
        }
      `}</style>
      <div
        aria-hidden="true"
        className="fixed left-1/2 top-1/2 z-[9998] pointer-events-none flex flex-col items-center gap-3"
        style={{
          animation: 'compassFadeInOut 1.65s cubic-bezier(.22,1,.36,1) forwards',
        }}
      >
        {/* Brass Pocket-Watch Compass */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full drop-shadow-[0_18px_36px_rgba(28,12,8,0.48)]">
          {/* Top Winding Crown */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-6 h-5 rounded-t-md border-2 border-[#3B2614] bg-gradient-to-b from-[#F6D98B] via-[#C8943A] to-[#7C5318]" />
          <svg viewBox="0 0 160 160" className="w-full h-full">
            <defs>
              <radialGradient id="brassRim" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FBE7AE" />
                <stop offset="55%" stopColor="#C89238" />
                <stop offset="100%" stopColor="#6D4512" />
              </radialGradient>
              <radialGradient id="watchDial" cx="45%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#FFFBF0" />
                <stop offset="72%" stopColor="#EFE1C2" />
                <stop offset="100%" stopColor="#D6BE93" />
              </radialGradient>
            </defs>
            {/* Outer brass bezel */}
            <circle cx="80" cy="80" r="76" fill="url(#brassRim)" stroke="#2C1B0E" strokeWidth="3" />
            <circle cx="80" cy="80" r="65" fill="url(#watchDial)" stroke="#5A4024" strokeWidth="2" />

            {/* Outer rotating degree ring (spins anti-clockwise) */}
            <g style={{ transformOrigin: '80px 80px', animation: 'rewindRingCCW 1.6s cubic-bezier(.45,0,.2,1) forwards' }}>
              <circle cx="80" cy="80" r="59" fill="none" stroke="#6E1423" strokeWidth="1" strokeDasharray="3 5" opacity="0.55" />
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i * 30 * Math.PI) / 180;
                const x1 = 80 + Math.sin(a) * 52;
                const y1 = 80 - Math.cos(a) * 52;
                const x2 = 80 + Math.sin(a) * (i % 3 === 0 ? 62 : 58);
                const y2 = 80 - Math.cos(a) * (i % 3 === 0 ? 62 : 58);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={i % 3 === 0 ? '#6E1423' : '#4A3320'}
                    strokeWidth={i % 3 === 0 ? '2.6' : '1.4'}
                  />
                );
              })}
            </g>

            {/* Cardinal marks */}
            <text x="80" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="serif" fill="#6E1423">N</text>
            <text x="80" y="135" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="serif" fill="#4A3320">S</text>
            <text x="128" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="serif" fill="#4A3320">E</text>
            <text x="32" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="serif" fill="#4A3320">W</text>

            {/* Hour / Compass Needle spinning ANTI-CLOCKWISE */}
            <g style={{ transformOrigin: '80px 80px', animation: 'rewindHourCCW 1.6s cubic-bezier(.4,0,.2,1) forwards' }}>
              <polygon points="80,38 86,80 80,86 74,80" fill="#6E1423" />
              <polygon points="80,122 86,80 80,74 74,80" fill="#3B2A1E" opacity="0.6" />
            </g>

            {/* Fine Minute Hand whipping ANTI-CLOCKWISE */}
            <g style={{ transformOrigin: '80px 80px', animation: 'rewindMinuteCCW 1.6s cubic-bezier(.35,0,.2,1) forwards' }}>
              <line x1="80" y1="84" x2="80" y2="30" stroke="#1C1817" strokeWidth="2.4" strokeLinecap="round" />
            </g>

            {/* Center brass cap */}
            <circle cx="80" cy="80" r="6" fill="#C89238" stroke="#2C1B0E" strokeWidth="1.8" />
          </svg>
        </div>

        <span className="rounded-full bg-[#1C1817]/90 border border-[#C89238]/60 px-4 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F6F1E7] shadow-md whitespace-nowrap">
          Rewinding to Portfolio ↺
        </span>
      </div>
    </>
  );
}

/**
 * Live animated WebGL bottom-right corner tear rendered directly on the invitation section.
 * Instant 0ms start using cached Voronoi relief map. Supports click, drag up-left, AND wheel scroll!
 */
export function CornerPaperTear({
  hovered,
  onHoverChange,
  onTriggerTear,
  paperColor = '#F6F1E7',
  revealColor = '#6E1423',
}: CornerPaperTearProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitZoneRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(hovered);
  const triggerRef = useRef(onTriggerTear);
  hoveredRef.current = hovered;
  triggerRef.current = onTriggerTear;

  const dragRef = useRef({ active: false, startX: 0, startY: 0, extraP: 0, liveP: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    const gpu = createTearProgram(gl);
    if (!gpu) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const noise = buildNoise(N);
    let W = 1280;
    let H = 720;

    const paintSeamlessPaper = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(320, rect.width || window.innerWidth);
      H = Math.max(320, rect.height || window.innerHeight);
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.min(Math.round(W * d), 1920);
      canvas.height = Math.min(Math.round(H * d), 1200);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const face = document.createElement('canvas');
      face.width = 256;
      face.height = 256;
      const fctx = face.getContext('2d');
      if (fctx) {
        fctx.fillStyle = paperColor;
        fctx.fillRect(0, 0, 256, 256);
        const rel = getCachedPaperMap();
        fctx.globalCompositeOperation = 'hard-light';
        fctx.globalAlpha = 0.45;
        fctx.drawImage(rel, 0, 0, 256, 256);
        fctx.globalAlpha = 1;
        fctx.globalCompositeOperation = 'source-over';
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, face);
      }
    };

    paintSeamlessPaper();
    const ro = new ResizeObserver(paintSeamlessPaper);
    ro.observe(canvas);

    const buildPeakPoint = (
      i: number,
      sg: number,
      tip: number,
      vDist: number
    ): [number, number, number, number, number, number] => {
      const L = Math.hypot(W, H);
      const dx = -W / L;
      const dy = -H / L;
      const nx = -dy * sg;
      const ny = dx * sg;
      const u = i / N;
      const rag = noise[i] * Math.min(W, H) * 0.022 * Math.min(1, u * 8, (1 - u) * 8);
      const far = ((W * H) / L) * 0.72;
      const bx = W + dx * u * L;
      const by = H + dy * u * L;
      const x = bx + nx * (vDist + rag * sg * Math.max(0, 1 - (vDist / far) * 2));
      const y = by + ny * (vDist + rag * sg * Math.max(0, 1 - (vDist / far) * 2));
      const open = Math.max(0, tip - u);
      const near = 1 - Math.min(1, vDist / far);
      const gap = open ** 1.25 * L * 0.14 * (0.35 + 0.65 * near * near);
      const lift = open * near ** 3;
      const px = x + nx * gap - dx * lift * 28;
      const py = y + ny * gap - dy * lift * 28 - lift * 24;
      const z = 1 + lift * 0.09;
      const shade =
        1 + (sg > 0 ? 0.24 : -0.34) * open * near + 0.08 * Math.sin((vDist / far) * 9) * open;
      return [W / 2 + (px - W / 2) * z, H / 2 + (py - H / 2) * z, x / W, y / H, shade, open];
    };

    const buildLipBand = (sg: number, tip: number, edgeOnly = 0): Float32Array => {
      const L = Math.hypot(W, H);
      const R = edgeOnly === 2 ? 7 : edgeOnly ? 1 : 6;
      const maxI = Math.min(N, Math.ceil((tip + 0.025) * N));
      const maxBandPx = Math.min(W, H) * 0.11;
      const out: number[] = [];

      const vert = (i: number, j: number): [number, number, number, number, number, number] => {
        const u = i / N;
        const open = Math.max(0, tip - u);
        const curl =
          open * Math.sin(Math.PI * Math.min(1, u * 1.35 + 0.08)) * Math.min(W, H) * 0.2;
        const vDist =
          edgeOnly === 2
            ? (j / R) * curl
            : edgeOnly
              ? j * (3 + Math.abs(noise[(i * 37) % N]) * 9)
              : maxBandPx * (j / R) ** 1.35;

        const pt = buildPeakPoint(i, sg, tip, vDist);
        let alpha = 1;
        let shade = pt[4];

        if (edgeOnly === 0) {
          const distFade = clamp01(1 - (j / R) ** 1.4);
          const tipFade = clamp01((tip - u + 0.01) / 0.045);
          alpha = distFade * tipFade;
        } else if (edgeOnly === 1) {
          alpha = clamp01((tip - u) / 0.012);
          shade = 1.0;
        } else {
          alpha = clamp01((tip - u) / 0.02);
          shade = 0.72 + 0.3 * Math.sin((j / R) * 2.3 + 0.3);
        }

        if (edgeOnly === 2) {
          const liftExtra = Math.sin((j / R) * Math.PI) * open * 0.55;
          const dx = -W / L;
          const dy = -H / L;
          pt[0] -= dx * liftExtra * 34;
          pt[1] -= dy * liftExtra * 34 + liftExtra * 26;
        }

        return [pt[0], pt[1], pt[2], pt[3], shade, alpha];
      };

      for (let i = 0; i < maxI; i++) {
        for (let j = 0; j < R; j++) {
          const a = vert(i, j);
          const b = vert(i + 1, j);
          const e = vert(i, j + 1);
          const d = vert(i + 1, j + 1);
          out.push(...a, ...b, ...e, ...b, ...d, ...e);
        }
      }
      return new Float32Array(out);
    };

    const buildRevealGap = (tip: number): Float32Array => {
      const maxI = Math.min(N, Math.ceil((tip + 0.01) * N));
      const out: number[] = [];
      for (let i = 0; i < maxI; i++) {
        const a = buildPeakPoint(i, -1, tip, 0);
        const b = buildPeakPoint(i + 1, -1, tip, 0);
        const c = buildPeakPoint(i, 1, tip, 0);
        const d = buildPeakPoint(i + 1, 1, tip, 0);
        const sa = [a[0], a[1], a[2], a[3], 0.45, 1] as const;
        const sb = [b[0], b[1], b[2], b[3], 0.45, 1] as const;
        const sc = [c[0], c[1], c[2], c[3], 0.95, 1] as const;
        const sd = [d[0], d[1], d[2], d[3], 0.95, 1] as const;
        out.push(...sa, ...sb, ...sc, ...sb, ...sd, ...sc);
      }
      return new Float32Array(out);
    };

    const drawMesh = (data: Float32Array, mode: number, off: number) => {
      if (!data.length) return;
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
      gl.uniform1f(gpu.uMode, mode);
      gl.uniform2f(gpu.uOff, off, off);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
    };

    const startTime = performance.now();
    const isNarrow = () => W < 640;
    let p = reducedMotion ? (isNarrow() ? 0.24 : 0.36) : 0.0;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const intro = reducedMotion ? 1 : smooth(clamp01(elapsed / 0.95));
      const breathe = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.02;
      const idleCurl = isNarrow() ? 0.24 : 0.36;
      const hoverCurl = isNarrow() ? 0.34 : 0.45;
      const baseTarget = (hoveredRef.current ? hoverCurl : idleCurl) * intro + breathe;
      const target = Math.min(0.85, baseTarget + dragRef.current.extraP);
      p += (target - p) * (reducedMotion ? 1 : 0.11);
      dragRef.current.liveP = p;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(gpu.uRes, W, H);
      gl.uniform3fv(gpu.uRevealCol, hexToVec3(revealColor));

      const tip = 0.5 * smooth(clamp01(p)) + (reducedMotion ? 0 : Math.sin(elapsed * 4.2) * 0.002);
      if (tip > 0.008) {
        drawMesh(buildRevealGap(tip), 3, 0);
        const bodyNeg = buildLipBand(-1, tip, 0);
        const bodyPos = buildLipBand(1, tip, 0);
        for (let o = 2; o <= 20; o += 3) {
          drawMesh(bodyNeg, 0, o);
          drawMesh(bodyPos, 0, o);
        }
        drawMesh(bodyNeg, 1, 0);
        drawMesh(bodyPos, 1, 0);
        drawMesh(buildLipBand(-1, tip, 1), 2, 0);
        drawMesh(buildLipBand(1, tip, 1), 2, 0);
        drawMesh(buildLipBand(-1, tip, 2), 2, 0);
      }

      if (!reducedMotion) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      try {
        gl.deleteBuffer(gpu.buf);
        gl.deleteTexture(gpu.tex);
        gl.deleteShader(gpu.vShader);
        gl.deleteShader(gpu.fShader);
        gl.deleteProgram(gpu.prog);
      } catch {
        // Ignore lost context cleanup errors
      }
    };
  }, [paperColor, revealColor]);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current.active = true;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.extraP = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = dragRef.current.startX - e.clientX;
    const dy = dragRef.current.startY - e.clientY;
    const pull = Math.max(0, (dx + dy) / 200);
    dragRef.current.extraP = Math.min(0.6, pull);
    if (pull > 0.22) {
      dragRef.current.active = false;
      triggerRef.current(Math.max(0.26, dragRef.current.liveP * 0.58));
      dragRef.current.extraP = 0;
    }
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const wasTap = dragRef.current.extraP < 0.04;
    dragRef.current.active = false;
    dragRef.current.extraP = 0;
    if (wasTap) {
      triggerRef.current(Math.max(0.24, dragRef.current.liveP * 0.45));
    }
  };

  // Native non-passive wheel listener on the corner grab zone (avoids Chromium passive preventDefault error)
  useEffect(() => {
    const el = hitZoneRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 12) {
        e.preventDefault();
        e.stopPropagation();
        triggerRef.current(Math.max(0.24, dragRef.current.liveP * 0.52));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />
      {/* Interactive grab, tap & wheel-scroll hit zone kept compact on mobile so center CTAs remain clickable */}
      <div
        ref={hitZoneRef}
        role="button"
        tabIndex={0}
        aria-label="Tear or scroll to explore the 3D world"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerRef.current(0.25);
          }
        }}
        className="absolute bottom-0 right-0 z-30 w-[112px] h-[112px] sm:w-[270px] sm:h-[210px] cursor-grab active:cursor-grabbing touch-none focus:outline-none"
      />
    </>
  );
}

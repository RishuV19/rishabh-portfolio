import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { DossierShelfItem, ProjectItem } from '../data/portfolioData';

export type HallExhibit =
  | { type: 'project'; item: ProjectItem }
  | { type: 'dossier'; item: DossierShelfItem };

interface CurvedGalleryHallProps {
  exhibits: HallExhibit[];
  onClose: () => void;
  onSelectExhibit: (exhibit: HallExhibit) => void;
}

function getExhibitImageUrl(exhibit: HallExhibit): string {
  if (exhibit.type === 'project') return exhibit.item.renderImage;
  const id = exhibit.item.id;
  if (id === 'neurosync' || id === 'photonic-mask') return '/assets/render-neuro.jpg';
  if (id === 'iit-pre-ai' || id === 'iit-peace') return '/assets/render-aether.jpg';
  if (id === 'vibe-coding') return '/assets/render-cogniflow.jpg';
  return '/assets/render-bharat.jpg';
}

function drawExhibitCanvas(
  exhibit: HallExhibit,
  index: number,
  onRedraw?: (canvas: HTMLCanvasElement) => void
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 567;
  canvas.height = 763;

  const paint = (img?: HTMLImageElement) => {
    const ctx = canvas.getContext('2d')!;
    const accent =
      exhibit.type === 'project' ? exhibit.item.accent : exhibit.item.accentColor;
    const secondary =
      exhibit.type === 'project' ? exhibit.item.secondaryAccent : '#C47A52';

    const grad = ctx.createLinearGradient(0, 0, 567, 763);
    grad.addColorStop(0, '#18151F');
    grad.addColorStop(0.55, '#121017');
    grad.addColorStop(1, '#0C0A0F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 567, 763);

    if (img) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(img, 28, 92, 511, 430);
      const fade = ctx.createLinearGradient(0, 380, 0, 530);
      fade.addColorStop(0, 'rgba(12,10,15,0)');
      fade.addColorStop(1, '#0C0A0F');
      ctx.fillStyle = fade;
      ctx.fillRect(28, 380, 511, 150);
      ctx.restore();
    } else {
      const glow = ctx.createRadialGradient(283, 320, 12, 283, 320, 260);
      glow.addColorStop(0, `${accent}44`);
      glow.addColorStop(0.55, `${secondary}18`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 567, 763);
    }

    ctx.strokeStyle = 'rgba(242, 236, 226, 0.14)';
    ctx.strokeRect(28, 92, 511, 430);

    // Top badge
    ctx.fillStyle = accent;
    ctx.font = '500 17px "DM Mono", monospace';
    const topLabel =
      exhibit.type === 'project'
        ? `PROJECT ${exhibit.item.number} // ${exhibit.item.category.toUpperCase()}`
        : `${exhibit.item.kind} // ${exhibit.item.code}`;
    ctx.fillText(topLabel, 36, 62);

    // Title
    ctx.fillStyle = '#F2ECE2';
    ctx.font = '600 46px "Oswald", sans-serif';
    ctx.fillText(exhibit.item.title.toUpperCase().slice(0, 20), 36, 600);

    // Subtitle
    ctx.fillStyle = 'rgba(242, 236, 226, 0.74)';
    ctx.font = 'italic 22px "Newsreader", Georgia, serif';
    ctx.fillText(exhibit.item.subtitle.slice(0, 44), 36, 642);

    ctx.strokeStyle = 'rgba(242, 236, 226, 0.2)';
    ctx.beginPath();
    ctx.moveTo(36, 672);
    ctx.lineTo(531, 672);
    ctx.stroke();

    const tags =
      exhibit.type === 'project'
        ? exhibit.item.stack.slice(0, 3)
        : exhibit.item.tags.slice(0, 3);
    ctx.fillStyle = accent;
    ctx.font = '500 16px "DM Mono", monospace';
    ctx.fillText(tags.join('  ·  ').toUpperCase(), 36, 710);
  };

  paint();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    paint(img);
    onRedraw?.(canvas);
  };
  img.src = getExhibitImageUrl(exhibit);

  void index;
  return canvas;
}

function drawLabelCanvas(exhibit: HallExhibit): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 260;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 640, 260);

  ctx.fillStyle = '#F2ECE2';
  ctx.font = '500 50px "Newsreader", Georgia, serif';
  const top = exhibit.type === 'project' ? exhibit.item.title : exhibit.item.title;
  ctx.fillText(top.slice(0, 22), 24, 82);

  ctx.font = 'italic 40px "Newsreader", Georgia, serif';
  const mid =
    exhibit.type === 'project' ? exhibit.item.category : exhibit.item.orgOrStatus;
  ctx.fillText(mid.slice(0, 28), 24, 146);

  ctx.fillStyle = 'rgba(242, 236, 226, 0.72)';
  ctx.font = '400 26px "DM Mono", monospace';
  const meta =
    exhibit.type === 'project'
      ? `${exhibit.item.year.toUpperCase()} · ENGINEERING`
      : `${exhibit.item.decadeOrYear.toUpperCase()} · ${exhibit.item.kind}`;
  ctx.fillText(meta, 24, 210);
  return canvas;
}

function makeWallGradient(stops: [number, string][]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([pos, col]) => g.addColorStop(pos, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(512, 512, (512 * 12.2) / 18, 512, 512, 512);
  g.addColorStop(0, '#16141A');
  g.addColorStop(0.55, '#1F1D24');
  g.addColorStop(1, '#18161C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.save();
  ctx.translate(128, 186);
  ctx.scale(1, 1.3);
  const rad = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
  rad.addColorStop(0, 'rgba(255, 196, 120, 0.95)');
  rad.addColorStop(0.32, 'rgba(255, 196, 120, 0.59)');
  rad.addColorStop(0.66, 'rgba(255, 196, 120, 0.19)');
  rad.addColorStop(1, 'rgba(255, 196, 120, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(-128, -220, 256, 440);
  ctx.restore();

  // Vertical downward mask
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, 0, 0, 512);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.4, 'rgba(255,255,255,1)');
  mask.addColorStop(0.7, 'rgba(255,255,255,0.16)');
  mask.addColorStop(0.9, 'rgba(255,255,255,0)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rad = ctx.createRadialGradient(128, 128, 32, 128, 128, 128);
  rad.addColorStop(0, 'rgba(0,0,0,0.55)');
  rad.addColorStop(0.4, 'rgba(0,0,0,0.35)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export function CurvedGalleryHall({
  exhibits,
  onClose,
  onSelectExhibit,
}: CurvedGalleryHallProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [focusedExhibit, setFocusedExhibit] = useState<HallExhibit | null>(null);
  const [veilVisible, setVeilVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const controlsRef = useRef<{
    step: (dir: number) => void;
    stepBack: () => void;
  } | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 820);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isPortraitSmall = () =>
      window.innerWidth < 820 || (window.innerHeight > window.innerWidth && window.innerWidth <= 1100);

    const R = 18;
    const RIN = 12.2;
    const H = 6.2;
    const PW = 1.36;
    const PH = (1.36 * 763) / 567;
    const PY = 1.95;
    const STEP = (Math.PI * 2) / 36;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#26232C');
    scene.fog = new THREE.Fog('#26232C', 10, 46);

    const getFov = () => (window.innerWidth >= window.innerHeight ? 56 : 70);
    const camera = new THREE.PerspectiveCamera(
      getFov(),
      window.innerWidth / window.innerHeight,
      0.05,
      100
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Outer wall
    const outerWallMat = new THREE.MeshBasicMaterial({
      map: makeWallGradient([
        [0, '#1C1A21'],
        [0.2, '#2A2730'],
        [0.6, '#2A2730'],
        [0.86, '#25222B'],
        [1, '#18161C'],
      ]),
      side: THREE.BackSide,
    });
    const outerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 160, 1, true),
      outerWallMat
    );
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    // Inner pillar
    const innerWallMat = new THREE.MeshBasicMaterial({
      map: makeWallGradient([
        [0, '#1E1C23'],
        [0.3, '#2E2B35'],
        [0.8, '#2A2730'],
        [1, '#1A181F'],
      ]),
      side: THREE.FrontSide,
    });
    const innerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
      innerWallMat
    );
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    // Floor & Ceiling
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ map: makeFloorTexture() })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ color: '#211E26', side: THREE.BackSide })
    );
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = H;
    scene.add(ceiling);

    const glowTex = makeGlowTexture();
    const shadowTex = makeShadowTexture();

    const frameMeshes: THREE.Mesh[] = [];
    const disposables: { dispose: () => void }[] = [outerWallMat, innerWallMat, glowTex, shadowTex];

    interface PrintMeta {
      angle: number;
      isOuter: boolean;
      exhibit: HallExhibit;
      mesh: THREE.Mesh;
    }

    const exhibitTextures = exhibits.map((ex, i) => {
      let texRef: THREE.CanvasTexture | null = null;
      const c = drawExhibitCanvas(ex, i, () => {
        if (texRef) texRef.needsUpdate = true;
      });
      const tex = new THREE.CanvasTexture(c);
      texRef = tex;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const lc = drawLabelCanvas(ex);
      const lTex = new THREE.CanvasTexture(lc);
      lTex.colorSpace = THREE.SRGBColorSpace;
      disposables.push(tex, lTex);
      return { tex, lTex };
    });

    const addFrame = (angle: number, isOuter: boolean, idx: number) => {
      const exIdx = idx % exhibits.length;
      const exhibit = exhibits[exIdx];
      const { tex, lTex } = exhibitTextures[exIdx];

      const group = new THREE.Group();
      const rr = isOuter ? 17.98 : 12.22;
      group.position.set(rr * Math.cos(angle), 0, rr * Math.sin(angle));
      if (isOuter) {
        group.lookAt(0, 0, 0);
      } else {
        group.lookAt(2 * group.position.x, 0, 2 * group.position.z);
      }

      // Curved picture-light glow
      const glowGeo = new THREE.PlaneGeometry(1.75 * PW, 1.6 * PH, 32, 1);
      const posAttr = glowGeo.attributes.position;
      const sign = isOuter ? 1 : -1;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const sag = sign * (rr - Math.sqrt(Math.max(0.01, rr * rr - vx * vx)));
        posAttr.setZ(i, sag);
      }
      glowGeo.computeVertexNormals();
      const glowMesh = new THREE.Mesh(
        glowGeo,
        new THREE.MeshBasicMaterial({
          map: glowTex,
          transparent: true,
          depthWrite: false,
        })
      );
      glowMesh.position.set(0, PY + 0.276 * PH, 0.005);
      group.add(glowMesh);

      // Shadow
      const shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        })
      );
      shadowMesh.position.set(0.05, PY - 0.06, 0.01);
      group.add(shadowMesh);

      // Frame box
      const frameBox = new THREE.Mesh(
        new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06),
        new THREE.MeshBasicMaterial({ color: '#B8893E' })
      );
      frameBox.position.set(0, PY, 0.045);
      group.add(frameBox);

      // Print plane
      const printMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(PW, PH),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      printMesh.position.set(0, PY, 0.077);
      const meta: PrintMeta = { angle, isOuter, exhibit, mesh: printMesh };
      printMesh.userData = meta;
      group.add(printMesh);
      frameMeshes.push(printMesh);

      // Label
      const labelW = 0.92;
      const labelH = (0.92 * 260) / 640;
      const labelMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(labelW, labelH),
        new THREE.MeshBasicMaterial({ map: lTex, transparent: true })
      );
      labelMesh.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
      group.add(labelMesh);

      scene.add(group);
    };

    for (let s = 0; s < 36; s++) addFrame(s * STEP, true, s);
    for (let k = 0; k < 24; k++) addFrame((k + 0.5) * ((Math.PI * 2) / 24), false, k + 4);

    // Camera pose state
    const getWalkOffset = () => (isPortraitSmall() ? 0.14 + 0.9 * STEP : 0.14);
    const getWalkPose = (thVal: number) =>
      isPortraitSmall()
        ? { th: thVal, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 }
        : { th: thVal, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };

    const getFocusPose = (angle: number, isOuter: boolean) => {
      const portrait = isPortraitSmall();
      const dist = portrait ? 5.2 : 4.26;
      return {
        th: angle,
        r: isOuter ? R - dist : RIN + dist,
        yaw: isOuter ? Math.PI / 2 : -Math.PI / 2,
        y: portrait ? PY - 1.05 : PY - 0.52,
        pitch: 0,
      };
    };

    let targetTh = getWalkOffset();
    let cur = getWalkPose(targetTh);

    // Intro step-in from behind
    let introStart = performance.now();
    let introActive = !prefersReduced;
    if (introActive) {
      cur.th += 0.16;
      cur.r -= 0.35;
    }

    let focused: PrintMeta | null = null;
    let glide: {
      start: number;
      dur: number;
      from: typeof cur;
      to: typeof cur;
      entering: boolean;
    } | null = null;

    const startGlideTo = (toPose: typeof cur, entering: boolean) => {
      glide = {
        start: performance.now(),
        dur: prefersReduced ? 0 : 950,
        from: { ...cur },
        to: { ...toPose },
        entering,
      };
    };

    const stepBack = () => {
      if (!focused) return;
      focused = null;
      setFocusedExhibit(null);
      targetTh = cur.th + getWalkOffset();
      startGlideTo(getWalkPose(targetTh), false);
    };

    const step = (dir: number) => {
      if (focused) stepBack();
      const D = getWalkOffset();
      targetTh = (Math.round((targetTh - D) / STEP) - dir) * STEP + D;
    };

    controlsRef.current = { step, stepBack };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let moved = false;
    let downX = 0;
    let downY = 0;
    let downTarget = targetTh;

    const canvasEl = renderer.domElement;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (focused) stepBack();
      const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      targetTh += -d * 0.0016;
      if (prefersReduced) cur.th = targetTh;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      downX = e.clientX;
      downY = e.clientY;
      downTarget = targetTh;
      canvasEl.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (dragging) {
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if (Math.hypot(dx, dy) > 6) {
          moved = true;
          if (focused) stepBack();
          const sens = isPortraitSmall() ? 0.0042 : 0.0022;
          const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          targetTh = downTarget + delta * sens;
        }
      }

      // Hover check
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(frameMeshes, false);
      const hitMeta = hits.length > 0 ? (hits[0].object.userData as PrintMeta) : null;

      canvasEl.style.cursor = dragging ? 'grabbing' : hitMeta ? 'pointer' : 'grab';

      if (pillRef.current) {
        if (focused && hitMeta && hitMeta.mesh === focused.mesh) {
          pillRef.current.style.opacity = '1';
          pillRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        } else if (!isPortraitSmall()) {
          pillRef.current.style.opacity = '0';
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvasEl.style.cursor = 'grab';

      if (!moved) {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(frameMeshes, false);
        if (hits.length > 0) {
          const meta = hits[0].object.userData as PrintMeta;
          if (focused && focused.mesh === meta.mesh) {
            onSelectExhibit(meta.exhibit);
            return;
          }
          // Shortest angular copy
          let bestAngle = meta.angle;
          while (bestAngle - cur.th > Math.PI) bestAngle -= Math.PI * 2;
          while (bestAngle - cur.th < -Math.PI) bestAngle += Math.PI * 2;

          focused = meta;
          setFocusedExhibit(meta.exhibit);
          startGlideTo(getFocusPose(bestAngle, meta.isOuter), true);
        } else if (focused) {
          stepBack();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (focused) stepBack();
        else onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        step(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        step(-1);
      } else if (e.key === 'Enter' && focused) {
        onSelectExhibit(focused.exhibit);
      }
    };

    canvasEl.addEventListener('wheel', onWheel, { passive: false });
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      camera.fov = getFov();
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // Reveal veil
    const veilTimer = setTimeout(() => setVeilVisible(false), 120);

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (glide) {
        const t = glide.dur === 0 ? 1 : Math.min(1, (now - glide.start) / glide.dur);
        const easeTh = 1 - Math.pow(1 - t, 4);
        const easeYaw = 1 - Math.pow(1 - t, 2);
        const easeRest = 1 - Math.pow(1 - t, 3);

        cur.th = glide.from.th + (glide.to.th - glide.from.th) * easeTh;
        cur.yaw = glide.from.yaw + (glide.to.yaw - glide.from.yaw) * easeYaw;
        cur.r = glide.from.r + (glide.to.r - glide.from.r) * easeRest;
        cur.y = glide.from.y + (glide.to.y - glide.from.y) * easeRest;
        cur.pitch = glide.from.pitch + (glide.to.pitch - glide.from.pitch) * easeRest;

        if (t >= 1) {
          targetTh = cur.th;
          glide = null;
        }
      } else if (!focused) {
        const walkGoal = getWalkPose(targetTh);
        const follow = prefersReduced ? 1 : 1 - Math.exp(-dt / 0.36);

        if (introActive) {
          const it = Math.min(1, (now - introStart) / 1400);
          const expo = it === 1 ? 1 : 1 - Math.pow(2, -10 * it);
          cur.th = cur.th + (walkGoal.th - cur.th) * Math.max(follow, expo * 0.14);
          cur.r = cur.r + (walkGoal.r - cur.r) * Math.max(follow, expo * 0.18);
          if (it >= 1) introActive = false;
        } else {
          cur.th += (walkGoal.th - cur.th) * follow;
          cur.r += (walkGoal.r - cur.r) * follow;
        }
        cur.yaw += (walkGoal.yaw - cur.yaw) * follow;
        cur.y += (walkGoal.y - cur.y) * follow;
        cur.pitch += (walkGoal.pitch - cur.pitch) * follow;
      }

      // Apply camera pose
      const cx = cur.r * Math.cos(cur.th);
      const cz = cur.r * Math.sin(cur.th);
      camera.position.set(cx, cur.y, cz);

      const tangX = Math.sin(cur.th);
      const tangZ = -Math.cos(cur.th);
      const normX = Math.cos(cur.th);
      const normZ = Math.sin(cur.th);

      const dirX = Math.cos(cur.yaw) * tangX + Math.sin(cur.yaw) * normX;
      const dirZ = Math.cos(cur.yaw) * tangZ + Math.sin(cur.yaw) * normZ;
      camera.lookAt(cx + dirX, cur.y + cur.pitch, cz + dirZ);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      clearTimeout(veilTimer);
      cancelAnimationFrame(rafId);
      canvasEl.removeEventListener('wheel', onWheel);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvasEl.parentNode === container) container.removeChild(canvasEl);
    };
  }, [exhibits, onClose, onSelectExhibit]);

  return (
    <div className="fixed inset-0 z-[90] bg-[#2C2933] text-[#F2ECE2] select-none overflow-hidden">
      <div ref={mountRef} className="w-full h-full touch-none" />

      {/* Initial Veil */}
      <div
        className={`fixed inset-0 bg-[#2C2933] pointer-events-none transition-opacity duration-700 ${
          veilVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top HUD */}
      <div className="fixed top-0 inset-x-0 z-20 flex items-center justify-between px-5 sm:px-8 py-4 bg-gradient-to-b from-[#1A1720]/80 to-transparent pointer-events-none">
        <div className="flex items-center gap-4 pointer-events-auto">
          <span className="font-serif text-lg sm:text-xl font-medium tracking-tight text-[#F2ECE2]">
            Rishabh&apos;s Hall
          </span>
          <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border border-[#F2ECE2]/25 text-[#F2ECE2]/75">
            3D WebGL Gallery · {exhibits.length} Works
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-cursor="60"
          data-cursor-label="EXIT"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#F2ECE2]/35 bg-[#231F29]/80 backdrop-blur-md px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2ECE2] hover:bg-[#F2ECE2] hover:text-[#1F1D24] transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>Exit 3D Hall</span>
        </button>
      </div>

      {/* Left Arrows (Lanterns style) */}
      <div
        className={`fixed z-20 flex gap-2.5 ${
          isMobile ? 'left-4 bottom-6 flex-row' : 'left-7 top-1/2 -translate-y-1/2 flex-col'
        }`}
      >
        <button
          type="button"
          aria-label="Previous exhibit"
          onClick={() => controlsRef.current?.step(-1)}
          data-cursor="55"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-[1.5px] border-[#F2ECE2] flex items-center justify-center text-[#F2ECE2] hover:bg-[#F2ECE2] hover:text-[#2C2933] transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Next exhibit"
          onClick={() => controlsRef.current?.step(1)}
          data-cursor="55"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-[1.5px] border-[#F2ECE2] flex items-center justify-center text-[#F2ECE2] hover:bg-[#F2ECE2] hover:text-[#2C2933] transition-colors duration-200"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Right Hint */}
      <div
        className={`fixed z-20 pointer-events-none font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] leading-relaxed text-[#F2ECE2]/80 ${
          isMobile ? 'top-16 left-4 text-left' : 'right-7 bottom-28 text-right'
        }`}
      >
        {focusedExhibit ? (
          <>
            <div>Click the frame to open dossier</div>
            <div>Esc or click away to step back</div>
          </>
        ) : (
          <>
            <div>Scroll or drag to walk round</div>
            <div>Click any frame to look closer</div>
          </>
        )}
      </div>

      {/* Bottom Caption (Lanterns Oswald Condensed style) */}
      <div className="fixed left-5 sm:left-7 bottom-6 sm:bottom-8 z-20 pointer-events-none max-w-[85vw]">
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#F3B562] mb-1.5">
          {focusedExhibit
            ? focusedExhibit.type === 'project'
              ? `FOCUSING // ${focusedExhibit.item.title}`
              : `FOCUSING // ${focusedExhibit.item.title}`
            : 'YOU ARE WALKING PAST'}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-7">
          <h2
            className="font-oswald font-semibold uppercase text-[#F2ECE2] leading-[0.84] tracking-tight origin-bottom-left"
            style={{
              fontSize: isMobile ? 'clamp(2.2rem, 11vw, 3.6rem)' : 'clamp(3.5rem, 8vw, 7.5rem)',
              transform: 'scaleX(0.88)',
            }}
          >
            {isMobile ? 'ENGINEERING HALL' : 'ARCHIVAL HALL'}
          </h2>
          {focusedExhibit && (
            <button
              type="button"
              onClick={() => onSelectExhibit(focusedExhibit)}
              className="pointer-events-auto self-start sm:mb-2 border-b border-[#F2ECE2] pb-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2ECE2] hover:text-[#F3B562] hover:border-[#F3B562] transition-colors"
            >
              Open Full Dossier →
            </button>
          )}
        </div>
      </div>

      {/* Hover Pill */}
      <div
        ref={pillRef}
        className={`fixed top-0 left-0 z-30 pointer-events-none rounded-full bg-[#F2ECE2] text-[#1F1D24] font-mono text-[10px] uppercase tracking-[0.14em] px-3.5 py-2 shadow-xl transition-opacity duration-150 ${
          isMobile && focusedExhibit ? 'opacity-100 left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto' : 'opacity-0'
        }`}
        onClick={() => focusedExhibit && onSelectExhibit(focusedExhibit)}
      >
        OPEN DOSSIER
      </div>
    </div>
  );
}

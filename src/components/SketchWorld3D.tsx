import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ArrowUpRight, Compass, Map as MapIcon, RotateCcw, Sparkles } from 'lucide-react';
import { DOSSIER_SHELF, type DossierShelfItem } from '../data/portfolioData';

interface IslandDef {
  id: string;
  awardId: string;
  num: string;
  title: string;
  badge: string;
  date: string;
  image: string;
  pos: [number, number, number];
  rotY: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  accent: string;
}

const ISLANDS: IslandDef[] = [
  {
    id: 'i1',
    awardId: 'iit-pre-ai',
    num: '01',
    title: 'IIT Ropar Pre-AI',
    badge: '1st Prize · National',
    date: 'Feb 2026',
    image: '/assets/story-iit-preai.png',
    pos: [-8.2, 0.8, -5.0],
    rotY: 0.48,
    camPos: [-5.5, 1.35, -0.8],
    lookAt: [-8.2, 1.15, -5.0],
    accent: '#F3B562',
  },
  {
    id: 'i2',
    awardId: 'stack-sprint',
    num: '02',
    title: 'STACK SPRINT 1.0',
    badge: '1st Prize · CU',
    date: 'Mar 2026',
    image: '/assets/story-stacksprint.png',
    pos: [-4.6, 2.2, -11.4],
    rotY: 0.25,
    camPos: [-2.8, 2.55, -6.6],
    lookAt: [-4.6, 2.35, -11.4],
    accent: '#D9B892',
  },
  {
    id: 'i3',
    awardId: 'iit-peace',
    num: '03',
    title: 'Peace of Code',
    badge: '2nd Prize · ₹15,000',
    date: 'Apr 2026',
    image: '/assets/story-peaceofcode.png',
    pos: [0.6, 1.1, -16.8],
    rotY: 0.0,
    camPos: [0.6, 1.55, -11.5],
    lookAt: [0.6, 1.35, -16.8],
    accent: '#6EB5FF',
  },
  {
    id: 'i4',
    awardId: 'sih-winner',
    num: '04',
    title: 'Internal SIH Winner',
    badge: 'TEKATHON 5.0',
    date: '2026',
    image: '/assets/story-tekathon.png',
    pos: [5.6, 2.5, -12.0],
    rotY: -0.28,
    camPos: [3.6, 2.85, -7.2],
    lookAt: [5.6, 2.6, -12.0],
    accent: '#6BBF7A',
  },
  {
    id: 'i5',
    awardId: 'vibe-coding',
    num: '05',
    title: 'Vibe Coding Hack',
    badge: '2nd National · Online',
    date: 'Jun 2026',
    image: '/assets/story-vibecoding.png',
    pos: [9.0, 1.0, -5.6],
    rotY: -0.52,
    camPos: [5.9, 1.4, -1.6],
    lookAt: [9.0, 1.2, -5.6],
    accent: '#E882B4',
  },
  {
    id: 'i6',
    awardId: 'excellence-award',
    num: '06',
    title: 'Excellence Award',
    badge: 'Abhyutthanam · CU',
    date: 'May 2026',
    image: '/assets/story-excellence.png',
    pos: [0.0, 3.2, -25.0],
    rotY: 0.0,
    camPos: [0.0, 3.65, -19.2],
    lookAt: [0.0, 3.35, -25.0],
    accent: '#7A1626',
  },
];

const OVERVIEW_CAM = {
  pos: [0, 4.2, 6.2] as [number, number, number],
  lookAt: [0, 1.8, -12.0] as [number, number, number],
};

/**
 * Custom GLSL brush-stroke watercolor reveal shader inspired by
 * shajith23/sketch-portfolio's MIT-licensed PaintRevealMaterial.
 * Starts as a monochrome pencil-ink sketch and organically paints
 * full vibrant color from bottom-left to top-right as uProgress 0 -> 1.
 */
function createSketchPaintMaterial(texture: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uProgress: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uProgress;
      varying vec2 vUv;

      float paintRand(vec2 n) {
        return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
      }

      float paintNoise(vec2 p) {
        vec2 ip = floor(p);
        vec2 u = fract(p);
        u = u * u * (3.0 - 2.0 * u);
        float res = mix(
          mix(paintRand(ip), paintRand(ip + vec2(1.0, 0.0)), u.x),
          mix(paintRand(ip + vec2(0.0, 1.0)), paintRand(ip + vec2(1.0, 1.0)), u.x),
          u.y
        );
        return res * res;
      }

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        // Pencil sketch luminance version on warm cream paper
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        float ink = smoothstep(0.18, 0.78, lum);
        vec3 sketch = mix(vec3(0.14, 0.12, 0.11), vec3(0.96, 0.94, 0.89), ink);

        // Organic noise brush reveal from bottom-left to top-right
        float rn = paintNoise(vUv * 14.0) * 0.18;
        float maskValue = (1.0 - vUv.y) * 0.85 + vUv.x * 0.15 + rn;
        float threshold = uProgress * 1.45;
        float reveal = smoothstep(threshold, threshold - 0.12, maskValue);

        // Soft glowing watercolor leading edge while painting
        float edge = smoothstep(0.14, 0.0, abs(maskValue - threshold)) * (1.0 - step(0.99, uProgress)) * step(0.02, uProgress);
        vec3 col = mix(sketch, tex.rgb, reveal) + vec3(0.95, 0.72, 0.42) * edge * 0.35;

        gl_FragColor = vec4(col, tex.a);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
  });
}

/**
 * Hand-drawn origami PaperAirplane geometry adapted from
 * shajith23/sketch-portfolio (MIT License).
 */
function createPaperAirplane() {
  const group = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    0, 0, -1.5,
    -1.2, 0.05, 0.3,
    1.2, 0.05, 0.3,
    0, 0.15, -0.5,
    0, 0.12, 0.5,
    -0.3, 0.08, 0.8,
    0.3, 0.08, 0.8,
    0, 0.1, 0.6,
    0, -0.02, -1.5,
    -1.2, -0.02, 0.3,
    1.2, -0.02, 0.3,
    0, 0, 0.5,
  ]);
  const indices = [
    0, 1, 3, 1, 4, 3, 1, 5, 4, 5, 7, 4,
    0, 3, 2, 3, 4, 2, 4, 6, 2, 4, 7, 6,
    8, 11, 9, 8, 10, 11,
    0, 8, 1, 8, 9, 1, 1, 9, 5,
    0, 2, 8, 8, 2, 10, 2, 6, 10,
    5, 9, 11, 5, 11, 7, 6, 7, 11, 6, 11, 10,
  ];
  geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const body = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: 0xfaf6ee, side: THREE.DoubleSide })
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, 15),
    new THREE.LineBasicMaterial({ color: 0x3b332e })
  );
  body.add(edges);
  group.add(body);

  // Explicit top ridge crease line
  const ridgeGeo = new THREE.BufferGeometry();
  ridgeGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(
      new Float32Array([0, 0, -1.5, 0, 0.15, -0.5, 0, 0.12, 0.5, 0, 0.1, 0.6]),
      3
    )
  );
  group.add(new THREE.Line(ridgeGeo, new THREE.LineBasicMaterial({ color: 0x7a1626 })));

  group.scale.setScalar(0.55);
  return group;
}

function addInkEdges(mesh: THREE.Mesh, color = 0x2c2520, opacity = 0.85) {
  const line = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, 24),
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })
  );
  mesh.add(line);
}

export function SketchWorld3D({
  onInspectAward,
}: {
  onInspectAward: (item: DossierShelfItem) => void;
}) {
  const awardsMap = useMemo(() => {
    const m = new Map<string, DossierShelfItem>();
    DOSSIER_SHELF.forEach((d) => m.set(d.id, d));
    return m;
  }, []);

  // Jagged torn-paper polygon for PaperTransition wipe
  const tearClip = useMemo(() => {
    const pts: [number, number][] = [[50, 0]];
    for (let i = 1; i < 12; i++) {
      const y = (i / 12) * 100;
      const x = 50 + (Math.sin(i * 3.7) * 2.8);
      pts.push([x, y]);
    }
    pts.push([50, 100]);
    const left = `polygon(0% 0%, ${pts.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 0% 100%)`;
    const right = `polygon(100% 0%, 100% 100%, ${[...pts].reverse().map(([x, y]) => `${x}% ${y}%`).join(', ')})`;
    return { left, right };
  }, []);

  const mountRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetLookRef = useRef(new THREE.Vector3(...OVERVIEW_CAM.lookAt));
  const yawOffsetRef = useRef(0);
  const activeIdxRef = useRef<number | null>(null);
  const hoverIdxRef = useRef<number | null>(null);
  const dragRef = useRef({ active: false, startX: 0, startYaw: 0 });
  const materialsRef = useRef<THREE.ShaderMaterial[]>([]);
  const planeRef = useRef<THREE.Group | null>(null);
  const cloudsRef = useRef<THREE.Group[]>([]);

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [discovered, setDiscovered] = useState<number[]>([]);
  const [toastText, setToastText] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(true);
  const [tearState, setTearState] = useState<'idle' | 'closed' | 'opening'>('idle');

  const activeIsland = activeIdx !== null ? ISLANDS[activeIdx] : null;
  const activeAward = activeIsland ? awardsMap.get(activeIsland.awardId) : undefined;

  const focusIsland = useCallback((idx: number | null, useTear = false) => {
    const applyCamera = () => {
      setActiveIdx(idx);
      activeIdxRef.current = idx;
      yawOffsetRef.current = 0;

      const cam = cameraRef.current;
      if (!cam) return;

      const dest = idx === null ? OVERVIEW_CAM.pos : ISLANDS[idx].camPos;
      const look = idx === null ? OVERVIEW_CAM.lookAt : ISLANDS[idx].lookAt;

      gsap.killTweensOf(cam.position);
      gsap.killTweensOf(targetLookRef.current);

      gsap.to(cam.position, {
        x: dest[0],
        y: dest[1],
        z: dest[2],
        duration: useTear ? 0.05 : 1.35,
        ease: 'power3.inOut',
      });
      gsap.to(targetLookRef.current, {
        x: look[0],
        y: look[1],
        z: look[2],
        duration: useTear ? 0.05 : 1.35,
        ease: 'power3.inOut',
      });

      if (idx !== null) {
        setDiscovered((prev) => {
          if (prev.includes(idx)) return prev;
          setToastText(`Discovered ${ISLANDS[idx].num} · ${ISLANDS[idx].title}`);
          window.setTimeout(() => setToastText(null), 2600);
          return [...prev, idx];
        });
      }
    };

    if (useTear) {
      setTearState('closed');
      window.setTimeout(() => {
        applyCamera();
        setTearState('opening');
        window.setTimeout(() => setTearState('idle'), 850);
      }, 420);
    } else {
      applyCamera();
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5EFE2');
    scene.fog = new THREE.Fog('#F5EFE2', 16, 44);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(...OVERVIEW_CAM.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Subtle sketch paper sky grid far beneath the clouds
    const grid = new THREE.GridHelper(64, 32, 0xcab8a0, 0xded3c2);
    grid.position.y = -4.2;
    const gMat = grid.material as THREE.Material | THREE.Material[];
    (Array.isArray(gMat) ? gMat : [gMat]).forEach((m) => {
      m.transparent = true;
      m.opacity = 0.28;
    });
    scene.add(grid);

    // Origami Paper Airplane flying smoothly ahead of the camera
    const plane = createPaperAirplane();
    scene.add(plane);
    planeRef.current = plane;

    // Hand-drawn low-poly ink-edged clouds scattered in the sky
    cloudsRef.current = [];
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xfaf6ee, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 16; i++) {
      const cg = new THREE.Group();
      const puffs = 3 + (i % 2);
      for (let p = 0; p < puffs; p++) {
        const mesh = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.95 + (p === 1 ? 0.45 : 0), 0),
          cloudMat
        );
        mesh.scale.set(1.4, 0.55, 0.9);
        mesh.position.set((p - 1) * 1.15, (p % 2) * 0.22, 0);
        addInkEdges(mesh, 0x7c7063, 0.38);
        cg.add(mesh);
      }
      cg.position.set(
        (Math.random() - 0.5) * 34,
        -2.0 + Math.random() * 7.5,
        -2.0 - Math.random() * 28
      );
      scene.add(cg);
      cloudsRef.current.push(cg);
    }

    // Build 6 Floating Achievement Cloud-Islands using PaintRevealMaterial shader
    const loader = new THREE.TextureLoader();
    const clickables: THREE.Object3D[] = [];
    materialsRef.current = [];

    ISLANDS.forEach((isl, idx) => {
      const group = new THREE.Group();
      group.position.set(...isl.pos);
      group.rotation.y = isl.rotY;

      // Floating sketch rock/cloud base beneath each art canvas
      const baseRock = new THREE.Mesh(
        new THREE.ConeGeometry(1.7, 1.35, 6),
        new THREE.MeshBasicMaterial({ color: 0xebe0cc })
      );
      baseRock.rotation.x = Math.PI;
      baseRock.position.y = -0.82;
      addInkEdges(baseRock, 0x2c2520, 0.72);
      group.add(baseRock);

      // Soft ink-edged ribbon path line connecting to next island
      if (idx < ISLANDS.length - 1) {
        const next = ISLANDS[idx + 1];
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(...isl.pos),
          new THREE.Vector3(
            (isl.pos[0] + next.pos[0]) * 0.5,
            Math.max(isl.pos[1], next.pos[1]) + 1.8,
            (isl.pos[2] + next.pos[2]) * 0.5
          ),
          new THREE.Vector3(...next.pos)
        );
        const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
        scene.add(
          new THREE.Line(
            lineGeo,
            new THREE.LineDashedMaterial({ color: 0x7a1626, dashSize: 0.45, gapSize: 0.35, transparent: true, opacity: 0.42 })
          )
        );
      }

      // Crisp cream paper board backing
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(2.85, 2.02, 0.1),
        new THREE.MeshBasicMaterial({ color: 0xfaf6ee })
      );
      board.position.set(0, 0.85, 0);
      addInkEdges(board, 0x1c1817, 1);
      board.userData = { islandIndex: idx };
      group.add(board);
      clickables.push(board);

      // Real PaintRevealMaterial GLSL shader art surface (sketch -> watercolor!)
      const tex = loader.load(isl.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      const paintMat = createSketchPaintMaterial(tex);
      materialsRef.current.push(paintMat);

      const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 1.8), paintMat);
      artMesh.position.set(0, 0.85, 0.06);
      artMesh.userData = { islandIndex: idx };
      group.add(artMesh);
      clickables.push(artMesh);

      // Accent top ink tab
      const tab = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.16, 0.14),
        new THREE.MeshBasicMaterial({ color: isl.accent })
      );
      tab.position.set(-0.78, 1.94, 0.02);
      addInkEdges(tab, 0x1c1817, 1);
      group.add(tab);

      scene.add(group);
    });

    // Raycaster for hover paint reveal + click teleport
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { active: true, startX: e.clientX, startYaw: yawOffsetRef.current };
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      hoverIdxRef.current = hits.length > 0 ? (hits[0].object.userData.islandIndex as number) : null;
      renderer.domElement.style.cursor = hoverIdxRef.current !== null ? 'pointer' : dragRef.current.active ? 'grabbing' : 'grab';

      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.startX;
        yawOffsetRef.current = Math.max(-0.55, Math.min(0.55, dragRef.current.startYaw - dx * 0.0028));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      dragRef.current.active = false;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return;
      if (hoverIdxRef.current !== null) {
        focusIsland(hoverIdxRef.current, true);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop: smoothly paint hovered/active islands with watercolor & fly paper airplane!
    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Update watercolor paint reveal uniform on each island
      materialsRef.current.forEach((mat, idx) => {
        const target = activeIdxRef.current === idx || hoverIdxRef.current === idx ? 1.0 : 0.0;
        mat.uniforms.uProgress.value += (target - mat.uniforms.uProgress.value) * 0.055;
      });

      // Gentle drifting ink clouds
      cloudsRef.current.forEach((c, i) => {
        c.position.x += Math.sin(t * 0.25 + i) * 0.004;
      });

      // Paper airplane orbits gracefully in front of camera
      if (planeRef.current) {
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        const dest = camera.position
          .clone()
          .add(forward.multiplyScalar(4.4))
          .add(new THREE.Vector3(Math.sin(t * 0.9) * 0.55, -0.78 + Math.cos(t * 1.4) * 0.16, 0));
        planeRef.current.position.lerp(dest, 0.08);
        planeRef.current.lookAt(targetLookRef.current);
        planeRef.current.rotation.z = Math.sin(t * 1.1) * 0.14;
      }

      const look = targetLookRef.current.clone();
      if (activeIdxRef.current === null && Math.abs(yawOffsetRef.current) > 0.001) {
        look.x += yawOffsetRef.current * 5.2;
      }
      camera.lookAt(look);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [focusIsland]);

  return (
    <section
      id="sketch-world"
      aria-label="3D Sketch Sky World"
      className="relative w-full h-[calc(100vh-4rem)] min-h-[580px] overflow-hidden border-t border-b border-[#1C1817]/15 bg-[#F5EFE2] text-[#1C1817]"
    >
      {/* Pure Three.js Sketch Sky Canvas */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Torn-Paper Wipe Transition (inspired by PaperTransition.jsx) */}
      {tearState !== 'idle' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
          <div
            className="absolute inset-0 bg-[#F6F1E7] border-r-2 border-[#1C1817]/40 transition-transform duration-700 ease-in-out"
            style={{
              clipPath: tearClip.left,
              transform: tearState === 'closed' ? 'translateX(0%)' : 'translateX(-105%) rotate(-2deg)',
            }}
          />
          <div
            className="absolute inset-0 bg-[#EFE6D5] border-l-2 border-[#1C1817]/40 transition-transform duration-700 ease-in-out"
            style={{
              clipPath: tearClip.right,
              transform: tearState === 'closed' ? 'translateX(0%)' : 'translateX(105%) rotate(2deg)',
            }}
          />
        </div>
      )}

      {/* Achievement Discovered Toast (inspired by AchievementPopup.jsx) */}
      {toastText && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 rounded-full border-2 border-[#1C1817] bg-[#F3B562] px-4 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1C1817] shadow-[0_4px_0_#1C1817]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{toastText}</span>
        </div>
      )}

      {/* Top HUD */}
      <div className="pointer-events-none absolute top-5 left-5 right-5 z-20 flex items-start justify-between gap-4">
        <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border-2 border-[#1C1817] bg-[#FAF6EE]/95 px-4 py-2 shadow-[0_4px_0_#1C1817]">
          <Compass className="w-4 h-4 text-[#7A1626]" />
          <div>
            <div className="font-bebas text-lg tracking-wider leading-none text-[#1C1817]">
              3D SKETCH SKY · {discovered.length}/6 DISCOVERED
            </div>
            <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#7A1626]">
              Hover any island to paint watercolor · Click to fly with paper tear
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => focusIsland(null, false)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#FAF6EE]/95 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] shadow-[0_3px_0_#1C1817] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#7A1626]" />
            <span>Sky Overview</span>
          </button>
          <button
            type="button"
            onClick={() => setMapOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAF6EE] shadow-[0_3px_0_#1C1817] cursor-pointer"
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>{mapOpen ? 'Hide Map' : 'Sky Map'}</span>
          </button>
        </div>
      </div>

      {/* Selected Achievement Dossier Card */}
      {activeIsland && (
        <div className="absolute right-5 bottom-24 z-20 w-[300px] sm:w-[330px] rounded-xl border-2 border-[#1C1817] bg-[#FAF6EE]/95 p-4 shadow-[0_8px_0_#1C1817] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#7A1626]">
              {activeIsland.num} · {activeIsland.badge}
            </span>
            <span className="font-mono text-[9.5px] text-[#635954]">{activeIsland.date}</span>
          </div>
          <h3 className="font-bebas text-3xl leading-none text-[#1C1817]">
            {activeIsland.title}
          </h3>
          {activeAward && (
            <p className="text-xs leading-relaxed text-[#4E4641]">{activeAward.summary}</p>
          )}
          <div className="flex items-center gap-2 pt-1">
            {activeAward && (
              <button
                type="button"
                onClick={() => onInspectAward(activeAward)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#7A1626] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#FAF6EE] hover:bg-[#520B17] transition-colors cursor-pointer"
              >
                <span>Open Full Dossier</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => focusIsland(null, false)}
              className="rounded-full border border-[#1C1817]/30 px-3 py-2 font-mono text-[10px] uppercase text-[#1C1817] hover:bg-[#1C1817]/10 cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Bottom Sky Map Teleport Pills */}
      {mapOpen && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full border-2 border-[#1C1817] bg-[#FAF6EE]/95 p-1.5 shadow-[0_4px_0_#1C1817] max-w-[96vw] overflow-x-auto">
          {ISLANDS.map((isl, idx) => {
            const active = activeIdx === idx;
            return (
              <button
                key={isl.id}
                type="button"
                onClick={() => focusIsland(idx, true)}
                className="whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-all cursor-pointer"
                style={{
                  background: active ? '#7A1626' : 'transparent',
                  color: active ? '#FAF6EE' : '#1C1817',
                }}
              >
                {isl.num} · {isl.title.split(' ')[0]}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

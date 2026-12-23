import * as THREE from 'three';

const CREAM = 0xf6f1e7;
const PARCHMENT = 0xefe5d2;
const INK = 0x1c1817;
const BURGUNDY = 0x7e1d2c;
const GOLD = 0xd8aa4c;

/** Organic hand-inked parchment ocean surface texture */
function createStorybookWaterTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EFE6D5';
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 64) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 64);
      grad.addColorStop(0, 'rgba(218, 204, 180, 0.42)');
      grad.addColorStop(0.5, 'rgba(246, 241, 231, 0.14)');
      grad.addColorStop(1, 'rgba(218, 204, 180, 0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, w, h);
    }

    ctx.strokeStyle = 'rgba(28, 24, 23, 0.25)';
    ctx.lineCap = 'round';
    for (let row = 0; row < 16; row++) {
      const baseY = row * 64 + 32;
      const amp = 7 + (row % 3) * 3;
      const phase = row * 1.1;
      ctx.lineWidth = row % 2 === 0 ? 2.4 : 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y =
          baseY +
          Math.sin((x / w) * Math.PI * 4 + phase) * amp +
          Math.cos((x / w) * Math.PI * 8 - phase * 0.7) * (amp * 0.3);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft radial feathered foam V-wake (eliminates any white rectangle edge!) */
function createWakeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, 'rgba(255,252,245,0)');
    grad.addColorStop(0.65, 'rgba(255,252,245,0.45)');
    grad.addColorStop(1, 'rgba(255,252,245,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(244, 54);
    ctx.quadraticCurveTo(130, 10, 14, 20);
    ctx.lineTo(14, 108);
    ctx.quadraticCurveTo(130, 118, 244, 74);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(28,24,23,0.2)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(238, 52);
    ctx.quadraticCurveTo(135, 22, 46, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(238, 76);
    ctx.quadraticCurveTo(135, 106, 46, 102);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TurntableStop {
  angle: number; // 0..180 degrees relative to camera (0 = bow head-on, 90 = right broadside, 180 = stern)
  url: string;
}

const TURNTABLE_STOPS: TurntableStop[] = [
  { angle: 0, url: '/assets/voyage/turntable/000_bow.png' },
  { angle: 45, url: '/assets/voyage/turntable/045_bow3q.png' },
  { angle: 90, url: '/assets/voyage/turntable/090_side.png' },
  { angle: 135, url: '/assets/voyage/turntable/135_stern3q.png' },
  { angle: 155, url: '/assets/voyage/turntable/155_stern_q.png' },
  { angle: 180, url: '/assets/voyage/turntable/180_stern.png' },
];

export interface GalleonRig {
  group: THREE.Group;
  shipLayers: THREE.Group;
  pennants: THREE.Mesh[];
  wakeMesh: THREE.Mesh;
  /**
   * Smoothly swaps the illustrated galleon sprite across 10 full 360° angles
   * (0° head-on bow -> 45° -> 90° side -> 135° -> 155° -> 180° stern -> mirrored 205°..315°).
   */
  updateAngle: (relYawDeg: number) => void;
  /** Optional override for specific hero shots (e.g., Prologue 45° bow, Stop spyglass 0° bow) */
  forceAngle: (absDeg: number, mirror?: boolean) => void;
  dispose: () => void;
}

/**
 * True 10-Angle Illustrated 3D Galleon Turntable built from 6 hand-inked sprites
 * (`public/assets/voyage/turntable/*.png`) + symmetric port-side mirrors, grounded on
 * our rolling 3D parchment ocean with feathered V-wake & elliptical waterline shadow.
 */
export function buildGalleonRig(): GalleonRig {
  const group = new THREE.Group();
  const shipLayers = new THREE.Group();
  group.add(shipLayers);

  const loader = new THREE.TextureLoader();
  const texMap = new Map<number, THREE.Texture>();
  TURNTABLE_STOPS.forEach((s) => {
    const tex = loader.load(s.url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    texMap.set(s.angle, tex);
  });

  // Normalized canvas ratio from cutout script: 1024 x 900
  const shipW = 20.4;
  const shipH = shipW * (900 / 1024);

  const primaryMat = new THREE.MeshBasicMaterial({
    map: texMap.get(45)!,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    depthWrite: true,
  });

  const shipMesh = new THREE.Mesh(new THREE.PlaneGeometry(shipW, shipH), primaryMat);
  // Bottom baseline sits cleanly right along the rolling water surface
  shipMesh.position.set(0, shipH * 0.455, 0);
  shipLayers.add(shipMesh);

  // Subtle soft elliptical water contact shadow right beneath keel
  const shadowShape = new THREE.Shape(
    new THREE.EllipseCurve(0, 0, 7.2, 2.8, 0, Math.PI * 2, false, 0).getPoints(32)
  );
  const shadowMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shadowShape),
    new THREE.MeshBasicMaterial({
      color: INK,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.18, 0);
  group.add(shadowMesh);

  // 5 Festive Victory Pennants rising above main rigging (visible at Finale!)
  const pennants: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const pm = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.72, 3),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? BURGUNDY : GOLD })
    );
    pm.rotation.z = Math.PI;
    pm.position.set(-2.4 + t * 4.8, shipH * 0.88 - Math.abs(t - 0.5) * 0.55, 0.2);
    pm.visible = false;
    shipLayers.add(pm);
    pennants.push(pm);
  }

  // Soft feathered foam wake ribbon trailing behind stern
  const wakeTex = createWakeTexture();
  const wakeMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 4.8),
    new THREE.MeshBasicMaterial({
      map: wakeTex,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(-9.5, 0.22, -1.5);
  group.add(wakeMesh);

  const applyStop = (angleKey: number, mirror: boolean) => {
    const nextTex = texMap.get(angleKey) || texMap.get(90)!;
    if (primaryMat.map !== nextTex) {
      primaryMat.map = nextTex;
      primaryMat.needsUpdate = true;
    }
    const targetScaleX = mirror ? -1 : 1;
    shipMesh.scale.x = targetScaleX;
  };

  const updateAngle = (relYawDeg: number) => {
    // Normalize into 0..360
    const norm = ((relYawDeg % 360) + 360) % 360;
    const mirror = norm > 180;
    const absDeg = mirror ? 360 - norm : norm; // 0..180

    let best = TURNTABLE_STOPS[0].angle;
    let bestDiff = Infinity;
    for (const s of TURNTABLE_STOPS) {
      const diff = Math.abs(absDeg - s.angle);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = s.angle;
      }
    }
    applyStop(best, mirror && best !== 0 && best !== 180);
  };

  const forceAngle = (absDeg: number, mirror = false) => {
    let best = TURNTABLE_STOPS[0].angle;
    let bestDiff = Infinity;
    for (const s of TURNTABLE_STOPS) {
      const diff = Math.abs(absDeg - s.angle);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = s.angle;
      }
    }
    applyStop(best, mirror && best !== 0 && best !== 180);
  };

  return {
    group,
    shipLayers,
    pennants,
    wakeMesh,
    updateAngle,
    forceAngle,
    dispose: () => {
      texMap.forEach((t) => t.dispose());
      wakeTex.dispose();
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
          else m.dispose();
        }
      });
    },
  };
}

/** Monumental 3D Island node with subtle coastal mound, foam ring, and studio landmark */
export function buildIslandNode(
  imageUrl: string,
  scaleW: number,
  scaleH: number,
  radius = 8.8
): { group: THREE.Group; landmark: THREE.Sprite } {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.78, radius * 1.15, 1.4, 20),
    new THREE.MeshStandardMaterial({ color: 0xe3d7c2, roughness: 0.96 })
  );
  base.position.y = 0.2;
  group.add(base);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.1, radius * 1.38, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.15;
  group.add(ring);

  const tex = new THREE.TextureLoader().load(imageUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const landmark = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.04 })
  );
  landmark.scale.set(scaleW, scaleH, 1);
  landmark.position.y = 0.8 + scaleH * 0.45;
  group.add(landmark);

  return { group, landmark };
}

/** Rolling hand-inked parchment ocean surface */
export function buildOceanSurface(): {
  group: THREE.Group;
  updateWaves: (t: number, stormFactor: number, scrollX: number, scrollZ: number) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const waterTex = createStorybookWaterTexture();
  const geo = new THREE.PlaneGeometry(260, 280, 48, 52);
  geo.rotateX(-Math.PI / 2);

  const basePos = new Float32Array(geo.attributes.position.array);
  const mat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: PARCHMENT,
    roughness: 0.92,
    metalness: 0.02,
  });
  const water = new THREE.Mesh(geo, mat);
  group.add(water);

  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const updateWaves = (t: number, stormFactor: number, scrollX: number, scrollZ: number) => {
    const amp = 0.45 + stormFactor * 0.65;
    waterTex.offset.set(scrollX * 0.015 + t * 0.012, -scrollZ * 0.015 + t * 0.006);
    for (let i = 0; i < posAttr.count; i++) {
      const bx = basePos[i * 3];
      const bz = basePos[i * 3 + 2];
      const y =
        Math.sin(bx * 0.095 + t * 1.1) * amp * 0.65 +
        Math.cos(bz * 0.085 - t * 0.9) * amp * 0.52;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
  };

  return {
    group,
    updateWaves,
    dispose: () => {
      geo.dispose();
      waterTex.dispose();
      mat.dispose();
    },
  };
}

export const SKY_MOODS = {
  morning: new THREE.Color(CREAM),
  storm: new THREE.Color(0xdcc9c4),
  sunrise: new THREE.Color(0xf6e6c8),
};


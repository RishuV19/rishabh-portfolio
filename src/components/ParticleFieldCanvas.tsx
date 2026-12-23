import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

interface ParticleFieldCanvasProps {
  ready: boolean;
  dimmed?: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 position2;
  attribute vec3 position3;
  attribute vec3 position4;
  attribute float scale;
  attribute float aSeed;

  uniform float uProgress;
  uniform float uIntro;
  uniform float uTime;
  uniform vec2 uCursor;
  uniform float uOpacity;

  varying float vScale;
  varying float vVawe;
  varying vec3 vWorldPos;
  varying float vSeed;

  void main() {
    float seg = clamp(uProgress, 0.0, 0.999) * 3.0;
    float idx = floor(seg);
    float f = fract(seg);

    vec3 posA = position;
    vec3 posB = position2;

    if (idx >= 1.0 && idx < 2.0) {
      posA = position2;
      posB = position3;
    } else if (idx >= 2.0) {
      posA = position3;
      posB = position4;
    }

    vec3 mixed = mix(posA, posB, smoothstep(0.01, 0.99, f));

    float waveBase = sin(smoothstep(0.08, 0.92, f) * 3.14159265);
    float vawe = pow(max(waveBase, 0.0), 3.0);

    vec3 pos = mixed * (1.0 + vawe * 2.1);
    vec4 world = modelMatrix * vec4(pos, 1.0);
    world.xyz += normalize(normal) * vawe * 5.2 * (0.4 + scale * 0.8);

    float sf = scale * 2.0 - 1.0;
    float off = aSeed * 10.0;
    float shimmer = (0.05 + vawe * 0.2) * sf;
    world.x += sin(uTime * (0.6 + scale * 0.7) + off) * shimmer;
    world.y += cos(uTime * (0.6 + scale * 0.7) + off) * shimmer;

    vec2 diff = world.xy - uCursor;
    float dist = length(diff);
    float near = 1.0 - smoothstep(0.0, 4.0, dist);
    world.xyz += normalize(vec3(diff + vec2(0.0001), 1.0)) * near * (0.6 + vawe);

    gl_Position = projectionMatrix * viewMatrix * world;

    float baseSize = clamp(6.0 * scale, 2.0, 6.0);
    float pulse = (sin(uTime * 4.5 + off) * 0.5 + 0.5) * 1.8 * sf;
    gl_PointSize = 1.42 * (baseSize + pulse - 1.4 * vawe * sf) + near * 11.5;

    vScale = scale;
    vVawe = vawe;
    vWorldPos = world.xyz;
    vSeed = aSeed;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uIntro;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  varying float vScale;
  varying float vVawe;
  varying vec3 vWorldPos;
  varying float vSeed;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    float strength = smoothstep(0.7, 0.82, 1.0 - 2.0 * d);
    if (strength <= 0.01) discard;

    float n = noise3D((vWorldPos + vec3(uTime * 0.4)) * 0.5);
    float pct = clamp(n * 1.9 - 0.45, 0.0, 1.0);
    vec3 col = mix(uColorB, uColorA, pct);
    col = mix(col, uColorC, smoothstep(0.75, 1.0, vSeed) * 0.45);

    float depthFade = 1.0 - smoothstep(1.0, -3.5, vWorldPos.z) * 0.78;
    float alpha = strength * vScale * uIntro * depthFade * (1.0 - vVawe * 0.3) * uOpacity;

    gl_FragColor = vec4(col * strength, alpha);
  }
`;

// LITHO twinkling dot-grain post-processing shader
const GrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uSize: { value: 260 },
    uDpr: { value: 1 },
    uIntro: { value: 0 },
    uTime: { value: 0 },
    uBg: { value: new THREE.Color('#0c0c0c') },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uSize;
    uniform float uDpr;
    uniform float uIntro;
    uniform float uTime;
    uniform vec3 uBg;
    varying vec2 vUv;

    float random2(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    }

    void main() {
      vec4 sceneCol = texture2D(tDiffuse, vUv);
      vec2 st = gl_FragCoord.xy / uResolution;
      float aspect = uResolution.y / max(1.0, uResolution.x);
      st.y *= aspect;

      vec2 ipos = floor(st * uSize);
      float dotVal = (1.0 - smoothstep(0.1, 0.32, length(ipos + 0.5 - st * uSize))) / (uDpr * uDpr);
      dotVal *= random2(ipos * (1.0 + fract(uTime * 0.13) * 0.05));

      float tcp = max(sceneCol.r, max(sceneCol.g, sceneCol.b));
      vec2 center = vec2(0.5, 0.5 * aspect) * uDpr;
      float falloff = max(0.0, (uDpr * uDpr) - length(center - st));
      vec3 grainCol = uBg + vec3(dotVal * 0.14 * falloff * uIntro);
      vec3 outCol = mix(uBg + sceneCol.rgb, grainCol, 1.0 - smoothstep(0.0, 0.22, tcp));

      gl_FragColor = vec4(outCol, 1.0);
    }
  `,
};

function buildSculptures(count: number) {
  const pos1 = new Float32Array(count * 3); // Modernist Pavilion & Gyroscope
  const pos2 = new Float32Array(count * 3); // Ribbed Architectural Dome (LITHO)
  const pos3 = new Float32Array(count * 3); // Aether Orbital Constellation
  const pos4 = new Float32Array(count * 3); // Fluted Ionic Column & Helix
  const normals = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const t = i / count;

    // 1. Neural Core + Gyroscope Rings
    if (i < count * 0.44) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const r = 2.4 + (Math.random() > 0.72 ? Math.random() * 0.95 : (Math.random() - 0.5) * 0.14);
      pos1[i3] = r * Math.sin(v) * Math.cos(u);
      pos1[i3 + 1] = r * Math.cos(v) + 0.4;
      pos1[i3 + 2] = r * Math.sin(v) * Math.sin(u);
    } else if (i < count * 0.84) {
      const ring = i % 3;
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const R = 4.25 + ring * 0.58;
      const tube = 0.22 + Math.random() * 0.12;
      const x = (R + tube * Math.cos(v)) * Math.cos(u);
      const y = tube * Math.sin(v);
      const z = (R + tube * Math.cos(v)) * Math.sin(u);
      const tilt = ring === 0 ? 0.58 : ring === 1 ? -0.68 : 1.15;
      pos1[i3] = x;
      pos1[i3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt) + 0.4;
      pos1[i3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
    } else {
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 5.4;
      pos1[i3] = Math.cos(a) * r;
      pos1[i3 + 1] = (Math.random() - 0.5) * 4.0 + 0.4;
      pos1[i3 + 2] = Math.sin(a) * r;
    }

    // 2. LITHO Ribbed Architectural Dome (24 ribs + oculus + plinth)
    const ribs = 24;
    if (i < count * 0.68) {
      const ribIdx = i % ribs;
      const baseTheta = (ribIdx / ribs) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
      const phi = 0.18 + Math.random() * (Math.PI * 0.46);
      const R = 4.8;
      pos2[i3] = R * Math.sin(phi) * Math.cos(baseTheta);
      pos2[i3 + 1] = R * Math.cos(phi) - 1.85;
      pos2[i3 + 2] = R * Math.sin(phi) * Math.sin(baseTheta);
    } else if (i < count * 0.85) {
      const isTop = i % 2 === 0;
      const theta = Math.random() * Math.PI * 2;
      const R = isTop ? 0.9 : 4.82;
      const yBase = isTop ? 2.75 : -1.84;
      pos2[i3] = (R + (Math.random() - 0.5) * 0.18) * Math.cos(theta);
      pos2[i3 + 1] = yBase + (Math.random() - 0.5) * 0.14;
      pos2[i3 + 2] = (R + (Math.random() - 0.5) * 0.18) * Math.sin(theta);
    } else {
      const theta = Math.random() * Math.PI * 2;
      const R = 3.5 + Math.random() * 1.5;
      pos2[i3] = R * Math.cos(theta);
      pos2[i3 + 1] = -2.05 + (Math.random() - 0.5) * 0.18;
      pos2[i3 + 2] = R * Math.sin(theta);
    }

    // 3. Aether Orbital Constellation
    if (i < count * 0.36) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const r = 2.15 + (Math.random() - 0.5) * 0.08;
      pos3[i3] = r * Math.sin(v) * Math.cos(u);
      pos3[i3 + 1] = r * Math.cos(v);
      pos3[i3 + 2] = r * Math.sin(v) * Math.sin(u);
    } else {
      const shell = i % 4;
      const a = Math.random() * Math.PI * 2;
      const R = 3.2 + shell * 0.98 + (Math.random() - 0.5) * 0.12;
      const x = Math.cos(a) * R;
      const y = (Math.random() - 0.5) * 0.14;
      const z = Math.sin(a) * R;
      const rot = shell * 0.58 - 0.65;
      pos3[i3] = x * Math.cos(rot) - y * Math.sin(rot);
      pos3[i3 + 1] = x * Math.sin(rot) + y * Math.cos(rot);
      pos3[i3 + 2] = z;
    }

    // 4. Fluted Ionic Column & Helix
    if (i < count * 0.58) {
      const flutes = 18;
      const fIdx = i % flutes;
      const theta = (fIdx / flutes) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
      const h = (Math.random() - 0.5) * 8.2;
      const taper = 1.5 - h * 0.065;
      pos4[i3] = taper * Math.cos(theta);
      pos4[i3 + 1] = h;
      pos4[i3 + 2] = taper * Math.sin(theta);
    } else {
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const y = (t * 2 - 1) * 4.3;
      const angle = y * 1.45 + strand;
      const r = 2.75 + (Math.random() - 0.5) * 0.24;
      pos4[i3] = r * Math.cos(angle);
      pos4[i3 + 1] = y;
      pos4[i3 + 2] = r * Math.sin(angle);
    }

    const nu = Math.random() * Math.PI * 2;
    const nv = Math.acos(2 * Math.random() - 1);
    normals[i3] = Math.sin(nv) * Math.cos(nu);
    normals[i3 + 1] = Math.cos(nv);
    normals[i3 + 2] = Math.sin(nv) * Math.sin(nu);

    scales[i] = Math.random();
    seeds[i] = Math.random();
  }

  // Shuffle pos1 so morph bursts look organic (LITHO)
  for (let n = count - 1; n > 0; n--) {
    const j = Math.floor(Math.random() * n);
    for (let k = 0; k < 3; k++) {
      const tmp = pos1[n * 3 + k];
      pos1[n * 3 + k] = pos1[j * 3 + k];
      pos1[j * 3 + k] = tmp;
    }
  }

  return { pos1, pos2, pos3, pos4, normals, scales, seeds };
}

export function ParticleFieldCanvas({ ready, dimmed = false }: ParticleFieldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(ready);
  const dimmedRef = useRef(dimmed);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    dimmedRef.current = dimmed;
  }, [dimmed]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 768;
    const count = isMobile ? 24000 : 58000;
    const dpr = Math.min(window.devicePixelRatio, 2);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 0, prefersReduced ? 12 : 54);

    const renderer = new THREE.WebGLRenderer({
      antialias: window.devicePixelRatio < 2,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const { pos1, pos2, pos3, pos4, normals, scales, seeds } = buildSculptures(count);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos1, 3));
    geometry.setAttribute('position2', new THREE.BufferAttribute(pos2, 3));
    geometry.setAttribute('position3', new THREE.BufferAttribute(pos3, 3));
    geometry.setAttribute('position4', new THREE.BufferAttribute(pos4, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uProgress: { value: 0 },
      uIntro: { value: prefersReduced ? 1 : 0 },
      uTime: { value: 0 },
      uCursor: { value: new THREE.Vector2(-99, -99) },
      uOpacity: { value: isMobile ? 0.5 : 0.92 },
      uColorA: { value: new THREE.Color('#D9B892') },
      uColorB: { value: new THREE.Color('#C47A52') },
      uColorC: { value: new THREE.Color('#F3B562') },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const cloud = new THREE.Points(geometry, material);
    scene.add(cloud);

    // 700 Background Dust Points
    const dustCount = 700;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 24;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xd9b892,
      size: 0.05,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Cursor Glow Sprite (desktop only)
    let glowSprite: THREE.Sprite | null = null;
    if (!isMobile) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      const rad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      rad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      rad.addColorStop(0.5, 'rgba(243, 181, 98, 0.35)');
      rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 256, 256);
      const glowTex = new THREE.CanvasTexture(c);
      glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.14 })
      );
      glowSprite.scale.set(2.2, 2.2, 1);
      scene.add(glowSprite);
    }

    // EffectComposer + RenderPass + GrainPass (LITHO)
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const grainPass = new ShaderPass(GrainShader);
    const getGrainSize = (w: number) =>
      w < 540 ? 40 : w < 768 ? 80 : w < 1020 ? 120 : w < 1400 ? 200 : 280;
    grainPass.uniforms.uResolution.value.set(window.innerWidth * dpr, window.innerHeight * dpr);
    grainPass.uniforms.uSize.value = getGrainSize(window.innerWidth);
    grainPass.uniforms.uDpr.value = dpr;
    grainPass.uniforms.uIntro.value = prefersReduced ? 1 : 0;
    composer.addPass(grainPass);

    const rayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1);
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-0.85, -0.45);
    const hitPoint = new THREE.Vector3(-99, -99, 1);
    let hideGlow = false;

    const onPointerMove = (e: PointerEvent) => {
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      const el = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      hideGlow = !!el;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const updateScale = () => {
      const aspect = window.innerWidth / window.innerHeight;
      const s = Math.min(1, aspect / 1.25, window.innerHeight / 720);
      cloud.scale.setScalar(Math.max(0.55, s));
    };
    updateScale();

    const onResize = () => {
      const newDpr = Math.min(window.devicePixelRatio, 2);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(newDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
      grainPass.uniforms.uResolution.value.set(
        window.innerWidth * newDpr,
        window.innerHeight * newDpr
      );
      grainPass.uniforms.uSize.value = getGrainSize(window.innerWidth);
      grainPass.uniforms.uDpr.value = newDpr;
      updateScale();
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let smoothScroll = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReduced) {
        uniforms.uTime.value += dt;
        grainPass.uniforms.uTime.value += dt;
      }

      if (readyRef.current && uniforms.uIntro.value < 1) {
        uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt * 0.85);
        grainPass.uniforms.uIntro.value = uniforms.uIntro.value;
      }

      const targetZ = readyRef.current ? 12 : 54;
      camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 3.6);

      const targetOp = dimmedRef.current ? 0.14 : isMobile ? 0.5 : 0.92;
      uniforms.uOpacity.value += (targetOp - uniforms.uOpacity.value) * Math.min(1, dt * 5);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      smoothScroll += (targetProgress - smoothScroll) * Math.min(1, dt * 4.5);
      uniforms.uProgress.value = smoothScroll;

      camera.position.x += (pointerNdc.x * 3.6 - camera.position.x) * Math.min(1, dt * 4);
      camera.position.y += (pointerNdc.y * 2.6 - camera.position.y) * Math.min(1, dt * 4);
      camera.lookAt(0, 0, 0);

      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(rayPlane, hitPoint)) {
        uniforms.uCursor.value.lerp(new THREE.Vector2(hitPoint.x, hitPoint.y), Math.min(1, dt * 4));
        if (glowSprite) {
          glowSprite.position.lerp(new THREE.Vector3(hitPoint.x, hitPoint.y, 1), Math.min(1, dt * 6));
          const targetGlowScale = hideGlow ? 0.01 : 2.2;
          glowSprite.scale.x += (targetGlowScale - glowSprite.scale.x) * Math.min(1, dt * 10);
          glowSprite.scale.y = glowSprite.scale.x;
        }
      }

      if (!prefersReduced) {
        cloud.rotation.y = Math.sin(uniforms.uTime.value * 0.5) * 0.15 + smoothScroll * Math.PI * 1.1;
        cloud.rotation.z = Math.sin(-uniforms.uTime.value * 0.5) * 0.15;
        dust.rotation.y = smoothScroll * Math.PI * 2;
        dust.rotation.x = smoothScroll * Math.PI * 2;
      }

      composer.render();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}

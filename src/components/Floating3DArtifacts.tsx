import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type ShapeKind = 'icosa' | 'torusKnot' | 'gyro' | 'octa';

export function Floating3DObject({
  shape,
  color = '#F3B562',
  className = '',
}: {
  shape: ShapeKind;
  color?: string;
  className?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const size = 210;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    camera.position.z = 4.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const light1 = new THREE.DirectionalLight('#ffffff', 2.4);
    light1.position.set(3, 4, 5);
    scene.add(light1);

    const light2 = new THREE.PointLight(color, 3.2, 15);
    light2.position.set(-3, -2, 3);
    scene.add(light2);

    const amb = new THREE.AmbientLight('#D7E2EA', 0.55);
    scene.add(amb);

    const group = new THREE.Group();
    const solidMat = new THREE.MeshStandardMaterial({
      color: '#1b1922',
      metalness: 0.78,
      roughness: 0.22,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
    });

    let geo: THREE.BufferGeometry;
    if (shape === 'icosa') {
      geo = new THREE.IcosahedronGeometry(1.15, 0);
    } else if (shape === 'torusKnot') {
      geo = new THREE.TorusKnotGeometry(0.75, 0.24, 96, 16);
    } else if (shape === 'gyro') {
      geo = new THREE.TorusGeometry(0.98, 0.18, 20, 48);
    } else {
      geo = new THREE.OctahedronGeometry(1.18, 1);
    }

    const solid = new THREE.Mesh(geo, solidMat);
    const wire = new THREE.Mesh(geo, wireMat);
    wire.scale.setScalar(1.04);
    group.add(solid, wire);

    if (shape === 'gyro') {
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.25 }));
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.08, 16, 40), wireMat);
      ring2.rotation.x = Math.PI / 2;
      group.add(inner, ring2);
    }

    scene.add(group);

    let hoverBoost = 0;
    const onEnter = () => { hoverBoost = 1; };
    const onLeave = () => { hoverBoost = 0; };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const spd = 1 + hoverBoost * 1.8;
      group.rotation.y += 0.009 * spd;
      group.rotation.x = Math.sin(t * 0.7) * 0.35;
      group.position.y = Math.sin(t * 1.4) * 0.12;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      geo.dispose();
      solidMat.dispose();
      wireMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [color, shape]);

  return (
    <div
      ref={mountRef}
      data-cursor="70"
      data-cursor-label="3D"
      className={`w-[130px] h-[130px] sm:w-[170px] sm:h-[170px] md:w-[210px] md:h-[210px] flex items-center justify-center [&>canvas]:w-full [&>canvas]:h-full ${className}`}
    />
  );
}

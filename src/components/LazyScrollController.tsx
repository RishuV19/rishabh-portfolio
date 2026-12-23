import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface LazyScrollControllerProps {
  disabled?: boolean;
  /** Classic butter-smooth Lenis lerp (0.075–0.1 is silky without mushy lag). */
  lerp?: number;
}

/**
 * Official Lenis 1.3.32 + GSAP ScrollTrigger single-loop integration:
 * - Single shared rAF driven by gsap.ticker with lagSmoothing(0)
 * - Uses native Lenis options (anchors, smoothKeyboard, stopInertiaOnNavigate, respectReducedMotion)
 * - Avoids allowNestedScroll DOM-tree walking on every wheel tick for zero-jank 60fps scrolling
 * - Respects data-lenis-prevent / data-native-scroll="true" for nested scroll areas (modals/drawers)
 */
export function LazyScrollController({
  disabled = false,
  lerp = 0.085,
}: LazyScrollControllerProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const lenis = new Lenis({
      lerp,
      autoRaf: false,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.0,
      syncTouch: false,
      autoResize: true,
      anchors: { offset: -64 },
      smoothKeyboard: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
      allowNestedScroll: false,
      prevent: (node) =>
        Boolean(node?.closest?.('[data-native-scroll="true"], [data-lenis-prevent]')),
    });

    lenisRef.current = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    // Official GSAP ScrollTrigger sync: one ticker, zero tearing
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);

    // Notify listeners (e.g. sticky Diary runway) that Lenis is mounted and ready
    window.dispatchEvent(new CustomEvent('lenis-ready', { detail: lenis }));

    const refreshTimer = window.setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 250);
    const onLoad = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', onLoad);

    const onProgrammaticScroll = (ev: Event) => {
      const custom = ev as CustomEvent<{ top?: number; immediate?: boolean; duration?: number }>;
      const dest = typeof custom.detail?.top === 'number' ? custom.detail.top : 0;
      lenis.scrollTo(Math.max(0, dest), {
        immediate: custom.detail?.immediate ?? false,
        duration: custom.detail?.duration ?? 1.15,
      });
    };

    window.addEventListener('lazy-scroll-to', onProgrammaticScroll);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('lazy-scroll-to', onProgrammaticScroll);
      gsap.ticker.remove(onTick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, [lerp]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (disabled) lenis.stop();
    else {
      lenis.resize();
      lenis.start();
    }
  }, [disabled]);

  return null;
}

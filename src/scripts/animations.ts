import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

let activeCtx: gsap.Context | null = null;
let initialized = false;

function cleanupAnimations() {
  if (activeCtx) {
    activeCtx.revert();
    activeCtx = null;
  }
}

function setupAnimations() {
  cleanupAnimations();

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    activeCtx = gsap.context(() => {
      // 1. Kinetic Hero Headline Reveal (< 0.65s, GPU-composited)
      const heroHeadline = document.querySelector<HTMLElement>('[data-hero-headline]');
      if (heroHeadline) {
        const split = new SplitText(heroHeadline, { type: 'lines,words' });
        gsap.from(split.words, {
          yPercent: 28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.03,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      // 2. Hero supporting reveal
      const heroReveals = document.querySelectorAll<HTMLElement>('[data-hero-reveal]');
      if (heroReveals.length > 0) {
        gsap.from(heroReveals, {
          y: 14,
          opacity: 0,
          duration: 0.5,
          stagger: 0.07,
          delay: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      // 3. Staggered ScrollTrigger Ledger & Grid Reveals (keep opacity: 1 so below-fold sections are never invisible)
      const grids = document.querySelectorAll<HTMLElement>('[data-stagger-grid]');
      grids.forEach((grid) => {
        const items = grid.querySelectorAll<HTMLElement>('[data-stagger-item]');
        if (!items.length) return;
        gsap.from(items, {
          y: 12,
          duration: 0.4,
          stagger: 0.045,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 90%',
            once: true,
          },
        });
      });

      // 4. Individual ledger rows outside explicit [data-stagger-grid]
      const standaloneRows = document.querySelectorAll<HTMLElement>(
        '.ledger-row:not([data-stagger-item])'
      );
      if (standaloneRows.length > 0) {
        gsap.from(standaloneRows, {
          y: 10,
          duration: 0.35,
          stagger: 0.04,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: standaloneRows[0],
            start: 'top 90%',
            once: true,
          },
        });
      }

      // 5. Split-Mechanism Hero toggle feedback (tactile pulse on state change)
      const mechRoot = document.querySelector<HTMLElement>('[data-split-mechanism]');
      if (mechRoot) {
        const mechButtons = mechRoot.querySelectorAll<HTMLElement>('[data-mech-btn]');
        mechButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const panes = mechRoot.querySelectorAll<HTMLElement>('[data-mech-pane]');
            gsap.fromTo(
              panes,
              { scale: 0.992 },
              { scale: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform' }
            );
          });
        });
      }
    });

    return () => cleanupAnimations();
  });
}

export function initTectromAnimations() {
  if (initialized) return;
  initialized = true;

  document.addEventListener('astro:page-load', setupAnimations);
  document.addEventListener('astro:before-swap', cleanupAnimations);
}

initTectromAnimations();

let observer: IntersectionObserver | null = null;
let initialized = false;

function cleanupAnimations() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

function animateIn(el: HTMLElement, delayMs: number) {
  if (el.dataset.animated === '1') return;
  el.dataset.animated = '1';
  el.animate(
    [
      { transform: 'translateY(10px)' },
      { transform: 'translateY(0)' },
    ],
    {
      duration: 360,
      delay: delayMs,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'backwards',
    }
  );
}

function setupAnimations() {
  cleanupAnimations();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = new Set<HTMLElement>();
  document.querySelectorAll<HTMLElement>('[data-stagger-grid]').forEach((grid) => {
    grid.querySelectorAll<HTMLElement>('[data-stagger-item]').forEach((item, idx) => {
      item.dataset.staggerIndex = String(idx);
      targets.add(item);
    });
  });

  document.querySelectorAll<HTMLElement>('.ledger-row:not([data-stagger-item])').forEach((row, idx) => {
    row.dataset.staggerIndex = String(idx);
    targets.add(row);
  });

  if (targets.size === 0 || typeof IntersectionObserver === 'undefined') return;

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        const idx = Number(el.dataset.staggerIndex || '0');
        animateIn(el, Math.min(idx, 6) * 40);
        observer?.unobserve(el);
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
  );

  targets.forEach((el) => observer?.observe(el));
}

export function initTectromAnimations() {
  if (initialized) return;
  initialized = true;

  document.addEventListener('astro:page-load', setupAnimations);
  document.addEventListener('astro:before-swap', cleanupAnimations);
}

initTectromAnimations();

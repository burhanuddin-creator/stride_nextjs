import { useEffect, useRef } from 'react';
import { collectRevealTargets, revealSteps, type RevealTargetKind } from '../utils/revealTargets';

/** Media narrower than this share of its section slides in from its own side; wider (stacked) media rises. */
const SIDE_MAX_WIDTH = 0.7;
/** Longest delay + duration (4 × 130 ms + 950 ms on touch layouts) plus slack: clears an item if `animationend` never fires. */
const FINISH_FALLBACK_MS = 1800;

/** Desktop (unchanged): a piece triggers when its top passes 15% up from the bottom of the window. */
const DESKTOP_MARGIN = '0px 0px -15% 0px';

/**
 * Below 1024px the sticky header covers the top of the window and the fixed Call / Schedule bar
 * (src/components/layout/MobileActionBar.tsx) covers the bottom. Triggers are measured against the part in between,
 * the visible viewport: a piece plays once 10% of it has passed the line 82% of the way down that visible area.
 */
const TOUCH_QUERY = '(max-width: 1023px)';
const TOUCH_LINE = 0.82;
const TOUCH_THRESHOLD = 0.1;
/** A piece taller than this share of the visible area triggers on this much of it, not on 10% of its own height. */
const TALL_SHARE = 0.25;

type Item = { el: HTMLElement; kind: RevealTargetKind };

function clear(el: HTMLElement) {
  delete el.dataset.revealItem;
  delete el.dataset.revealKind;
  delete el.dataset.revealStep;
}

/** The visible viewport on touch layouts: below the sticky header, above the mobile action bar (and the keyboard). */
function visibleBand() {
  const height = window.visualViewport?.height ?? window.innerHeight;
  const bar = document.querySelector<HTMLElement>('[data-mobile-action-bar]')?.getBoundingClientRect();
  const header = document.querySelector<HTMLElement>('[data-site-header]')?.getBoundingClientRect();
  const top = header && header.height > 0 ? Math.max(0, header.bottom) : 0;
  const bottom = bar && bar.height > 0 ? Math.min(height, bar.top) : height;
  const line = top + (bottom - top) * TOUCH_LINE;
  return { top, bottom, line };
}

/**
 * Scroll entrance for a page section (Reveal). Content is visible by default; this only hides what is still below the
 * viewport, and only when motion is allowed and IntersectionObserver exists — reduced motion, no JavaScript, print or
 * an old browser all leave everything visible, and nothing already on screen ever flashes or moves.
 *
 * Each heading, text block, card and photo (src/utils/revealTargets.ts) is armed (`data-reveal-item="armed"`) and
 * observed on its own. Pieces that trigger together play staggered in document order (`data-reveal-step`); photos
 * slide in from their side (`data-reveal-kind`). Each piece plays once, then its attributes are removed so its own
 * hover transitions apply again.
 *
 * - Desktop: when one piece passes 85% of the window, it and every armed piece already inside the window play.
 * - Below 1024px: only pieces that have themselves reached the trigger line in the visible viewport play (see
 *   TOUCH_LINE), so nothing animates hidden behind the mobile action bar and a long card list never staggers from
 *   one trigger.
 * - Always: pieces scrolled past without being seen (fast flings, anchor jumps) are shown at once, and keyboard focus
 *   moving into the section shows everything immediately.
 *
 * Runs per mount, so client-side navigation to a new page arms that page's sections afresh.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const touch = window.matchMedia(TOUCH_QUERY).matches;
    const armed: Item[] = [];
    const touched = new Set<HTMLElement>();
    const timers = new Set<number>();
    let observer: IntersectionObserver | undefined;
    let scrollFrame = 0;
    let resizeTimer = 0;
    let listening = false;

    const play = (item: Item, step: number) => {
      const { el } = item;
      observer?.unobserve(el);
      el.dataset.revealStep = String(step);
      el.dataset.revealItem = 'in';
      const done = (event?: AnimationEvent) => {
        if (event && event.target !== el) return; // ignore animations of descendants
        el.removeEventListener('animationend', done);
        clear(el);
      };
      el.addEventListener('animationend', done);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        done();
      }, FINISH_FALLBACK_MS);
      timers.add(timer);
    };

    const take = (predicate: (item: Item, rect: DOMRect) => boolean) => {
      const taken: Item[] = [];
      for (let i = 0; i < armed.length; ) {
        if (predicate(armed[i], armed[i].el.getBoundingClientRect())) taken.push(...armed.splice(i, 1));
        else i += 1;
      }
      return taken;
    };

    const playTogether = (batch: Item[]) => {
      const steps = revealSteps(batch.map((item) => item.kind));
      batch.forEach((item, i) => play(item, steps[i]));
    };

    const stop = () => {
      observer?.disconnect();
      observer = undefined;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      root.removeEventListener('focusin', onFocus);
      listening = false;
    };

    /** Scrolled past without being seen: show at once, nothing to watch. */
    const showPassed = (top: number) => {
      for (const item of take((_, rect) => rect.bottom <= top)) {
        observer?.unobserve(item.el);
        clear(item.el);
      }
    };

    /** Touch layouts: play every piece that has reached the line, together and staggered. */
    const checkTouch = () => {
      const band = visibleBand();
      showPassed(band.top);
      const tall = (band.bottom - band.top) * TALL_SHARE;
      playTogether(take((_, rect) => rect.top < band.line - Math.min(rect.height * TOUCH_THRESHOLD, tall)));
      if (armed.length === 0) stop();
    };

    const onIntersect = (entries: IntersectionObserverEntry[]) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      if (touch) {
        checkTouch();
        return;
      }
      const viewport = window.innerHeight;
      showPassed(0);
      playTogether(take((_, rect) => rect.top < viewport));
      if (armed.length === 0) stop();
    };

    // Safety net for fast scrolling: a piece flung past the line between two observer callbacks still plays (touch),
    // and one flung right past the viewport is shown at once (both), so nothing is ever left invisible.
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        if (touch) checkTouch();
        else showPassed(0);
        if (armed.length === 0) stop();
      });
    };

    const observe = () => {
      observer?.disconnect();
      if (touch) {
        // The observer's root is the layout viewport: move its bottom edge up to the trigger line of the visible area.
        const band = visibleBand();
        const bottomMargin = Math.max(0, Math.round(window.innerHeight - band.line));
        observer = new IntersectionObserver(onIntersect, { rootMargin: `0px 0px -${bottomMargin}px 0px`, threshold: [0, TOUCH_THRESHOLD] });
      } else {
        observer = new IntersectionObserver(onIntersect, { rootMargin: DESKTOP_MARGIN });
      }
      for (const item of armed) observer.observe(item.el);
    };

    // Toolbars collapsing, rotation or the keyboard change the visible area: re-measure the trigger line.
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (armed.length === 0) return;
        observe();
        if (touch) checkTouch();
      }, 150);
    };

    // Never keep focused content hidden (tabbing into a section before it scrolls into view).
    const onFocus = () => {
      for (const item of take(() => true)) clear(item.el);
      stop();
    };

    const arm = () => {
      const viewport = window.innerHeight;
      const rootRect = root.getBoundingClientRect();
      for (const target of collectRevealTargets(root)) {
        const rect = target.el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue; // not displayed
        if (rect.top < viewport) continue; // on screen or above it: leave it alone
        let kind = 'rise';
        if (target.kind === 'media' && rect.width < rootRect.width * SIDE_MAX_WIDTH) {
          kind = rect.left + rect.width / 2 < rootRect.left + rootRect.width / 2 ? 'left' : 'right';
        }
        target.el.dataset.revealKind = kind;
        target.el.dataset.revealItem = 'armed';
        touched.add(target.el);
        armed.push(target);
      }
      if (armed.length === 0) return;
      observe();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      root.addEventListener('focusin', onFocus);
      listening = true;
    };

    // Measure after the router has settled the scroll position for this page (client-side navigation, back/forward).
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(arm);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(scrollFrame);
      window.clearTimeout(resizeTimer);
      if (listening) stop();
      observer?.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      touched.forEach(clear);
    };
  }, []);

  return ref;
}

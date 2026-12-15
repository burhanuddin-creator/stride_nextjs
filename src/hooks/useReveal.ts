import { useEffect, useRef } from 'react';
import { collectRevealTargets, revealSteps, type RevealTargetKind } from '../utils/revealTargets';

/** An element enters once its top passes this line, 15% of the viewport up from the bottom edge, so it is seen moving. */
const TRIGGER_MARGIN = '0px 0px -15% 0px';
/** Media narrower than this share of its section slides in from its own side; wider (stacked) media rises. */
const SIDE_MAX_WIDTH = 0.7;
/** Longest delay + duration (400 ms + 700 ms) plus slack: clears the item even if `animationend` never fires. */
const FINISH_FALLBACK_MS = 1400;

type Item = { el: HTMLElement; kind: RevealTargetKind };

function clear(el: HTMLElement) {
  delete el.dataset.revealItem;
  delete el.dataset.revealKind;
  delete el.dataset.revealStep;
}

/**
 * Scroll entrance for a page section (Reveal). Content is visible by default; this only hides what is still below the
 * viewport, and only when motion is allowed and IntersectionObserver exists — reduced motion, no JavaScript, print or
 * an old browser all leave everything visible, and nothing already on screen ever flashes or moves.
 *
 * Each heading, text block, card and photo (src/utils/revealTargets.ts) is armed (`data-reveal-item="armed"`). When
 * one rises past 15% of the viewport, it and every other armed piece that has entered the viewport play in together,
 * staggered in document order (`data-reveal-step`); photos slide in from their side (`data-reveal-kind`). Each piece
 * plays once, then its attributes are removed so its own hover transitions apply again. Keyboard focus moving into the
 * section shows everything at once. Styles: src/styles/global.css.
 *
 * Runs per mount, so client-side navigation to a new page arms that page's sections afresh.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const armed: Item[] = [];
    const touched = new Set<HTMLElement>();
    const timers = new Set<number>();
    let observer: IntersectionObserver | undefined;

    const finish = (el: HTMLElement) => clear(el);

    const play = (item: Item, step: number) => {
      const { el } = item;
      observer?.unobserve(el);
      el.dataset.revealStep = String(step);
      el.dataset.revealItem = 'in';
      const done = (event?: AnimationEvent) => {
        if (event && event.target !== el) return; // ignore animations of descendants
        el.removeEventListener('animationend', done);
        finish(el);
      };
      el.addEventListener('animationend', done);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        done();
      }, FINISH_FALLBACK_MS);
      timers.add(timer);
    };

    const take = (predicate: (item: Item) => boolean) => {
      const taken: Item[] = [];
      for (let i = 0; i < armed.length; ) {
        if (predicate(armed[i])) taken.push(...armed.splice(i, 1));
        else i += 1;
      }
      return taken;
    };

    const onIntersect = (entries: IntersectionObserverEntry[]) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      const viewport = window.innerHeight;
      const rects = new Map(armed.map((item) => [item, item.el.getBoundingClientRect()]));
      // Scrolled past without being seen (anchor jumps): show at once, nothing to watch.
      for (const item of take((it) => rects.get(it)!.bottom <= 0)) {
        observer?.unobserve(item.el);
        finish(item.el);
      }
      const batch = take((it) => rects.get(it)!.top < viewport);
      const steps = revealSteps(batch.map((item) => item.kind));
      batch.forEach((item, i) => play(item, steps[i]));
      if (armed.length === 0) observer?.disconnect();
    };

    const onFocus = () => {
      for (const item of take(() => true)) finish(item.el);
      observer?.disconnect();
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
      observer = new IntersectionObserver(onIntersect, { rootMargin: TRIGGER_MARGIN });
      for (const item of armed) observer.observe(item.el);
      // Never keep focused content hidden (tabbing into a section before it scrolls into view).
      root.addEventListener('focusin', onFocus);
    };

    // Measure after the router has settled the scroll position for this page (client-side navigation, back/forward).
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(arm);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      root.removeEventListener('focusin', onFocus);
      timers.forEach((timer) => window.clearTimeout(timer));
      touched.forEach(clear);
    };
  }, []);

  return ref;
}

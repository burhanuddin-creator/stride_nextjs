/**
 * Picks the pieces of a revealed section that animate in (see src/hooks/useReveal.ts). Pure DOM, no layout, so it is
 * unit-tested in jsdom.
 *
 * - Headings, paragraphs, button rows and other text blocks rise in one by one.
 * - Repeated siblings (list items, a grid of same-class cards) are "cards": each one is its own target.
 * - Photos, figures and maps are "media": the hook slides them in from their own side.
 * - Anything holding a form control is never hidden. Tab widgets and `[data-reveal-unit]` move as one block;
 *   `[data-reveal-skip]` and visually hidden text are left alone.
 */
export type RevealTargetKind = 'heading' | 'text' | 'card' | 'media';

export interface RevealTarget {
  el: HTMLElement;
  kind: RevealTargetKind;
}

const SKIP = 'script, style, template, link, meta, noscript, [hidden], .visually-hidden, [data-reveal-skip], [aria-hidden="true"]:empty';
const FORM_CONTROL = 'input, select, textarea, form';
/** Never hidden or delayed: forms and their fields, with their labels. */
const FORM_PART = 'form, fieldset, label, input, select, textarea';
const HEADING = 'h1, h2, h3, h4, h5, h6';
const MEDIA = 'img, picture, video, iframe, figure';
const UNIT = '[data-reveal-unit], [role="tablist"], [role="tabpanel"]';
const TEXT_LEAF = 'p, address, dl, blockquote, table, a, button, label, span, small, strong, em, time, figcaption, hr';
const INLINE = new Set(['A', 'BUTTON', 'SPAN', 'SMALL', 'STRONG', 'EM', 'B', 'I', 'BR', 'SVG', 'TIME', 'ABBR', 'CODE', 'IMG']);
const GROUP_ITEM = new Set(['LI', 'ARTICLE', 'DIV', 'SECTION', 'ASIDE', 'DETAILS', 'DT', 'DD', 'FIGURE']);
const MAX_DEPTH = 5;

function holdsFormControl(el: Element) {
  return el.matches(FORM_CONTROL) || el.querySelector(FORM_CONTROL) !== null;
}

/** A photo, figure or map — alone or with a short caption/link beside it (e.g. the map's "View larger map"). */
function isMedia(el: Element) {
  if (el.matches(MEDIA)) return true;
  if (!el.querySelector('img, iframe, video')) return false;
  if (el.querySelector(HEADING)) return false;
  return (el.textContent ?? '').trim().length <= 60;
}

function visibleChildren(el: Element) {
  return Array.from(el.children).filter((child) => !child.matches(SKIP));
}

/** Two or more siblings that repeat: list items, or same-tag elements sharing one class (a card grid). */
function isGroup(el: Element, kids: Element[]) {
  if (kids.length < 2) return false;
  if (el.matches('ul, ol') && kids.every((k) => k.tagName === 'LI')) return true;
  const [first] = kids;
  if (!GROUP_ITEM.has(first.tagName) || !first.className) return false;
  return kids.every((k) => k.tagName === first.tagName && k.className === first.className);
}

/** A photo beside a block of copy with its own heading (an image-and-text row). */
function isSplit(el: Element) {
  const kids = visibleChildren(el);
  return kids.length === 2 && kids.some(isMedia) && kids.some((k) => !isMedia(k) && k.querySelector(HEADING) !== null);
}

/** Opted in with `data-reveal-unit`, or a tab widget (its tab list and panels must stay together). */
function isUnit(el: Element, kids: Element[]) {
  return el.matches(UNIT) || kids.some((k) => k.matches('[role="tablist"]'));
}

function isLeaf(el: Element, kids: Element[]) {
  if (kids.length === 0) return true;
  if (el.matches(TEXT_LEAF)) return true;
  // A row of buttons/links, or an eyebrow made of spans.
  return kids.every((k) => INLINE.has(k.tagName.toUpperCase()));
}

function asHtml(el: Element) {
  return el as HTMLElement;
}

export function collectRevealTargets(root: Element): RevealTarget[] {
  const out: RevealTarget[] = [];

  const visit = (el: Element, depth: number) => {
    for (const child of visibleChildren(el)) {
      if (child.matches(FORM_PART)) continue; // never hide or delay form controls
      // A block holding a form control is never animated as a whole: only the pieces around the controls are.
      const holdsForm = holdsFormControl(child);
      if (!holdsForm && isMedia(child)) {
        out.push({ el: asHtml(child), kind: 'media' });
        continue;
      }
      if (child.matches(HEADING)) {
        out.push({ el: asHtml(child), kind: 'heading' });
        continue;
      }
      const kids = visibleChildren(child);
      if (!holdsForm && isUnit(child, kids)) {
        out.push({ el: asHtml(child), kind: 'text' });
        continue;
      }
      if (holdsForm) {
        if (depth < MAX_DEPTH) visit(child, depth + 1);
        continue;
      }
      if (isGroup(child, kids)) {
        for (const kid of kids) {
          // An image-and-text row (photo beside its copy) opens up: the photo slides in, the copy rises.
          if (depth < MAX_DEPTH && isSplit(kid)) visit(kid, depth + 1);
          else out.push({ el: asHtml(kid), kind: 'card' });
        }
        continue;
      }
      if (depth >= MAX_DEPTH || isLeaf(child, kids)) {
        out.push({ el: asHtml(child), kind: 'text' });
        continue;
      }
      visit(child, depth + 1);
    }
  };

  visit(root, 0);
  return out;
}

/** Highest stagger step: four steps of 100 ms (130 ms below 1024px) caps any delay at 400 ms (520 ms). */
export const MAX_REVEAL_STEP = 4;

/**
 * Stagger steps for targets revealed together, in document order: each text block or card waits one step more than
 * the previous one (capped); media starts one step in, alongside the text it sits beside.
 */
export function revealSteps(kinds: readonly RevealTargetKind[]): number[] {
  let next = 0;
  return kinds.map((kind) => {
    if (kind === 'media') return Math.min(1, kinds.length - 1);
    const step = Math.min(next, MAX_REVEAL_STEP);
    next += 1;
    return step;
  });
}

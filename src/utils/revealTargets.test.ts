// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { collectRevealTargets, MAX_REVEAL_STEP, revealSteps } from './revealTargets';

function section(html: string) {
  const el = document.createElement('section');
  el.innerHTML = html;
  return el;
}

function describeTargets(root: Element) {
  return collectRevealTargets(root).map(({ el, kind }) => `${kind}:${el.tagName.toLowerCase()}${el.className ? `.${el.className}` : ''}`);
}

describe('collectRevealTargets', () => {
  it('splits a section intro into its eyebrow, heading, paragraph and button row', () => {
    const root = section(`
      <div class="container">
        <div class="intro">
          <p class="eyebrow">Ways we help</p>
          <h2>Physical therapy services</h2>
          <p>Explore a few starting points.</p>
          <div class="actions"><a href="/a">One</a><a href="/b">Two</a></div>
        </div>
      </div>`);
    expect(describeTargets(root)).toEqual(['text:p.eyebrow', 'heading:h2', 'text:p', 'text:div.actions']);
  });

  it('treats list items and same-class grids as individual cards', () => {
    const root = section(`
      <div class="container">
        <ul class="cards"><li>A</li><li>B</li><li>C</li></ul>
        <div class="grid"><article class="item"><h3>1</h3></article><article class="item"><h3>2</h3></article></div>
      </div>`);
    expect(describeTargets(root)).toEqual(['card:li', 'card:li', 'card:li', 'card:article.item', 'card:article.item']);
  });

  it('finds photos and maps as media, beside their text', () => {
    const root = section(`
      <div class="container inner">
        <div class="copy"><h2>Title</h2><p>Text</p></div>
        <figure class="photo"><img alt="" src="x.jpg"></figure>
      </div>
      <div class="container loc">
        <div class="details"><h2>Find us</h2></div>
        <div class="map"><iframe title="Map"></iframe><a href="#">View larger map</a></div>
      </div>`);
    expect(describeTargets(root)).toEqual(['heading:h2', 'text:p', 'media:figure.photo', 'heading:h2', 'media:div.map']);
  });

  it('opens image-and-text rows so the photo and the copy move separately', () => {
    const root = section(`
      <div class="container">
        <ul class="rows">
          <li class="row"><figure class="img"><img alt="" src="a.jpg"></figure><div class="copy"><h3>A</h3><p>One</p></div></li>
          <li class="row"><figure class="img"><img alt="" src="b.jpg"></figure><div class="copy"><h3>B</h3><p>Two</p></div></li>
        </ul>
      </div>`);
    expect(describeTargets(root)).toEqual(['media:figure.img', 'heading:h3', 'text:p', 'media:figure.img', 'heading:h3', 'text:p']);
  });

  it('never hides form controls, and moves tab widgets as one block', () => {
    const root = section(`
      <div class="container">
        <h2>Contact</h2>
        <form><label>Name <input name="n"></label><button>Send</button></form>
        <div class="field"><select><option>A</option></select></div>
        <div class="tabs"><div role="tablist"><button role="tab">One</button></div><div role="tabpanel"><p>Panel</p></div></div>
      </div>`);
    expect(describeTargets(root)).toEqual(['heading:h2', 'text:div.tabs']);
  });

  it('skips visually hidden and opted-out content', () => {
    const root = section(`
      <div class="container">
        <h2>Title</h2>
        <span class="visually-hidden">Screen reader text</span>
        <div data-reveal-skip><p>Left alone</p></div>
        <div data-reveal-unit class="panel"><h3>Moves</h3><p>as one</p></div>
      </div>`);
    expect(describeTargets(root)).toEqual(['heading:h2', 'text:div.panel']);
  });
});

describe('revealSteps', () => {
  it('staggers text and cards in order, capped, with media one step in', () => {
    expect(revealSteps(['heading', 'text', 'media', 'card', 'card', 'card', 'card'])).toEqual([0, 1, 1, 2, 3, 4, MAX_REVEAL_STEP]);
  });

  it('starts a lone item at once', () => {
    expect(revealSteps(['media'])).toEqual([0]);
    expect(revealSteps(['card'])).toEqual([0]);
  });
});

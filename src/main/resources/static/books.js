'use strict';
(() => {
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }
  };
  /* Mesmas chaves do auth.js: a escolha feita no login vale aqui, e vice-versa */
  const KEY = { theme: 'hb-theme', font: 'hb-font', mode: 'hb-mode', contrast: 'hb-contrast', color: 'hb-color' };
  const ANIMALS = { forest: '🐍', ember: '🦁', violet: '🦅', ocean: '🦡' };
  const FLYERS = { forest: ['🐍', '🦎'], ember: ['🦁', '🔥'], violet: ['🦅', '🪶'], ocean: ['🦡', '🌻'] };
  const BAR = { forest: '#101d16', ember: '#2e0e13', violet: '#10213f', ocean: '#241f10' };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const theme = () => root.dataset.theme || 'forest';
  const $ = (s) => document.querySelector(s);

  function build() {
    const scene = $('.forest-scene');
    if (!scene) return;
    scene.querySelector('.hp-layer')?.remove();
    const layer = document.createElement('div');
    layer.className = 'hp-layer';
    layer.setAttribute('aria-hidden', 'true');
    const add = (cls, text, vars) => {
      const el = document.createElement('span');
      el.className = cls;
      el.textContent = text;
      Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
      layer.append(el);
    };
    const t = theme();
    add('hp-guardian', ANIMALS[t], {});
    FLYERS[t].forEach((e, i) => add('hp-fly', e, {
      '--y': `${rnd(15, 70)}%`, '--s': `${rnd(2, 3)}rem`, '--d': `${rnd(26, 40)}s`, '--delay': `${-rnd(0, 30)}s`, '--x': `${20 + i * 40}%`
    }));
    for (let i = 0; i < 2; i += 1) add('hp-fly hp-broom', '🧹', {
      '--y': `${rnd(18, 78)}%`, '--s': `${rnd(2.1, 2.7)}rem`, '--d': `${rnd(24, 34)}s`, '--delay': `${-rnd(0, 28)}s`, '--x': `${rnd(10, 80)}%`
    });
    for (let i = 0; i < 4; i += 1) add('hp-fly hp-wand', '🪄', {
      '--y': `${rnd(10, 85)}%`, '--s': '1.6rem', '--d': `${rnd(14, 24)}s`, '--delay': `${-rnd(0, 24)}s`, '--x': `${rnd(10, 80)}%`
    });
    for (let i = 0; i < 5; i += 1) add('hp-fly hp-tome', i % 2 ? '📖' : '📚', {
      '--y': `${rnd(12, 88)}%`, '--s': `${rnd(1.6, 2.4)}rem`, '--d': `${rnd(30, 48)}s`, '--delay': `${-rnd(0, 40)}s`, '--o': '.5', '--x': `${rnd(10, 80)}%`
    });
    for (let i = 0; i < 6; i += 1) add('hp-candle', '🕯️', {
      '--x': `${8 + i * 17 + rnd(-3, 3)}%`, '--y': `${rnd(3, 12)}%`, '--rope': `${rnd(30, 90)}px`, '--delay': `${-rnd(0, 5)}s`
    });
    scene.append(layer);
    const hero = $('#hero-house-animal');
    if (hero) hero.textContent = ANIMALS[t];
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', BAR[t] || BAR.forest);
  }

  /* Restaura o que foi salvo (inclusive na tela de login) usando os próprios botões do painel */
  function restore() {
    const t = store.get(KEY.theme), f = store.get(KEY.font), c = store.get(KEY.color);
    const click = (sel) => document.querySelector(sel)?.click();
    if (t && t !== root.dataset.theme) { click(`[data-theme-choice="${t}"]`); root.dataset.theme = t; }
    if (f && f !== root.dataset.font) { click(`[data-font-choice="${f}"]`); root.dataset.font = f; }
    if (c && c !== root.dataset.color) { click(`[data-color-choice="${c}"]`); root.dataset.color = c; }
    if (store.get(KEY.contrast) === '1' && root.dataset.contrast !== 'high') {
      click('#contrast-toggle'); root.dataset.contrast = 'high';
      $('#contrast-toggle')?.setAttribute('aria-pressed', 'true');
    }
    if (store.get(KEY.mode) === 'light') root.dataset.mode = 'light';
    syncMode();
  }

  function syncMode() {
    const btn = $('#appearance-toggle');
    if (!btn) return;
    const light = root.dataset.mode === 'light';
    btn.setAttribute('aria-pressed', String(light));
    btn.textContent = light ? 'Ativar modo noturno' : 'Ativar modo claro';
  }

  /* O botão de modo claro não tinha ação na books.js: ligamos aqui */
  function bindAppearance() {
    const btn = $('#appearance-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const light = root.dataset.mode !== 'light';
      light ? root.dataset.mode = 'light' : delete root.dataset.mode;
      syncMode();
    });
  }

  /* Persiste qualquer mudança de atributo (feita pela books.js ou por nós) */
  function persist() {
    store.set(KEY.theme, root.dataset.theme || null);
    store.set(KEY.font, root.dataset.font || null);
    store.set(KEY.mode, root.dataset.mode === 'light' ? 'light' : null);
    store.set(KEY.contrast, root.dataset.contrast === 'high' ? '1' : null);
    store.set(KEY.color, root.dataset.color || null);
  }

  let lastTheme = null;
  document.addEventListener('DOMContentLoaded', () => {
    restore();
    bindAppearance();
    build();
    lastTheme = theme();
    new MutationObserver(() => {
      persist();
      if (theme() !== lastTheme) { lastTheme = theme(); build(); }
    }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-font', 'data-mode', 'data-contrast', 'data-color'] });
  });
})();
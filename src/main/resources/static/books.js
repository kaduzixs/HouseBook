'use strict';
(() => {
  const root = document.documentElement;

  // Aparência clara/escura persistida (a books.js original não lê essa preferência).
  const mode = localStorage.getItem('housebook.site.mode');
  if (mode === 'light' || mode === 'dark') root.dataset.mode = mode;

  const ANIMALS = { forest: '🐍', ember: '🦁', violet: '🦅', ocean: '🦡' };
  const FLYERS = { forest: ['🐍', '🦎'], ember: ['🦁', '🔥'], violet: ['🦅', '🪶'], ocean: ['🦡', '🌻'] };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const theme = () => root.dataset.theme || 'forest';

  function build() {
    const scene = document.querySelector('.forest-scene');
    if (!scene) return;
    let layer = scene.querySelector('.hp-layer');
    if (layer) layer.remove();
    layer = document.createElement('div');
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
      '--y': `${rnd(15, 70)}%`, '--s': `${rnd(2, 3)}rem`, '--d': `${rnd(26, 40)}s`, '--delay': `${-rnd(0, 30)}s`, '--x': `${20 + i * 40}%`,
    }));
    for (let i = 0; i < 4; i += 1) add('hp-fly hp-wand', '🪄', {
      '--y': `${rnd(10, 85)}%`, '--s': '1.6rem', '--d': `${rnd(14, 24)}s`, '--delay': `${-rnd(0, 24)}s`, '--x': `${rnd(10, 80)}%`,
    });
    for (let i = 0; i < 5; i += 1) add('hp-fly hp-tome', i % 2 ? '📖' : '📚', {
      '--y': `${rnd(12, 88)}%`, '--s': `${rnd(1.6, 2.4)}rem`, '--d': `${rnd(30, 48)}s`, '--delay': `${-rnd(0, 40)}s`, '--o': '.5', '--x': `${rnd(10, 80)}%`,
    });
    for (let i = 0; i < 6; i += 1) add('hp-candle', '🕯️', {
      '--x': `${8 + i * 17 + rnd(-3, 3)}%`, '--y': `${rnd(3, 12)}%`, '--rope': `${rnd(30, 90)}px`, '--delay': `${-rnd(0, 5)}s`,
    });
    scene.append(layer);
  }

  // Na página de livros, o botão de modo claro não tinha ação: ligamos aqui.
  function bindAppearance() {
    const btn = document.getElementById('appearance-toggle');
    if (!btn || !document.getElementById('library-view')) return;
    const sync = () => {
      const light = root.dataset.mode === 'light';
      btn.setAttribute('aria-pressed', String(light));
      btn.textContent = light ? 'Ativar modo noturno' : 'Ativar modo claro';
    };
    btn.addEventListener('click', () => {
      const next = root.dataset.mode === 'light' ? 'dark' : 'light';
      root.dataset.mode = next;
      localStorage.setItem('housebook.site.mode', next);
      sync();
    });
    sync();
  }

  document.addEventListener('DOMContentLoaded', () => {
    build();
    bindAppearance();
    // Troca os animais de fundo sempre que a casa muda.
    new MutationObserver(build).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();

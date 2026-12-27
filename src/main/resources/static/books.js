'use strict';
(() => {
  const root = document.documentElement;
  const KEY = { theme: 'hb-theme', font: 'hb-font', mode: 'hb-mode', contrast: 'hb-contrast', color: 'hb-color' };

  // 'magic' é o tema padrão (noite azul e ouro); as demais são as casas.
  const HOUSES = {
    magic: { bar: '#0a0f2e' },
    forest: { bar: '#080806' },
    ember: { bar: '#100508' },
    violet: { bar: '#070b19' },
    ocean: { bar: '#100e05' }
  };

  const COLORS = {
    pink: '#ec8fbd', red: '#e05252', orange: '#ed9848', yellow: '#e6c64e',
    green: '#72ad65', blue: '#5799df', purple: '#9a78d5', cyan: '#48bfc3',
    black: '#aeb5bf', white: '#ffffff'
  };

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }
  };

  function setPressed(selector, key, value) {
    $$(selector).forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset[key] === value)));
  }

  const HOUSE_CRESTS = {
    forest: { src: '/images/house-slytherin.webp', alt: 'Brasão da Sonserina' },
    ember: { src: '/images/house-gryffindor.webp', alt: 'Brasão da Grifinória' },
    violet: { src: '/images/house-ravenclaw.webp', alt: 'Brasão da Corvinal' },
    ocean: { src: '/images/house-hufflepuff.webp', alt: 'Brasão da Lufa-Lufa' }
  };

  function syncHeroCrest(theme) {
    const crest = $('#hero-house-crest');
    if (!crest) return;
    const house = HOUSE_CRESTS[theme] || HOUSE_CRESTS.forest;
    crest.src = house.src;
    crest.alt = house.alt;
  }

  function applyTheme(value) {
    const theme = HOUSES[value] ? value : 'magic';
    root.dataset.theme = theme;
    syncHeroCrest(theme);

    $('meta[name="theme-color"]')?.setAttribute('content', HOUSES[theme].bar);
    setPressed('[data-theme-choice]', 'themeChoice', theme);
    store.set(KEY.theme, theme);
  }

  function applyFont(value) {
    const font = value === 'large' ? 'large' : 'normal';
    root.dataset.font = font;
    root.style.setProperty('--f', font === 'large' ? '1.2' : '1');
    setPressed('[data-font-choice]', 'fontChoice', font);
    store.set(KEY.font, font);
  }

  function applyMode(light) {
    if (light) root.dataset.mode = 'light';
    else delete root.dataset.mode;

    const btn = $('#appearance-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(Boolean(light)));
      btn.textContent = light ? 'Ativar modo noturno' : 'Ativar modo claro';
    }

    store.set(KEY.mode, light ? 'light' : null);
  }

  function applyContrast(high) {
    if (high) root.dataset.contrast = 'high';
    else delete root.dataset.contrast;

    const btn = $('#contrast-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(Boolean(high)));
      btn.textContent = high ? 'Desativar alto contraste' : 'Ativar alto contraste';
    }

    store.set(KEY.contrast, high ? '1' : null);
  }

  function applyColor(name) {
    const color = COLORS[name] ? name : '';

    if (color) {
      const hex = COLORS[color];
      const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

      root.dataset.color = color;
      root.style.setProperty('--accent', hex);
      root.style.setProperty('--on',
          (rgb[0]*299 + rgb[1]*587 + rgb[2]*114)/1000 > 140 ? '#111' : '#fff');
    } else {
      delete root.dataset.color;
      root.style.removeProperty('--accent');
      root.style.removeProperty('--on');
    }

    setPressed('[data-color-choice]', 'colorChoice', color);
    store.set(KEY.color, color || null);
  }

  function bindAccessibilityPanel() {
    const panel = $('#access-panel');
    const toggle = $('#access-toggle');

    if (!panel || !toggle) return;

    const setOpen = open => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) $('#close-access')?.focus();
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));
    $('#close-access')?.addEventListener('click', () => setOpen(false));

    $('#menu-access-button')?.addEventListener('click', () => {
      $('#profile-menu').hidden = true;
      $('#profile-menu-toggle')?.setAttribute('aria-expanded', 'false');
      setOpen(true);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) setOpen(false);
    });
  }

  function bindProfileMenu() {
    const button = $('#profile-menu-toggle');
    const menu = $('#profile-menu');

    if (!button || !menu) return;

    // O clique de abrir/fechar é gerenciado pelo book-app.js; aqui só fechamos ao clicar fora.
    document.addEventListener('click', event => {
      if (!menu.hidden && !event.target.closest('.profile-menu-wrap')) {
        menu.hidden = true;
        button.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Restore preferences directly; do not simulate clicks, so restoration is reliable.
    applyTheme(store.get(KEY.theme));
    applyFont(store.get(KEY.font));
    applyMode(store.get(KEY.mode) === 'light');
    applyContrast(store.get(KEY.contrast) === '1');
    applyColor(store.get(KEY.color));

    $$('[data-theme-choice]').forEach(btn => btn.addEventListener('click', () => {
      applyColor('');
      applyTheme(btn.dataset.themeChoice);
    }));

    $$('[data-font-choice]').forEach(btn => btn.addEventListener('click', () => applyFont(btn.dataset.fontChoice)));
    $$('[data-color-choice]').forEach(btn => btn.addEventListener('click', () => applyColor(btn.dataset.colorChoice)));

    $('#reset-generic-color')?.addEventListener('click', () => applyColor(''));
    $('#appearance-toggle')?.addEventListener('click', () => applyMode(root.dataset.mode !== 'light'));
    $('#contrast-toggle')?.addEventListener('click', () => applyContrast(root.dataset.contrast !== 'high'));

    bindAccessibilityPanel();
    bindProfileMenu();
  });
})();

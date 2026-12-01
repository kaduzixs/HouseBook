(() => {
  'use strict';
  /* AJUSTE AQUI: rotas do seu backend e página de destino após o login */
  const API = { login: '/api/login', register: '/api/register', redirect: '/books.html' };

  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }
  };
  const KEY = { theme: 'hb-theme', font: 'hb-font', mode: 'hb-mode', contrast: 'hb-contrast', color: 'hb-color' };
  const HOUSES = {
    forest: { animal: '🐍', bar: '#0e2a1e' }, ember: { animal: '🦁', bar: '#2e0e13' },
    violet: { animal: '🦅', bar: '#10213f' }, ocean: { animal: '🦡', bar: '#241f10' }
  };
  const COLORS = { pink: '#ec8fbd', red: '#e05252', orange: '#ed9848', yellow: '#e6c64e', green: '#72ad65',
    blue: '#5799df', purple: '#9a78d5', cyan: '#48bfc3', black: '#aeb5bf', white: '#ffffff' };

  /* Cenário: varinhas e animal da casa */
  const scene = $('.forest-scene');
  const animal = document.createElement('div');
  animal.className = 'bg-animal'; animal.setAttribute('aria-hidden', 'true');
  if (scene) {
    scene.append(animal);
    ['wand-a', 'wand-b'].forEach(c => { const w = document.createElement('div'); w.className = 'wand ' + c; scene.append(w); });
  }

  /* Preferências */
  const setPressed = (sel, attr, val) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === val)));

  function applyColor(name) {
    if (COLORS[name]) {
      const hex = COLORS[name];
      const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      root.style.setProperty('--accent', hex);
      root.style.setProperty('--on', (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#111' : '#fff');
      root.dataset.color = name;
    } else {
      root.style.removeProperty('--accent'); root.style.removeProperty('--on'); delete root.dataset.color; name = '';
    }
    setPressed('[data-color-choice]', 'colorChoice', name);
    store.set(KEY.color, name || null);
  }
  function applyTheme(t) {
    if (!HOUSES[t]) t = 'forest';
    root.dataset.theme = t; animal.textContent = HOUSES[t].animal;
    const meta = $('meta[name=theme-color]'); if (meta) meta.content = HOUSES[t].bar;
    setPressed('[data-theme-choice]', 'themeChoice', t);
    store.set(KEY.theme, t);
  }
  function applyFont(f) {
    root.dataset.font = f === 'large' ? 'large' : 'normal';
    setPressed('[data-font-choice]', 'fontChoice', root.dataset.font); store.set(KEY.font, root.dataset.font);
  }
  function applyMode(light) {
    light ? root.dataset.mode = 'light' : delete root.dataset.mode;
    const b = $('#appearance-toggle'); b.setAttribute('aria-pressed', String(light));
    b.textContent = light ? 'Ativar modo escuro' : 'Ativar modo claro'; store.set(KEY.mode, light ? 'light' : null);
  }
  function applyContrast(high) {
    high ? root.dataset.contrast = 'high' : delete root.dataset.contrast;
    const b = $('#contrast-toggle'); b.setAttribute('aria-pressed', String(high));
    b.textContent = high ? 'Desativar alto contraste' : 'Ativar alto contraste'; store.set(KEY.contrast, high ? '1' : null);
  }

  applyTheme(store.get(KEY.theme)); applyFont(store.get(KEY.font));
  applyMode(store.get(KEY.mode) === 'light'); applyContrast(store.get(KEY.contrast) === '1');
  applyColor(store.get(KEY.color));

  $$('[data-theme-choice]').forEach(b => b.addEventListener('click', () => { applyColor(''); applyTheme(b.dataset.themeChoice); }));
  $$('[data-font-choice]').forEach(b => b.addEventListener('click', () => applyFont(b.dataset.fontChoice)));
  $$('[data-color-choice]').forEach(b => b.addEventListener('click', () => applyColor(b.dataset.colorChoice)));
  $('#reset-generic-color').addEventListener('click', () => applyColor(''));
  $('#appearance-toggle').addEventListener('click', () => applyMode(root.dataset.mode !== 'light'));
  $('#contrast-toggle').addEventListener('click', () => applyContrast(root.dataset.contrast !== 'high'));

  /* Painel de acessibilidade */
  const panel = $('#access-panel'), toggle = $('#access-toggle');
  function panelOpen(open) {
    panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
    open ? $('#close-access').focus() : toggle.focus();
  }
  toggle.addEventListener('click', () => panelOpen(panel.hidden));
  $('#close-access').addEventListener('click', () => panelOpen(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) panelOpen(false); });

  /* Abas entrar / criar conta */
  function showTab(which) {
    ['login', 'register'].forEach(n => {
      const on = n === which;
      $('#' + n + '-panel').hidden = !on;
      const t = $('#' + n + '-tab'); t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on));
    });
  }
  $('#login-tab').addEventListener('click', () => showTab('login'));
  $('#register-tab').addEventListener('click', () => showTab('register'));
  $$('[data-open-register]').forEach(b => b.addEventListener('click', () => showTab('register')));
  $$('[data-open-login]').forEach(b => b.addEventListener('click', () => showTab('login')));

  /* Mostrar/ocultar senha */
  $$('.password-toggle').forEach(b => b.addEventListener('click', () => {
    const input = document.getElementById(b.dataset.passwordTarget), show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
  }));

  /* Foto de perfil */
  const photo = $('#profile-photo'), preview = $('#photo-preview'), holder = $('#avatar-placeholder');
  let photoUrl = null;
  photo.addEventListener('change', () => {
    const f = photo.files[0]; if (photoUrl) URL.revokeObjectURL(photoUrl);
    if (!f) { preview.hidden = true; holder.hidden = false; return; }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 2 * 1024 * 1024) {
      photo.value = ''; preview.hidden = true; holder.hidden = false;
      return feedback($('#register-feedback'), 'A foto deve ser JPG, PNG ou WEBP de até 2 MB.', 'error');
    }
    photoUrl = URL.createObjectURL(f); preview.src = photoUrl; preview.hidden = false; holder.hidden = true;
    feedback($('#register-feedback'), '');
  });

  /* Formulários */
  function feedback(el, msg, type) { el.textContent = msg; el.className = 'form-feedback' + (type ? ' is-' + type : ''); }
  function validate(form, fb) {
    for (const input of $$('input[required]', form)) {
      const v = input.value.trim(); let msg = '';
      if (!v) msg = 'Preencha este campo.';
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Digite um e-mail válido.';
      else if (input.type === 'password' && input.value.length < 8) msg = 'A senha precisa ter no mínimo 8 caracteres.';
      input.setAttribute('aria-invalid', String(!!msg));
      if (msg) { input.focus(); feedback(fb, msg, 'error'); return false; }
    }
    return true;
  }
  async function submit(form, kind) {
    const fb = $('#' + kind + '-feedback'), btn = $('.submit-button', form);
    if (!validate(form, fb)) return;
    btn.disabled = true; feedback(fb, kind === 'login' ? 'Abrindo as portas...' : 'Preparando seu refúgio...');
    try {
      const fd = new FormData(form); let opts;
      if (kind === 'login') opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(fd)) };
      else { if (!photo.files[0]) fd.delete('foto'); opts = { method: 'POST', body: fd }; }
      const res = await fetch(API[kind], { ...opts, credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || data.message || 'Não foi possível concluir. Tente novamente.');
      feedback(fb, 'Tudo certo! Entrando na biblioteca...', 'ok');
      location.href = data.redirect || API.redirect;
    } catch (err) {
      feedback(fb, err.message || 'Falha de conexão. Tente novamente.', 'error'); btn.disabled = false;
    }
  }
  $('#login-form').addEventListener('submit', e => { e.preventDefault(); submit(e.target, 'login'); });
  $('#register-form').addEventListener('submit', e => { e.preventDefault(); submit(e.target, 'register'); });
  $$('input').forEach(i => i.addEventListener('input', () => i.removeAttribute('aria-invalid')));
})();

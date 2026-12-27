
(() => {
  'use strict';

  function initAuth() {
    const API = {
      login: '/user/login',
      register: '/user/register',
      forgot: '/user/forgot-password',
      reset: '/user/reset-password',
      redirect: '/books.html'
    };

    const root = document.documentElement;
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];

    const store = {
      get(k) {
        try { return localStorage.getItem(k); }
        catch { return null; }
      },
      set(k, v) {
        try {
          v == null
              ? localStorage.removeItem(k)
              : localStorage.setItem(k, v);
        } catch {}
      }
    };

    const KEY = {
      theme: 'hb-theme',
      font: 'hb-font',
      mode: 'hb-mode',
      contrast: 'hb-contrast',
      color: 'hb-color'
    };

    // 'magic' é o tema padrão (noite azul e ouro); as demais são as casas.
    const HOUSES = {
      magic: { bar: '#0a0f2e' },
      forest: { bar: '#080806' },
      ember: { bar: '#100508' },
      violet: { bar: '#070b19' },
      ocean: { bar: '#100e05' }
    };

    const COLORS = {
      pink: '#ec8fbd',
      red: '#e05252',
      orange: '#ed9848',
      yellow: '#e6c64e',
      green: '#72ad65',
      blue: '#5799df',
      purple: '#9a78d5',
      cyan: '#48bfc3',
      black: '#aeb5bf',
      white: '#ffffff'
    };

    function setPressed(selector, attribute, value) {
      $$(selector).forEach(b => {
        b.setAttribute(
            'aria-pressed',
            String(b.dataset[attribute] === value)
        );
      });
    }

    function applyColor(name) {
      if (COLORS[name]) {
        const hex = COLORS[name];
        const [r, g, b] = [1, 3, 5].map(i =>
            parseInt(hex.slice(i, i + 2), 16)
        );

        root.style.setProperty('--accent', hex);

        root.style.setProperty(
            '--on',
            (r * 299 + g * 587 + b * 114) / 1000 > 140
                ? '#111'
                : '#fff'
        );

        root.dataset.color = name;
      } else {
        root.style.removeProperty('--accent');
        root.style.removeProperty('--on');
        delete root.dataset.color;
        name = '';
      }

      setPressed('[data-color-choice]', 'colorChoice', name);
      store.set(KEY.color, name || null);
    }

    function applyTheme(t) {
      if (!HOUSES[t]) t = 'magic';

      root.dataset.theme = t;

      const meta = $('meta[name="theme-color"]');

      if (meta) {
        meta.content = HOUSES[t].bar;
      }

      setPressed('[data-theme-choice]', 'themeChoice', t);
      store.set(KEY.theme, t);
    }

    function applyFont(f) {
      const font = f === 'large' ? 'large' : 'normal';

      root.dataset.font = font;

      setPressed('[data-font-choice]', 'fontChoice', font);
      store.set(KEY.font, font);
    }

    function applyMode(light) {
      if (light) {
        root.dataset.mode = 'light';
      } else {
        delete root.dataset.mode;
      }

      const btn = $('#appearance-toggle');

      if (btn) {
        btn.setAttribute('aria-pressed', String(light));
        btn.textContent = light
            ? 'Ativar modo escuro'
            : 'Ativar modo claro';
      }

      store.set(KEY.mode, light ? 'light' : null);
    }

    function applyContrast(high) {
      if (high) {
        root.dataset.contrast = 'high';
      } else {
        delete root.dataset.contrast;
      }

      const btn = $('#contrast-toggle');

      if (btn) {
        btn.setAttribute('aria-pressed', String(high));
        btn.textContent = high
            ? 'Desativar alto contraste'
            : 'Ativar alto contraste';
      }

      store.set(KEY.contrast, high ? '1' : null);
    }

    // Restaurar preferências
    applyTheme(store.get(KEY.theme));
    applyFont(store.get(KEY.font));
    applyMode(store.get(KEY.mode) === 'light');
    applyContrast(store.get(KEY.contrast) === '1');
    applyColor(store.get(KEY.color));

    $$('[data-theme-choice]').forEach(b => {
      b.addEventListener('click', () => {
        applyColor('');
        applyTheme(b.dataset.themeChoice);
      });
    });

    $$('[data-font-choice]').forEach(b => {
      b.addEventListener('click', () =>
          applyFont(b.dataset.fontChoice)
      );
    });

    $$('[data-color-choice]').forEach(b => {
      b.addEventListener('click', () =>
          applyColor(b.dataset.colorChoice)
      );
    });

    $('#reset-generic-color')?.addEventListener('click', () =>
        applyColor('')
    );

    $('#appearance-toggle')?.addEventListener('click', () =>
        applyMode(root.dataset.mode !== 'light')
    );

    $('#contrast-toggle')?.addEventListener('click', () =>
        applyContrast(root.dataset.contrast !== 'high')
    );

    // Painel de acessibilidade
    const panel = $('#access-panel');
    const toggle = $('#access-toggle');

    function panelOpen(open) {
      if (!panel || !toggle) return;

      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));

      if (open) {
        $('#close-access')?.focus();
      } else {
        toggle.focus();
      }
    }

    toggle?.addEventListener('click', () =>
        panelOpen(panel.hidden)
    );

    $('#close-access')?.addEventListener('click', () =>
        panelOpen(false)
    );

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && panel && !panel.hidden) {
        panelOpen(false);
      }
    });

    // Abas
    function showTab(which) {
      ['login', 'register'].forEach(n => {
        const panelElement = $('#' + n + '-panel');
        const tab = $('#' + n + '-tab');

        if (!panelElement || !tab) return;

        const active = n === which;

        panelElement.hidden = !active;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }

    $('#login-tab')?.addEventListener('click', () =>
        showTab('login')
    );

    $('#register-tab')?.addEventListener('click', () =>
        showTab('register')
    );

    $$('[data-open-register]').forEach(b =>
        b.addEventListener('click', () => showTab('register'))
    );

    $$('[data-open-login]').forEach(b =>
        b.addEventListener('click', () => showTab('login'))
    );

    // Mostrar senha
    $$('.password-toggle').forEach(b => {
      b.addEventListener('click', () => {
        const input = document.getElementById(
            b.dataset.passwordTarget
        );

        if (!input) return;

        const show = input.type === 'password';

        input.type = show ? 'text' : 'password';

        b.setAttribute('aria-pressed', String(show));
        b.setAttribute(
            'aria-label',
            show ? 'Ocultar senha' : 'Mostrar senha'
        );
      });
    });

    // Foto de perfil
    const photo = $('#profile-photo');
    const preview = $('#photo-preview');
    const holder = $('#avatar-placeholder');

    let photoUrl = null;

    function feedback(el, msg, type) {
      if (!el) return;

      el.textContent = msg;
      el.className = 'form-feedback' +
          (type ? ' is-' + type : '');
    }

    photo?.addEventListener('change', () => {
      const file = photo.files?.[0];

      if (photoUrl) {
        URL.revokeObjectURL(photoUrl);
        photoUrl = null;
      }

      if (!file) {
        if (preview) preview.hidden = true;
        if (holder) holder.hidden = false;
        return;
      }

      if (
          !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
          file.size > 2 * 1024 * 1024
      ) {
        photo.value = '';

        if (preview) preview.hidden = true;
        if (holder) holder.hidden = false;

        feedback(
            $('#register-feedback'),
            'A foto deve ser JPG, PNG ou WEBP de até 2 MB.',
            'error'
        );

        return;
      }

      photoUrl = URL.createObjectURL(file);

      if (preview) {
        preview.src = photoUrl;
        preview.hidden = false;
      }

      if (holder) holder.hidden = true;

      feedback($('#register-feedback'), '');
    });

    // Validação
    function validate(form, fb, kind) {
      for (const input of $$('input[required]', form)) {
        const value = input.value.trim();
        let msg = '';

        if (!value) {
          msg = 'Preencha este campo.';
        } else if (
            input.type === 'email' &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
          msg = 'Digite um e-mail válido.';
        } else if (
            kind === 'register' &&
            input.type === 'password' &&
            input.value.length < 8
        ) {
          msg = 'A senha precisa ter no mínimo 8 caracteres.';
        }

        input.setAttribute('aria-invalid', String(!!msg));

        if (msg) {
          input.focus();
          feedback(fb, msg, 'error');
          return false;
        }
      }

      return true;
    }

    // Envio dos formulários
    async function submit(form, kind) {
      const fb = $('#' + kind + '-feedback');
      const btn = $('.submit-button', form);

      if (!btn || !validate(form, fb, kind)) return;

      btn.disabled = true;

      feedback(
          fb,
          kind === 'login'
              ? 'Abrindo as portas...'
              : 'Preparando seu refúgio...'
      );

      try {
        const fd = new FormData(form);
        let options;

        if (kind === 'login') {
          options = {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
              'Accept': 'text/plain'
            },
            body: new URLSearchParams({
              email: String(fd.get('email') || '').trim(),
              password: String(fd.get('password') || '')
            })
          };
        } else {
          options = {
            method: 'POST',
            headers: {
              'Accept': 'application/json'
            },
            body: fd
          };
        }

        // Obtém token CSRF antes de qualquer POST público (login/cadastro).
        const csrfResponse = await fetch('/user/csrf', { credentials: 'same-origin' });
        if (!csrfResponse.ok) throw new Error('Não foi possível iniciar uma sessão segura. Atualize a página.');
        const csrf = await csrfResponse.json();
        options.headers = new Headers(options.headers || {});
        options.headers.set(csrf.headerName || 'X-CSRF-TOKEN', csrf.token);

        const response = await fetch(API[kind], {
          ...options,
          credentials: 'same-origin'
        });

        const responseText = await response.text();
        let data = {};
        try {
          data = responseText ? JSON.parse(responseText) : {};
        } catch {
          data = { message: responseText };
        }

        if (!response.ok) {
          throw new Error(
              data.error ||
              data.message ||
              `Erro ${response.status}: não foi possível concluir.`
          );
        }

        if (kind === 'register') {
          feedback(fb, data.message || responseText || 'Cadastro iniciado. Confira sua caixa de e-mail para confirmar o endereço.', 'ok');
          form.reset();
          if (preview) preview.hidden = true;
          if (holder) holder.hidden = false;
          btn.disabled = false;
          return;
        }

        feedback(fb, 'Tudo certo! Entrando na biblioteca...', 'ok');
        location.assign(data.redirect || API.redirect);

      } catch (error) {
        feedback(
            fb,
            error.message || 'Falha de conexão. Tente novamente.',
            'error'
        );

        btn.disabled = false;
      }
    }

    $('#login-form')?.addEventListener('submit', e => {
      e.preventDefault();
      submit(e.currentTarget, 'login');
    });

    $('#register-form')?.addEventListener('submit', e => {
      e.preventDefault();
      submit(e.currentTarget, 'register');
    });

    const forgotForm = $('#forgot-password-form');
    $('#forgot-password-link')?.addEventListener('click', () => {
      if (forgotForm) forgotForm.hidden = !forgotForm.hidden;
      $('#forgot-email')?.focus();
    });

    async function postForm(url, values, feedbackElement) {
      const csrfResponse = await fetch('/user/csrf', { credentials: 'same-origin' });
      if (!csrfResponse.ok) throw new Error('Não foi possível iniciar uma sessão segura. Atualize a página.');
      const csrf = await csrfResponse.json();
      const headers = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' };
      headers[csrf.headerName || 'X-CSRF-TOKEN'] = csrf.token;
      const response = await fetch(url, { method: 'POST', credentials: 'same-origin', headers, body: new URLSearchParams(values) });
      const message = await response.text();
      if (!response.ok) throw new Error(message || 'Não foi possível concluir a solicitação.');
      feedback(feedbackElement, message, 'ok');
      return message;
    }

    forgotForm?.addEventListener('submit', async e => {
      e.preventDefault();
      const email = $('#forgot-email')?.value.trim() || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { feedback($('#forgot-feedback'), 'Digite um e-mail válido.', 'error'); return; }
      const button = $('.submit-button', forgotForm);
      if (button) button.disabled = true;
      try { await postForm(API.forgot, { email }, $('#forgot-feedback')); }
      catch (error) { feedback($('#forgot-feedback'), error.message, 'error'); }
      finally { if (button) button.disabled = false; }
    });

    const resetPanel = $('#reset-password-panel');
    const resetToken = new URLSearchParams(location.search).get('resetToken');
    if (resetToken && resetPanel) {
      $('#login-panel').hidden = true; $('#register-panel').hidden = true;
      $('.form-switch')?.setAttribute('hidden', ''); resetPanel.hidden = false;
    }
    resetPanel?.querySelector('[data-open-login]')?.addEventListener('click', () => {
      resetPanel.hidden = true; $('.form-switch')?.removeAttribute('hidden'); showTab('login');
    });
    $('#reset-password-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const password = $('#reset-password')?.value || '';
      if (password.length < 8) { feedback($('#reset-feedback'), 'A senha precisa ter no mínimo 8 caracteres.', 'error'); return; }
      const button = $('.submit-button', e.currentTarget); if (button) button.disabled = true;
      try {
        await postForm(API.reset, { token: resetToken || '', password }, $('#reset-feedback'));
        history.replaceState(null, '', '/');
        setTimeout(() => { resetPanel.hidden = true; $('.form-switch')?.removeAttribute('hidden'); showTab('login'); }, 1800);
      } catch (error) { feedback($('#reset-feedback'), error.message, 'error'); }
      finally { if (button) button.disabled = false; }
    });

    const query = new URLSearchParams(location.search);
    if (query.get('verified') === '1') feedback($('#login-feedback'), 'E-mail confirmado! Agora você já pode entrar.', 'ok');
    if (query.get('verified') === '0') feedback($('#login-feedback'), 'O link de confirmação é inválido ou expirou. Solicite suporte para reativar o cadastro.', 'error');
    if (query.has('verified')) history.replaceState(null, '', '/');

    $$('input').forEach(input => {
      input.addEventListener('input', () => {
        input.removeAttribute('aria-invalid');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuth, {
      once: true
    });
  } else {
    initAuth();
  }
})();
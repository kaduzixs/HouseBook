
'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;

    const THEMES = ['forest', 'ember', 'violet', 'ocean'];
    const COLORS = [
        'pink', 'red', 'orange', 'yellow', 'green',
        'blue', 'purple', 'cyan', 'black', 'white'
    ];

    const GUARDIANS = {
        forest: '🐍',
        ember: '🦁',
        violet: '🦅',
        ocean: '🦡'
    };

    // Recupera as preferências salvas na tela de autenticação.
    const savedTheme = localStorage.getItem('housebook.site.theme');
    const savedMode = localStorage.getItem('housebook.site.mode');
    const savedColor = localStorage.getItem('housebook.site.color');

    if (THEMES.includes(savedTheme)) {
        root.dataset.theme = savedTheme;
    }

    if (['light', 'dark'].includes(savedMode)) {
        root.dataset.mode = savedMode;
    }

    if (COLORS.includes(savedColor)) {
        root.dataset.color = savedColor;
    }

    // Elementos principais.
    const accessToggle = document.getElementById('access-toggle');
    const accessPanel = document.getElementById('access-panel');
    const closeAccess = document.getElementById('close-access');
    const appearanceToggle = document.getElementById('appearance-toggle');
    const contrastToggle = document.getElementById('contrast-toggle');
    const profileMenuToggle = document.getElementById('profile-menu-toggle');
    const profileMenu = document.getElementById('profile-menu');
    const menuAccessButton = document.getElementById('menu-access-button');
    const heroAnimal = document.getElementById('hero-house-animal');

    // Cria o animal decorativo ao fundo.
    let guardian = document.querySelector('.bg-animal');

    if (!guardian) {
        guardian = document.createElement('div');
        guardian.className = 'bg-animal';
        guardian.setAttribute('aria-hidden', 'true');

        document.querySelector('.forest-scene')?.appendChild(guardian);
    }

    function syncGuardian(theme = root.dataset.theme || 'forest') {
        const animal = GUARDIANS[theme] || GUARDIANS.forest;

        guardian.textContent = animal;

        if (heroAnimal) {
            heroAnimal.textContent = animal;
        }
    }

    syncGuardian();

    // Abre e fecha o painel de acessibilidade.
    function openAccessibility() {
        if (!accessPanel) return;

        accessPanel.hidden = false;
        accessToggle?.setAttribute('aria-expanded', 'true');

        if (profileMenu) {
            profileMenu.hidden = true;
            profileMenuToggle?.setAttribute('aria-expanded', 'false');
        }
    }

    function closeAccessibility() {
        if (!accessPanel) return;

        accessPanel.hidden = true;
        accessToggle?.setAttribute('aria-expanded', 'false');
    }

    accessToggle?.addEventListener('click', () => {
        if (accessPanel.hidden) {
            openAccessibility();
        } else {
            closeAccessibility();
        }
    });

    closeAccess?.addEventListener('click', closeAccessibility);

    menuAccessButton?.addEventListener('click', () => {
        if (profileMenu) {
            profileMenu.hidden = true;
            profileMenuToggle?.setAttribute('aria-expanded', 'false');
        }

        openAccessibility();
    });

    // Fecha os painéis com Escape.
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeAccessibility();

            if (profileMenu) {
                profileMenu.hidden = true;
                profileMenuToggle?.setAttribute('aria-expanded', 'false');
            }
        }
    });

    // Menu de perfil.
    profileMenuToggle?.addEventListener('click', () => {
        const opening = profileMenu.hidden;

        profileMenu.hidden = !opening;
        profileMenuToggle.setAttribute('aria-expanded', String(opening));
    });

    document.addEventListener('click', event => {
        if (
            profileMenu &&
            !profileMenu.hidden &&
            !event.target.closest('.profile-menu-wrap')
        ) {
            profileMenu.hidden = true;
            profileMenuToggle?.setAttribute('aria-expanded', 'false');
        }
    });

    // Tamanho do texto.
    document.querySelectorAll('[data-font-choice]').forEach(button => {
        button.addEventListener('click', () => {
            const size = button.dataset.fontChoice;

            root.dataset.font = size;
            root.style.setProperty(
                '--f',
                size === 'large' ? '1.2' : '1'
            );

            document.querySelectorAll('[data-font-choice]').forEach(item => {
                item.setAttribute(
                    'aria-pressed',
                    String(item === button)
                );
            });

            localStorage.setItem('housebook.site.font', size);
        });
    });

    const savedFont = localStorage.getItem('housebook.site.font');

    if (['normal', 'large'].includes(savedFont)) {
        root.dataset.font = savedFont;
        root.style.setProperty(
            '--f',
            savedFont === 'large' ? '1.2' : '1'
        );

        document.querySelectorAll('[data-font-choice]').forEach(button => {
            button.setAttribute(
                'aria-pressed',
                String(button.dataset.fontChoice === savedFont)
            );
        });
    }

    // Modo claro e escuro.
    function syncAppearance() {
        if (!appearanceToggle) return;

        const light = root.dataset.mode === 'light';

        appearanceToggle.setAttribute('aria-pressed', String(light));
        appearanceToggle.textContent = light
            ? 'Ativar modo noturno'
            : 'Ativar modo claro';
    }

    appearanceToggle?.addEventListener('click', () => {
        const mode = root.dataset.mode === 'light'
            ? 'dark'
            : 'light';

        root.dataset.mode = mode;
        localStorage.setItem('housebook.site.mode', mode);

        syncAppearance();
    });

    syncAppearance();

    // Alto contraste.
    function syncContrast() {
        if (!contrastToggle) return;

        const enabled = root.dataset.contrast === 'high';

        contrastToggle.setAttribute('aria-pressed', String(enabled));
        contrastToggle.textContent = enabled
            ? 'Desativar alto contraste'
            : 'Ativar alto contraste';
    }

    contrastToggle?.addEventListener('click', () => {
        const enabled = root.dataset.contrast !== 'high';

        root.dataset.contrast = enabled ? 'high' : 'normal';

        syncContrast();
    });

    syncContrast();

    // Seleção das casas de Hogwarts.
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
        button.addEventListener('click', () => {
            const theme = button.dataset.themeChoice;

            if (!THEMES.includes(theme)) return;

            root.dataset.theme = theme;
            root.removeAttribute('data-color');

            localStorage.setItem('housebook.site.theme', theme);
            localStorage.removeItem('housebook.site.color');

            syncGuardian(theme);
            updateHouseSelection(theme);
            updateColorSelection('');
        });
    });

    function updateHouseSelection(theme) {
        document.querySelectorAll('[data-theme-choice]').forEach(button => {
            button.setAttribute(
                'aria-pressed',
                String(button.dataset.themeChoice === theme)
            );
        });
    }

    updateHouseSelection(root.dataset.theme || 'forest');

    // Cores personalizadas.
    function updateColorSelection(color) {
        document.querySelectorAll('[data-color-choice]').forEach(button => {
            button.setAttribute(
                'aria-pressed',
                String(button.dataset.colorChoice === color)
            );
        });
    }

    document.querySelectorAll('[data-color-choice]').forEach(button => {
        button.addEventListener('click', () => {
            const color = button.dataset.colorChoice;

            if (!COLORS.includes(color)) return;

            root.dataset.color = color;

            localStorage.setItem('housebook.site.color', color);

            updateColorSelection(color);
            updateHouseSelection('');
        });
    });

    if (COLORS.includes(savedColor)) {
        updateColorSelection(savedColor);
    }

    // Volta para a cor original da casa.
    document.getElementById('reset-generic-color')
        ?.addEventListener('click', () => {
            root.removeAttribute('data-color');

            localStorage.removeItem('housebook.site.color');

            const theme = root.dataset.theme || 'forest';

            updateColorSelection('');
            updateHouseSelection(theme);
            syncGuardian(theme);
        });

    // Tema do leitor.
    const readerDialog = document.getElementById('reader-dialog');
    const readerTheme = document.getElementById('reader-theme');

    readerTheme?.addEventListener('change', () => {
        if (!readerDialog) return;

        readerDialog.dataset.readerTheme = readerTheme.value;
    });

    if (readerDialog && readerTheme) {
        readerDialog.dataset.readerTheme = readerTheme.value;
    }
});

/* The Magic House — ambientação animada (velas flutuantes, faíscas e varinhas).
   Compartilhado por index.html e books.html. Só cria elementos decorativos. */
(() => {
    'use strict';

    // Fontes carregadas sem bloquear a página (se o Google Fonts estiver lento, usa fontes do sistema)
    try {
        const font = document.createElement('link');
        font.rel = 'stylesheet';
        font.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cinzel+Decorative:wght@700;900&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap';
        document.head.appendChild(font);
    } catch (e) { /* ignora */ }

    function build() {
        const scene = document.querySelector('.forest-scene');
        if (!scene || scene.querySelector('.hp-layer')) return;

        const layer = document.createElement('div');
        layer.className = 'hp-layer';
        layer.setAttribute('aria-hidden', 'true');

        const rnd = (a, b) => a + Math.random() * (b - a);
        const px = n => `${n}px`;

        // Velas penduradas em cordas invisíveis
        for (let i = 0; i < 9; i++) {
            const candle = document.createElement('div');
            candle.className = 'hp-candle';
            candle.append(document.createElement('i'));
            candle.style.setProperty('--x', `${i < 5 ? 3 + i * 6 + rnd(-1, 1) : 70 + (i - 5) * 7 + rnd(-1, 1)}%`);
            candle.style.setProperty('--y', `${rnd(8, 24)}%`);
            candle.style.setProperty('--rope', px(rnd(30, 120)));
            candle.style.setProperty('--delay', `${-rnd(0, 6)}s`);
            layer.append(candle);
        }

        // Faíscas douradas subindo
        for (let i = 0; i < 26; i++) {
            const spark = document.createElement('span');
            spark.className = 'hp-spark';
            spark.style.setProperty('--x', `${rnd(2, 98)}%`);
            spark.style.setProperty('--y', `${rnd(40, 96)}%`);
            spark.style.setProperty('--s', px(rnd(4, 10)));
            spark.style.setProperty('--d', `${rnd(9, 20)}s`);
            spark.style.setProperty('--delay', `${-rnd(0, 20)}s`);
            layer.append(spark);
        }

        // Livros encantados voando por toda a biblioteca.
        for (let i = 0; i < 5; i++) {
            const book = document.createElement('div');
            book.className = 'hp-flying-book';
            book.setAttribute('aria-hidden', 'true');
            book.innerHTML = '<span class="hp-book-spine"></span><span class="hp-book-spark">✦</span>';
            book.style.setProperty('--y', `${rnd(16, 78)}%`);
            book.style.setProperty('--size', `${rnd(.72, 1.12)}`);
            book.style.setProperty('--duration', `${rnd(28, 48)}s`);
            book.style.setProperty('--delay', `${-rnd(0, 42)}s`);
            book.style.setProperty('--sway', `${rnd(-12, 12)}vh`);
            layer.append(book);
        }

        // Duas varinhas flutuando devagar
        [['6%', '58%'], ['78%', '30%']].forEach(([x, y], i) => {
            const wand = document.createElement('img');
            wand.className = 'hp-wand';
            wand.src = '/images/wand.svg';
            wand.alt = '';
            wand.style.setProperty('--x', x);
            wand.style.setProperty('--y', y);
            wand.style.setProperty('--d', `${9 + i * 3}s`);
            wand.style.setProperty('--delay', `${-i * 4}s`);
            layer.append(wand);
        });

        scene.append(layer);
    }

    // Rastro de faíscas douradas seguindo o cursor
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let last = 0;
        document.addEventListener('pointermove', e => {
            const now = performance.now();
            if (now - last < 45) return;
            last = now;
            const s = document.createElement('span');
            s.className = 'cursor-spark';
            s.style.left = `${e.clientX}px`;
            s.style.top = `${e.clientY}px`;
            s.style.setProperty('--dx', `${(Math.random() - .5) * 40}px`);
            s.style.setProperty('--dy', `${10 + Math.random() * 30}px`);
            document.body.append(s);
            setTimeout(() => s.remove(), 900);
        }, { passive: true });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
})();

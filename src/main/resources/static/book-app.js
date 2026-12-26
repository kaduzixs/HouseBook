(() => {
    'use strict';

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const state = { books: [], results: [], currentBook: null, chapters: [], chapter: 0, paragraph: 0, csrf: null, filter: 'all' };
    const PLACEHOLDER = '/images/book-placeholder.svg';

    async function request(url, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const headers = new Headers(options.headers || {});
        if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
            if (!state.csrf) {
                const tokenResponse = await fetch('/user/csrf', { credentials: 'same-origin' });
                if (tokenResponse.ok) state.csrf = await tokenResponse.json();
            }
            if (state.csrf?.token) headers.set(state.csrf.headerName || 'X-CSRF-TOKEN', state.csrf.token);
        }
        const response = await fetch(url, { ...options, method, headers, credentials: 'same-origin' });
        if (response.status === 401) {
            if (String(url).startsWith('/user/me')) location.assign('/');
            throw new Error('Sua sessão expirou. Entre novamente.');
        }
        const type = response.headers.get('content-type') || '';
        const data = type.includes('application/json') ? await response.json().catch(() => null) : await response.text();
        if (!response.ok) {
            const message = typeof data === 'string' ? data : data?.message || data?.error;
            throw new Error(message || `Erro HTTP ${response.status}.`);
        }
        return data;
    }

    function feedback(message, error = false) {
        const el = $('#page-feedback');
        if (!el) return;
        el.textContent = message || '';
        el.classList.toggle('is-error', error);
    }

    function coverUrl(book) {
        if (!book.googleBookId) return '';
        return `/api/books/cover/${encodeURIComponent(book.googleBookId)}?v=2&title=${encodeURIComponent(book.title || '')}&author=${encodeURIComponent(book.authors || '')}`;
    }

    function card(book, owned = false) {
        const article = document.createElement('article');
        article.className = 'book-card';
        const cover = document.createElement('img');
        cover.className = 'book-cover';
        cover.alt = `Capa de ${book.title || 'livro'}`;
        cover.loading = 'lazy';
        // As capas passam pelo backend: a CSP bloqueia imagens externas no navegador.
        cover.src = coverUrl(book) || PLACEHOLDER;
        cover.onerror = () => { cover.onerror = null; cover.src = PLACEHOLDER; };
        const body = document.createElement('div');
        body.className = 'book-card-body';
        const title = document.createElement('h3');
        title.textContent = book.title || 'Título não informado';
        const author = document.createElement('p');
        author.textContent = book.authors || 'Autor desconhecido';
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'primary-button';
        action.textContent = owned ? 'Ler livro' : 'Adicionar à biblioteca';
        action.addEventListener('click', () => owned ? openReader(book) : acquire(book));
        body.append(title, author, action);
        article.append(cover, body);
        return article;
    }

    function renderBooks() {
        const library = state.books;
        const query = ($('#library-search')?.value || '').toLocaleLowerCase('pt-BR');
        const filtered = library
            .filter(book => state.filter === 'all' || book.readingStatus === state.filter)
            .filter(book => `${book.title} ${book.authors}`.toLocaleLowerCase('pt-BR').includes(query));
        const grid = $('#library-grid');
        grid.replaceChildren(...filtered.map(book => card(book, true)));
        $('#library-empty').hidden = filtered.length > 0;
        $('#total-books').textContent = String(library.length);
        $('#reading-books').textContent = String(library.filter(b => b.readingStatus === 'READING').length);
        $('#finished-books').textContent = String(library.filter(b => b.readingStatus === 'COMPLETED').length);
        const history = library.filter(b => b.readingStatus === 'COMPLETED');
        $('#history-grid').replaceChildren(...history.map(book => card(book, true)));
        $('#history-empty').hidden = history.length > 0;
    }

    async function loadLibrary() {
        state.books = await request('/api/books/mine');
        renderBooks();
    }

    async function loadDiscover() {
        const data = await request('/api/books/new');
        state.results = data?.results || [];
        const toBook = item => ({
            googleBookId: String(item.id),
            title: item.title,
            authors: (item.authors || []).map(a => a.name).join(', '),
            thumbnail: item.formats?.['image/jpeg'] || ''
        });
        $('#discover-grid').replaceChildren(...state.results.map(item => card(toBook(item))));
        $('#discover-empty').hidden = state.results.length > 0;
        // Vitrine "Livros Disponíveis" da página inicial: os cinco mais populares.
        $('#home-books-grid')?.replaceChildren(...state.results.slice(0, 5).map(item => card(toBook(item))));
        const homeEmpty = $('#home-books-empty');
        if (homeEmpty) homeEmpty.hidden = state.results.length > 0;
    }

    // Avaliações da comunidade no pergaminho da página inicial (somente textContent: nada de HTML vindo do servidor).
    async function loadHomeReviews() {
        const box = $('#home-reviews');
        if (!box) return;
        try {
            const list = await request('/api/reviews/global');
            const items = (Array.isArray(list) ? list : []).slice(0, 3).map(review => {
                const item = document.createElement('article');
                item.className = 'review-item';
                const avatar = document.createElement('span');
                avatar.className = 'review-avatar';
                avatar.setAttribute('aria-hidden', 'true');
                avatar.textContent = (review.userName || '?').trim().charAt(0).toUpperCase() || '?';
                const body = document.createElement('div');
                const who = document.createElement('div');
                who.className = 'review-who';
                const name = document.createElement('strong');
                name.textContent = review.userName || 'Leitor';
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
                const stars = document.createElement('span');
                stars.className = 'review-stars';
                stars.setAttribute('aria-label', `${rating} de 5 estrelas`);
                stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);
                who.append(name, stars);
                const quote = document.createElement('p');
                quote.className = 'review-quote';
                quote.textContent = `“${review.comment || ''}”`;
                const date = document.createElement('span');
                date.className = 'review-date';
                const when = review.createdAt ? new Date(review.createdAt) : null;
                date.textContent = [review.bookTitle, when && !isNaN(when) ? when.toLocaleDateString('pt-BR') : '']
                    .filter(Boolean).join(' · ');
                body.append(who, quote, date);
                item.append(avatar, body);
                return item;
            });
            if (!items.length) {
                const empty = document.createElement('p');
                empty.className = 'review-empty';
                empty.textContent = 'Ainda não há avaliações. Seja o primeiro a compartilhar sua opinião!';
                box.replaceChildren(empty);
            } else {
                box.replaceChildren(...items);
            }
        } catch (_) {
            const fail = document.createElement('p');
            fail.className = 'review-empty';
            fail.textContent = 'Não foi possível carregar as avaliações agora.';
            box.replaceChildren(fail);
        }
    }

    async function searchBooks(event) {
        event?.preventDefault();
        const query = ($('#book-search')?.value || $('#global-search')?.value || '').trim();
        if (!query) return;
        const params = new URLSearchParams({ q: query });
        const language = $('#book-language')?.value;
        const topic = $('#book-topic')?.value;
        const format = $('#book-format')?.value;
        if (language) params.set('language', language);
        if (topic) params.set('topic', topic);
        if (format) params.set('mimeType', format);
        try {
            const data = await request(`/api/books/search?${params}`);
            state.results = data?.results || [];
            $('#discover-grid').replaceChildren(...state.results.map(item => card({
                googleBookId: String(item.id), title: item.title,
                authors: (item.authors || []).map(a => a.name).join(', '),
                thumbnail: item.formats?.['image/jpeg'] || ''
            })));
            $('#discover-empty').hidden = state.results.length > 0;
            $('#discover-title').textContent = `Resultados para “${query}”`;
            showView('discover');
        } catch (error) { feedback(error.message, true); }
    }

    async function acquire(book) {
        try {
            await request(`/api/books/acquire/${encodeURIComponent(book.googleBookId)}`, { method: 'POST' });
            await loadLibrary();
            feedback('Livro adicionado à sua biblioteca.');
        } catch (error) { feedback(error.message, true); }
    }

    function showView(view) {
        ['home', 'library', 'discover', 'history'].forEach(name => {
            const el = $(`#${name}-view`);
            if (el) el.hidden = name !== view;
        });
        // O histórico faz parte de "Minha Leitura" no menu.
        const navView = view === 'history' ? 'library' : view;
        $$('.nav-link[data-view]').forEach(nav => {
            const active = nav.dataset.view === navView;
            nav.classList.toggle('active', active);
            if (active) nav.setAttribute('aria-current', 'page'); else nav.removeAttribute('aria-current');
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderChapter(chapter) {
        $('#reader-chapter-title').textContent = chapter.title || `Capítulo ${chapter.chapterNumber}`;
        $('#reader-chapter-label').textContent = `CAPÍTULO ${chapter.chapterNumber}`;
        const content = $('#reader-content');
        content.replaceChildren();
        const paragraphs = (chapter.content || '').split(/\n\s*\n/).filter(Boolean);
        paragraphs.forEach((text, index) => {
            const p = document.createElement('p');
            p.textContent = text;
            p.dataset.paragraph = String(index);
            content.append(p);
        });
        state.paragraph = 0;
        $('#reader-position').textContent = `Capítulo ${chapter.chapterNumber} de ${state.chapters.length}`;
        const percent = state.chapters.length ? Math.round(chapter.chapterNumber / state.chapters.length * 100) : 0;
        $('.reader-progress')?.setAttribute('aria-valuenow', String(percent));
        $('#reader-progress-bar').style.width = `${percent}%`;
        $('#reader-previous').disabled = chapter.chapterNumber <= 1;
        $('#reader-next').disabled = chapter.chapterNumber >= state.chapters.length;
        saveProgress();
    }

    async function loadChapter(number) {
        const data = await request(`/api/reader/${state.currentBook.userBookId}/chapters/${number}`);
        state.chapter = number;
        renderChapter(data);
    }

    async function openReader(book) {
        state.currentBook = book;
        $('#reader-book-title').textContent = book.title || 'Leitor The Magic House';
        $('#reader-book-author').textContent = book.authors || '';
        const readerCover = $('#reader-cover');
        readerCover.onerror = () => { readerCover.onerror = null; readerCover.src = PLACEHOLDER; };
        readerCover.src = coverUrl(book) || PLACEHOLDER;
        readerCover.hidden = false;
        $('#reader-loading').hidden = false;
        $('#reader-empty').hidden = true;
        $('#reader-content').replaceChildren();
        $('#reader-dialog').showModal();
        try {
            const stateData = await request(`/api/reader/${book.userBookId}`);
            state.chapters = stateData.chapters || [];
            const list = $('#reader-chapter-list');
            list.replaceChildren();
            state.chapters.forEach(chapter => {
                const item = document.createElement('li');
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = chapter.title;
                button.addEventListener('click', () => loadChapter(chapter.chapterNumber).catch(showReaderError));
                item.append(button); list.append(item);
            });
            $('#reader-loading').hidden = true;
            if (!state.chapters.length) {
                $('#reader-empty').hidden = false;
                $('#reader-retry').hidden = !stateData.officialTextAvailable;
                return;
            }
            await loadChapter(stateData.currentChapter || 1);
        } catch (error) { showReaderError(error); }
    }

    function showReaderError(error) {
        $('#reader-loading').hidden = true;
        $('#reader-empty').hidden = false;
        $('#reader-empty-title').textContent = 'Não foi possível carregar o conteúdo';
        $('#reader-empty-text').textContent = error.message;
        $('#reader-retry').hidden = false;
    }

    async function saveProgress() {
        if (!state.currentBook || !state.chapter) return;
        try {
            await request(`/api/reader/${state.currentBook.userBookId}/progress`, {
                method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentChapter: state.chapter, currentParagraph: state.paragraph })
            });
        } catch (_) {}
    }

    async function importText(event) {
        event.preventDefault();
        const file = $('#reader-file').files?.[0];
        if (!file || !state.currentBook) return;
        const form = new FormData();
        form.append('file', file);
        try {
            await request(`/api/reader/${state.currentBook.userBookId}/content`, { method: 'POST', body: form });
            await openReader(state.currentBook);
        } catch (error) { showReaderError(error); }
    }

    async function init() {
        try {
            const user = await request('/user/me');
            $('#profile-name').textContent = user.name;
            $('#menu-profile-name').textContent = user.name;
            $('#profile-email').textContent = user.email;
            $('#profile-initial').textContent = (user.name || 'H').charAt(0).toUpperCase();
            await loadLibrary();
            // Itens externos não seguram a tela: carregam em paralelo, cada um com seu próprio erro
            loadDiscover().catch(e => feedback(e.message, true));
            loadHomeReviews().catch(() => {});
        } catch (error) { feedback(error.message, true); }
    }

    $$('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
    $$('[data-open-discover]').forEach(button => button.addEventListener('click', () => showView('discover')));
    $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
        state.filter = button.dataset.filter;
        $$('[data-filter]').forEach(b => b.classList.toggle('active', b === button));
        renderBooks();
    }));
    $('#home-reviews-open')?.addEventListener('click', () => $('#community-nav-button')?.click());
    $('#nav-profile-button')?.addEventListener('click', () => $('#edit-profile-button')?.click());
    $('#discover-button')?.addEventListener('click', () => showView('discover'));
    $('#discover-button')?.addEventListener('click', () => $('#book-search')?.focus());
    $('#global-search-form')?.addEventListener('submit', searchBooks);
    $('#book-search-form')?.addEventListener('submit', searchBooks);
    $('#retry-discover')?.addEventListener('click', () => loadDiscover().catch(e => feedback(e.message, true)));
    $('#library-search')?.addEventListener('input', renderBooks);
    $('#reader-close')?.addEventListener('click', () => $('#reader-dialog').close());
    $('#reader-back')?.addEventListener('click', () => $('#reader-dialog').close());
    $('#reader-next')?.addEventListener('click', () => loadChapter(state.chapter + 1).catch(showReaderError));
    $('#reader-previous')?.addEventListener('click', () => loadChapter(state.chapter - 1).catch(showReaderError));
    $('#reader-retry')?.addEventListener('click', () => state.currentBook && openReader(state.currentBook));
    $('#reader-upload-form')?.addEventListener('submit', importText);
    $('#reader-content')?.addEventListener('click', event => {
        const paragraph = event.target.closest('[data-paragraph]');
        if (paragraph) { state.paragraph = Number(paragraph.dataset.paragraph); saveProgress(); }
    });
    $('#reader-larger')?.addEventListener('click', () => {
        const el = $('#reader-content'); el.style.fontSize = `${Math.min(1.8, (parseFloat(getComputedStyle(el).fontSize) / 16) + .1)}rem`;
    });
    $('#reader-smaller')?.addEventListener('click', () => {
        const el = $('#reader-content'); el.style.fontSize = `${Math.max(.8, (parseFloat(getComputedStyle(el).fontSize) / 16) - .1)}rem`;
    });
    $('#reader-theme')?.addEventListener('change', event => {
        $('#reader-page').dataset.theme = event.target.value;
    });
    $('#profile-menu-toggle')?.addEventListener('click', () => {
        const menu = $('#profile-menu'); menu.hidden = !menu.hidden;
        $('#profile-menu-toggle').setAttribute('aria-expanded', String(!menu.hidden));
    });
    $('#logout-button')?.addEventListener('click', async () => {
        try { await request('/user/logout', { method: 'POST' }); } finally { location.assign('/'); }
    });
    $('#edit-profile-button')?.addEventListener('click', () => {
        $('#edit-name').value = $('#profile-name').textContent;
        $('#profile-dialog').showModal();
    });
    $$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => $(`#${button.dataset.closeDialog}`).close()));
    $('#profile-form')?.addEventListener('submit', async event => {
        event.preventDefault();
        try {
            await request('/user/profile', { method: 'POST', body: new FormData(event.currentTarget) });
            $('#profile-dialog').close(); await init();
        } catch (error) { $('#profile-feedback').textContent = error.message; }
    });

    document.addEventListener('DOMContentLoaded', init);
})();
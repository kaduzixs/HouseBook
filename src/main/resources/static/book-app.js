(() => {
    'use strict';

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const state = { books: [], results: [], currentBook: null, chapters: [], chapter: 0, paragraph: 0, csrf: null };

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
            location.assign('/');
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
        return `/api/books/cover/${encodeURIComponent(book.googleBookId)}?title=${encodeURIComponent(book.title || '')}&author=${encodeURIComponent(book.authors || '')}`;
    }

    function card(book, owned = false) {
        const article = document.createElement('article');
        article.className = 'book-card';
        const cover = document.createElement('img');
        cover.className = 'book-cover';
        cover.alt = `Capa de ${book.title || 'livro'}`;
        cover.loading = 'lazy';
        cover.src = book.thumbnail || coverUrl(book);
        cover.onerror = () => { cover.onerror = null; cover.src = '/images/book-placeholder.png'; };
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
        const filtered = library.filter(book => `${book.title} ${book.authors}`.toLocaleLowerCase('pt-BR').includes(query));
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
        const grid = $('#discover-grid');
        grid.replaceChildren(...state.results.map(item => card({
            googleBookId: String(item.id),
            title: item.title,
            authors: (item.authors || []).map(a => a.name).join(', '),
            thumbnail: item.formats?.['image/jpeg'] || ''
        })));
        $('#discover-empty').hidden = state.results.length > 0;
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
        ['library', 'discover', 'history'].forEach(name => {
            const el = $(`#${name}-view`);
            if (el) el.hidden = name !== view;
            const nav = $(`[data-view="${name}"]`);
            nav?.classList.toggle('active', name === view);
        });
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
        $('#reader-book-title').textContent = book.title || 'Leitor HouseBook';
        $('#reader-book-author').textContent = book.authors || '';
        $('#reader-cover').src = book.thumbnail || coverUrl(book);
        $('#reader-cover').hidden = false;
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
            await Promise.all([loadLibrary(), loadDiscover()]);
        } catch (error) { feedback(error.message, true); }
    }

    $$('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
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
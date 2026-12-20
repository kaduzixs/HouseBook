/* The Magic House — avaliações da comunidade. Requisições usam sessão e CSRF do Spring Security. */
(() => {
  'use strict';
  const API = '/api/reviews';
  let csrf = null, currentUserId = null, editingReviewId = null;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[ch]));

  const stars = rating => '★'.repeat(Number(rating)||0) + '☆'.repeat(5-(Number(rating)||0));

  const style = document.createElement('style');
  style.textContent = `
    .hb-review-launch{position:fixed;right:22px;bottom:22px;z-index:10000;background:var(--accent,#bd984d);color:var(--on,#17130d);border:1px solid #e6c779;border-radius:28px;padding:13px 19px;font-weight:800;cursor:pointer;box-shadow:0 5px 22px #0008}
    .hb-review-dialog{width:min(900px,95vw);max-height:88vh;overflow:auto;background:radial-gradient(ellipse at top right,#263b2d 0,transparent 42%),linear-gradient(145deg,#111810,#090d0a);color:#f2e8d1;border:1px solid #d7b96d;border-radius:22px;padding:clamp(18px,3vw,32px);box-shadow:0 0 0 5px #d7b96d12,0 28px 90px #000d,inset 0 0 45px #d7b96d08;backdrop-filter:blur(12px)}
    .hb-review-dialog::backdrop{background:radial-gradient(ellipse at center,#142018aa,#000e);backdrop-filter:blur(8px)}.hb-review-dialog h2{color:#e6c878;font-family:Georgia,serif;letter-spacing:.04em;text-shadow:0 0 18px #d6b66c33}.hb-review-dialog h3{color:#d9c28b;font-family:Georgia,serif;border-bottom:1px solid #8d754433;padding-bottom:8px;margin-top:24px}.hb-review-dialog>p{color:#cfc5ad;line-height:1.65}
    .hb-review-dialog input,.hb-review-dialog select,.hb-review-dialog textarea{box-sizing:border-box;width:100%;background:#252b25;color:#f4ead4;border:1px solid #766744;border-radius:8px;padding:10px;margin:6px 0 12px}
    .hb-review-dialog button{background:linear-gradient(135deg,#e4ca83,#a88743);color:#19150d;border:1px solid #f0d99b;border-radius:10px;padding:10px 14px;cursor:pointer;font-weight:800;box-shadow:0 4px 14px #0004;transition:transform .18s,filter .18s}.hb-review-dialog button:hover{transform:translateY(-2px);filter:brightness(1.12)}.hb-review-dialog button:active{transform:translateY(0)}
    .hb-review-card{position:relative;overflow:hidden;border:1px solid #76633c;border-radius:14px;padding:16px 18px;margin:12px 0;background:linear-gradient(125deg,#202b21,#141a15);box-shadow:0 8px 24px #0005;transition:transform .2s,border-color .2s}.hb-review-card:hover{transform:translateY(-2px);border-color:#d4b76c}.hb-review-card::before{content:'✦';position:absolute;right:14px;top:10px;color:#d6b66c55;font-size:1.3rem}
    .hb-review-stars{color:#f1ce70;font-size:1.2rem;letter-spacing:.08em;text-shadow:0 0 12px #e6bd5933}.hb-review-meta{font-size:.82rem;color:#b9ad91;margin-top:8px}.hb-review-card p{color:#e6ddc9;line-height:1.7;white-space:pre-wrap}.hb-review-row strong{color:#e5d4a7}
    .hb-review-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
    .hb-review-actions{display:flex;gap:8px;margin-top:8px}.hb-review-actions button{padding:6px 10px}
    .hb-review-dialog button:focus-visible,.hb-review-launch:focus-visible{outline:3px solid #fff;outline-offset:3px}`;
  document.head.append(style);

  const launch = document.createElement('button');
  launch.className = 'hb-review-launch';
  launch.type = 'button';
  launch.textContent = '📜 Comunidade';
  launch.setAttribute('aria-haspopup','dialog');
  document.body.append(launch);

  const dialog = document.createElement('dialog');
  dialog.className = 'hb-review-dialog';
  dialog.setAttribute('aria-labelledby','hb-review-title');
  dialog.innerHTML = `
    <div class="hb-review-row"><h2 id="hb-review-title">📜 Comunidade The Magic House</h2><button id="hb-review-close" type="button">Fechar ✕</button></div>
    <p>Compartilhe sua opinião e descubra avaliações de outros leitores.</p>
    <label for="hb-review-book">Livro da sua biblioteca</label><select id="hb-review-book"><option value="">Carregando livros…</option></select>
    <div id="hb-review-summary" aria-live="polite"></div>
    <form id="hb-review-form">
      <label for="hb-review-rating">Sua nota</label><select id="hb-review-rating" required>
        <option value="5">★★★★★ — 5</option><option value="4">★★★★☆ — 4</option><option value="3">★★★☆☆ — 3</option><option value="2">★★☆☆☆ — 2</option><option value="1">★☆☆☆☆ — 1</option>
      </select>
      <label for="hb-review-comment">Comentário</label><textarea id="hb-review-comment" maxlength="2000" rows="4" required placeholder="O que você achou da leitura? (até 2000 caracteres)"></textarea>
      <div class="hb-review-row"><button id="hb-review-submit" type="submit">Publicar avaliação</button><button id="hb-review-cancel-edit" type="button" hidden>Cancelar edição</button></div>
    </form>
    <h3>Avaliações deste livro</h3><div id="hb-review-list" aria-live="polite"></div>
    <h3>Feed global da comunidade</h3><div id="hb-review-global" aria-live="polite"></div>`;
  document.body.append(dialog);

  const $ = selector => dialog.querySelector(selector);

  async function request(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});

    if (['POST','PUT','PATCH','DELETE'].includes(method)) {
      if (!csrf) {
        const tokenResponse = await fetch('/user/csrf', {credentials:'same-origin'});
        if (tokenResponse.ok) csrf = await tokenResponse.json();
      }

      if (csrf?.token) headers.set(csrf.headerName || 'X-CSRF-TOKEN', csrf.token);
      if (options.body && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
    }

    const response = await fetch(url,{
      ...options,
      method,
      headers,
      credentials:'same-origin'
    });

    const type = response.headers.get('content-type') || '';
    const data = type.includes('application/json')
        ? await response.json().catch(()=>null)
        : await response.text();

    if (!response.ok) {
      throw new Error((typeof data === 'string' ? data : data?.message || data?.error) || `Falha HTTP ${response.status}`);
    }

    return response.status === 204 ? null : data;
  }

  async function loadBooks() {
    const data = await request('/api/books/mine');
    const select = $('#hb-review-book');
    select.innerHTML = '<option value="">Selecione um livro…</option>';

    data.forEach(book => {
      const option = document.createElement('option');
      option.value = book.bookId;
      option.textContent = book.title || `Livro #${book.bookId}`;
      select.append(option);
    });
  }

  function makeCard(review, target) {
    const card = document.createElement('article');
    card.className = 'hb-review-card';

    card.innerHTML = `
      <div class="hb-review-row">
        <strong>${esc(review.userName)}${target.dataset.global === 'true' ? ` · ${esc(review.bookTitle)}` : ''}</strong>
        <span class="hb-review-stars" aria-label="${review.rating} de 5 estrelas">${stars(review.rating)}</span>
      </div>
      <p>${esc(review.comment)}</p>
      <div class="hb-review-meta">${review.createdAt ? new Date(review.createdAt).toLocaleString('pt-BR') : ''}</div>`;

    if (Number(review.userId) === Number(currentUserId)) {
      const actions = document.createElement('div');
      actions.className = 'hb-review-actions';

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = 'Editar';
      edit.addEventListener('click',()=>startEdit(review));

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Excluir';
      remove.addEventListener('click',async()=>{
        if (!confirm('Excluir sua avaliação?')) return;
        try {
          await request(`${API}/${review.id}`,{method:'DELETE'});
          await refresh();
        } catch(err) {
          alert(err.message);
        }
      });

      actions.append(edit,remove);
      card.append(actions);
    }

    target.append(card);
  }

  async function loadBookReviews() {
    const id = $('#hb-review-book').value;
    const target = $('#hb-review-list');
    const summary = $('#hb-review-summary');

    target.innerHTML = '';
    summary.textContent = '';
    if (!id) return;

    const list = await request(`${API}/book/${encodeURIComponent(id)}`);

    if (list.length) {
      const average = list.reduce((sum,item)=>sum+item.rating,0)/list.length;
      summary.innerHTML = `<p class="hb-review-stars">${stars(Math.round(average))} <strong>${average.toFixed(1)}/5</strong> · ${list.length} avaliação(ões)</p>`;
    } else {
      summary.textContent = 'Este livro ainda não recebeu avaliações.';
    }

    list.forEach(review=>makeCard(review,target));
  }

  async function loadGlobal() {
    const list = await request(`${API}/global`);
    const target = $('#hb-review-global');
    target.innerHTML = '';
    target.dataset.global = 'true';

    list.slice(0,30).forEach(review=>makeCard(review,target));

    if (!list.length) target.textContent = 'Ainda não há avaliações na comunidade.';
  }

  async function refresh() {
    await loadBookReviews();
    await loadGlobal();
  }

  function startEdit(review) {
    editingReviewId = review.id;
    const bookSelect = $('#hb-review-book');

    if (![...bookSelect.options].some(option => option.value === String(review.bookId))) {
      const option = document.createElement('option');
      option.value = String(review.bookId);
      option.textContent = review.bookTitle || `Livro #${review.bookId}`;
      bookSelect.append(option);
    }

    bookSelect.value = String(review.bookId);
    $('#hb-review-rating').value = String(review.rating);
    $('#hb-review-comment').value = review.comment;
    $('#hb-review-submit').textContent = 'Salvar alterações';
    $('#hb-review-cancel-edit').hidden = false;
    $('#hb-review-form').scrollIntoView({behavior:'smooth',block:'start'});
  }

  function resetEdit() {
    editingReviewId = null;
    $('#hb-review-form').reset();
    $('#hb-review-submit').textContent = 'Publicar avaliação';
    $('#hb-review-cancel-edit').hidden = true;
  }

  document.getElementById('community-nav-button')?.addEventListener('click', () => launch.click());

  launch.addEventListener('click',async()=> {
    dialog.showModal();

    try {
      const me = await request('/user/me');
      currentUserId = me.id;
      await loadBooks();
      await refresh();
    } catch(error) {
      $('#hb-review-list').textContent = error.message;
    }
  });

  $('#hb-review-close').addEventListener('click',()=>dialog.close());
  $('#hb-review-book').addEventListener('change',()=>loadBookReviews().catch(error=>$('#hb-review-list').textContent=error.message));
  $('#hb-review-cancel-edit').addEventListener('click',resetEdit);

  $('#hb-review-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const bookId = $('#hb-review-book').value;
    const comment = $('#hb-review-comment').value.trim();

    if (!bookId) {
      alert('Selecione um livro da sua biblioteca.');
      return;
    }

    if (!comment) {
      alert('Escreva um comentário antes de publicar.');
      return;
    }

    try {
      const payload = {
        rating: Number($('#hb-review-rating').value),
        comment
      };

      const wasEditing = Boolean(editingReviewId);

      if (wasEditing) {
        await request(`${API}/${editingReviewId}`,{method:'PUT',body:JSON.stringify(payload)});
      } else {
        await request(`${API}/book/${encodeURIComponent(bookId)}`,{method:'POST',body:JSON.stringify(payload)});
      }

      resetEdit();
      await refresh();
      alert(wasEditing ? 'Avaliação atualizada!' : 'Avaliação publicada!');
    } catch(error) {
      alert(error.message);
    }
  });
})();

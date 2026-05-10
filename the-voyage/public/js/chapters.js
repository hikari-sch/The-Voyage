/* ═══════════════════════════════════════════════════════════════
   chapters.js — Bab Final page: render, toggle, CRUD
═══════════════════════════════════════════════════════════════ */

window.Chapters = (function () {

  function render() {
    const list     = document.getElementById('chapters-list');
    const chapters = State.getChapters();

    if (!list) return;

    const cards = chapters.map((ch, i) => `
      <div class="chapter-card" data-index="${i}">
        <div class="chapter-card-header js-toggle-chapter">
          <span class="chapter-number">BAB ${ch.id}</span>
          <div class="chapter-info">
            <div class="chapter-title-text">${escHtml(ch.title)}</div>
            <div class="chapter-meta-line">${ch.words.toLocaleString('id')} kata</div>
          </div>
          <span class="chapter-badge ${ch.status === 'final' ? 'badge-final' : 'badge-draft'}">
            ${ch.status === 'final' ? '✓ Final' : '⟳ Draft'}
          </span>
        </div>
        <div class="chapter-body" id="ch-body-${i}">
          <div class="chapter-preview">${escHtml(ch.preview)}</div>
          <div class="chapter-actions">
            <button class="btn-sm js-edit-chapter"   data-index="${i}">✏ Edit</button>
            <button class="btn-sm js-toggle-status"  data-index="${i}">
              ${ch.status === 'final' ? '⟳ Ke Draft' : '✓ Final'}
            </button>
            <button class="btn-sm danger js-delete-chapter" data-index="${i}">🗑</button>
          </div>
        </div>
      </div>
    `).join('');

    list.innerHTML =
      cards +
      `<button class="add-chapter-btn js-add-chapter">+ Tambah Bab Final</button>`;

    attachEvents(list);
  }

  function attachEvents(container) {
    // Toggle expand/collapse
    container.querySelectorAll('.js-toggle-chapter').forEach(el => {
      el.addEventListener('click', () => {
        const i    = el.closest('.chapter-card').dataset.index;
        const body = document.getElementById('ch-body-' + i);
        body.classList.toggle('open');
      });
    });

    // Edit → open in Draft editor
    container.querySelectorAll('.js-edit-chapter').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const i  = Number(btn.dataset.index);
        const ch = State.getChapters()[i];
        document.getElementById('draft-title').value = ch.title;
        document.getElementById('editor').value =
          ch.content || ch.preview.replace(/…$/, '') + '\n\n[Lanjutan bab…]';
        App.updateWordCount();
        App.switchPage('draft');
        App.showToast(`Membuka "${ch.title}" di editor…`);
      });
    });

    // Toggle Final ↔ Draft
    container.querySelectorAll('.js-toggle-status').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const i = Number(btn.dataset.index);
        State.toggleStatus(i);
        render();
        Book.render();
        App.showToast('Status bab diperbarui.');
      });
    });

    // Delete
    container.querySelectorAll('.js-delete-chapter').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const i = Number(btn.dataset.index);
        if (confirm(`Hapus bab "${State.getChapters()[i].title}"?`)) {
          State.deleteChapter(i);
          render();
          Book.render();
          App.showToast('Bab dihapus.');
        }
      });
    });

    // Add new
    const addBtn = container.querySelector('.js-add-chapter');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        State.addChapter({});
        render();
        Book.render();
        App.showToast('Bab baru ditambahkan!');
      });
    }
  }

  /* ── tiny XSS guard ───────────────────────────────────────── */
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render };

})();

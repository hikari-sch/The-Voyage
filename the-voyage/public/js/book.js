/* ═══════════════════════════════════════════════════════════════
   book.js — Susun Buku page: stats, chapter order, export
═══════════════════════════════════════════════════════════════ */

window.Book = (function () {

  /* ── Render the full book page ────────────────────────────── */
  function render() {
    const finals     = State.getFinalChapters();
    const totalWords = finals.reduce((sum, c) => sum + (c.words || 0), 0);

    // Stats
    document.getElementById('stat-chapters').textContent = finals.length;
    document.getElementById('stat-words').textContent    = (totalWords / 1000).toFixed(1) + 'K';
    document.getElementById('stat-pages').textContent    = '~' + Math.round(totalWords / 250);

    // Chapter list
    const listEl = document.getElementById('book-chapters-list');
    if (!listEl) return;

    if (finals.length === 0) {
      listEl.innerHTML =
        '<div style="color:var(--ink-3);font-size:13px;text-align:center;padding:20px;">' +
        'Belum ada bab final. Promosikan draft ke final terlebih dahulu.</div>';
      return;
    }

    listEl.innerHTML = finals.map((ch, i) => `
      <div class="book-chapter-item" data-index="${i}">
        <span class="drag-handle" aria-hidden="true">⠿</span>
        <span class="bci-num">${i + 1}</span>
        <span class="bci-title">${escHtml(ch.title)}</span>
        <span class="bci-words">${(ch.words || 0).toLocaleString('id')} kata</span>
      </div>
    `).join('');
  }

  /* ── Sync book metadata live as user types ─────────────────── */
  function initMetaInputs() {
    const titleInput  = document.getElementById('book-title-input');
    const authorInput = document.getElementById('book-author-input');
    const genreInput  = document.getElementById('book-genre-input');

    titleInput?.addEventListener('input', () => {
      document.getElementById('book-title-preview').textContent = titleInput.value;
      State.saveSettings({ bookTitle: titleInput.value });
    });

    authorInput?.addEventListener('input', () => {
      document.getElementById('book-author-preview').textContent = 'oleh ' + authorInput.value;
      State.saveSettings({ author: authorInput.value });
    });

    genreInput?.addEventListener('input', () => {
      document.getElementById('book-genre-preview').textContent = genreInput.value;
      State.saveSettings({ bookGenre: genreInput.value });
    });

    // Pre-fill from saved settings
    const s = State.settings;
    if (titleInput  && s.bookTitle) titleInput.value  = s.bookTitle;
    if (authorInput && s.author)    authorInput.value  = s.author;
    if (genreInput  && s.bookGenre) genreInput.value   = s.bookGenre;

    document.getElementById('book-title-preview').textContent  = s.bookTitle  || '';
    document.getElementById('book-author-preview').textContent = 'oleh ' + (s.author || '');
    document.getElementById('book-genre-preview').textContent  = s.bookGenre  || '';
  }

  /* ── Export helpers ───────────────────────────────────────── */
  function buildPlainText() {
    const s      = State.settings;
    const finals = State.getFinalChapters();
    const lines  = [
      s.bookTitle || 'Tanpa Judul',
      s.author    ? 'oleh ' + s.author : '',
      s.bookGenre || '',
      '',
      '─'.repeat(50),
      '',
    ];
    finals.forEach((ch, i) => {
      lines.push(`BAB ${i + 1}: ${ch.title}`);
      lines.push('');
      lines.push(ch.content || ch.preview || '(kosong)');
      lines.push('');
      lines.push('─'.repeat(50));
      lines.push('');
    });
    return lines.join('\n');
  }

  async function exportTxt() {
    const finals = State.getFinalChapters();
    if (!finals.length) { App.showToast('Belum ada bab final untuk diekspor.'); return; }

    // Try server export route
    try {
      const s   = State.settings;
      const res = await fetch('/api/export/txt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title:    s.bookTitle,
          author:   s.author,
          genre:    s.bookGenre,
          chapters: finals,
        }),
      });

      const blob     = await res.blob();
      const url      = URL.createObjectURL(blob);
      const a        = document.createElement('a');
      a.href         = url;
      a.download     = (s.bookTitle || 'novel').replace(/[^a-z0-9]/gi, '_') + '.txt';
      a.click();
      URL.revokeObjectURL(url);
      App.showToast('File TXT berhasil diunduh!');

    } catch {
      // Fallback: client-side download
      const text     = buildPlainText();
      const blob     = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url      = URL.createObjectURL(blob);
      const a        = document.createElement('a');
      a.href         = url;
      a.download     = 'novel.txt';
      a.click();
      URL.revokeObjectURL(url);
      App.showToast('File TXT berhasil diunduh!');
    }
  }

  function copyToClipboard() {
    const text = buildPlainText();
    navigator.clipboard.writeText(text)
      .then(() => App.showToast('Novel disalin ke clipboard ✓'))
      .catch(() => App.showToast('Gagal menyalin. Coba lagi.'));
  }

  /* ── Init export buttons ──────────────────────────────────── */
  function initExportButtons() {
    document.getElementById('export-txt')?.addEventListener('click', exportTxt);
    document.getElementById('export-clipboard')?.addEventListener('click', copyToClipboard);
    document.getElementById('export-pdf')?.addEventListener('click', () =>
      App.showToast('Fitur PDF akan segera hadir!')
    );
  }

  /* ── tiny XSS guard ───────────────────────────────────────── */
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render, initMetaInputs, initExportButtons };

})();

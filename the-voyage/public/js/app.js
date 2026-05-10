/* ═══════════════════════════════════════════════════════════════
   app.js — Main controller
   Wires together all modules; runs after DOM is ready
═══════════════════════════════════════════════════════════════ */

window.App = (function () {

  /* ─── DOM refs ──────────────────────────────────────────── */
  const $ = id => document.getElementById(id);

  /* ─── Toast ─────────────────────────────────────────────── */
  let toastTimer;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ─── Page switching ─────────────────────────────────────── */
  let currentPage = 'draft';

  function switchPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));

    const pageEl = $('page-' + name);
    const tabEl  = document.querySelector(`.nav-tab[data-page="${name}"]`);
    if (pageEl) pageEl.classList.add('active');
    if (tabEl)  tabEl.classList.add('active');

    currentPage = name;

    const fab = $('fab');
    fab.classList.toggle('hidden', name !== 'chapters');
    if (name === 'chapters') fab.textContent = '+';
  }

  function initNavTabs() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => switchPage(tab.dataset.page));
      tab.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') switchPage(tab.dataset.page);
      });
    });

    $('fab')?.addEventListener('click', () => {
      if (currentPage === 'chapters') {
        State.addChapter({});
        Chapters.render();
        Book.render();
        showToast('Bab baru ditambahkan!');
      }
    });
  }

  /* ─── Word count ─────────────────────────────────────────── */
  function updateWordCount() {
    const text  = $('editor')?.value || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    $('word-count').textContent = words.toLocaleString('id') + ' kata';
    $('char-count').textContent = chars.toLocaleString('id') + ' karakter';
  }

  /* ─── Draft toolbar ──────────────────────────────────────── */
  function initDraftToolbar() {
    // Format buttons (bold / italic / underline)
    document.querySelectorAll('.tool-btn[data-cmd]').forEach(btn => {
      btn.addEventListener('click', () => document.execCommand(btn.dataset.cmd, false, null));
    });

    // Indent
    $('btn-indent')?.addEventListener('click', () => {
      const ta = $('editor');
      const s  = ta.selectionStart, e = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(e);
      ta.selectionStart = ta.selectionEnd = s + 4;
      updateWordCount();
    });

    // Smart quote
    $('btn-quote')?.addEventListener('click', () => {
      const ta  = $('editor');
      const s   = ta.selectionStart, e = ta.selectionEnd;
      const sel = ta.value.slice(s, e);
      const repl = '\u201c' + (sel || '…') + '\u201d';
      ta.value = ta.value.slice(0, s) + repl + ta.value.slice(e);
      ta.selectionStart = ta.selectionEnd = s + repl.length;
    });

    // Save
    $('btn-save')?.addEventListener('click', () => showToast('Draft tersimpan ✓'));

    // Promote to Final
    $('btn-promote')?.addEventListener('click', () => {
      const title = $('draft-title').value.trim() || 'Bab Baru';
      const text  = $('editor').value;
      if (!text.trim()) { showToast('Editor kosong, tidak ada yang dipromosikan.'); return; }
      State.promoteFromEditor(title, text);
      Chapters.render();
      Book.render();
      showToast('Dipromosikan ke Bab Final!');
    });

    // Draft selector
    $('draft-select')?.addEventListener('change', function () {
      if (this.value === 'new') {
        $('draft-title').value = 'Draft Baru';
        $('editor').value = '';
        updateWordCount();
        showToast('Draft baru siap!');
        // Reset to first option so re-selecting "new" fires change again
        this.value = this.options[0]?.value || 'new';
      }
    });

    $('editor')?.addEventListener('input', updateWordCount);
  }

  /* ─── AI panel ───────────────────────────────────────────── */
  function checkApiKey() {
    const warn = $('api-warning-inline');
    if (!warn) return;
    warn.style.display = State.settings.apiKey ? 'none' : 'block';
  }

  function initAIPanel() {
    const resultEl   = $('ai-result');
    const acceptRow  = $('ai-accept-row');

    function setLoading(on) {
      if (on) {
        resultEl.className = 'ai-result loading';
        resultEl.innerHTML = '<span class="spinner"></span> AI Editor sedang membaca naskahmu…';
        acceptRow.style.display = 'none';
        document.querySelectorAll('.ai-action-btn').forEach(b => { b.disabled = true; });
      } else {
        document.querySelectorAll('.ai-action-btn').forEach(b => { b.disabled = false; });
      }
    }

    // Action buttons
    document.querySelectorAll('.ai-action-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!State.settings.apiKey) { openSettings(); return; }

        const ta       = $('editor');
        const s        = ta.selectionStart, e = ta.selectionEnd;
        const selected = ta.value.slice(s, e).trim();
        const text     = selected || ta.value.trim();

        if (!text) { showToast('Tulis sesuatu dulu!'); return; }

        const action = btn.dataset.action;
        setLoading(true);

        try {
          const result = await AI.run(action, text);
          resultEl.className = 'ai-result';
          resultEl.innerHTML = result.replace(/\n/g, '<br>');
          if (action !== 'diksi') acceptRow.style.display = 'flex';
        } catch (err) {
          resultEl.className = 'ai-result error';
          resultEl.textContent = '⚠ ' + (
            err.message.includes('API_KEY') || err.message.includes('API Key')
              ? 'API Key tidak valid. Cek pengaturan.'
              : err.message
          );
        } finally {
          setLoading(false);
        }
      });
    });

    // Accept suggestion
    $('btn-accept-ai')?.addEventListener('click', () => {
      const suggestion = AI.getLastSuggestion();
      if (!suggestion) return;
      const ta = $('editor');
      const s  = ta.selectionStart, e = ta.selectionEnd;
      if (s !== e) {
        ta.value = ta.value.slice(0, s) + suggestion + ta.value.slice(e);
        ta.selectionStart = ta.selectionEnd = s + suggestion.length;
      } else {
        ta.value = suggestion;
      }
      updateWordCount();
      acceptRow.style.display = 'none';
      resultEl.innerHTML = 'Saran diterapkan! ✓';
      showToast('Saran AI diterapkan ke editor');
      AI.clearSuggestion();
    });

    // Discard suggestion
    $('btn-discard-ai')?.addEventListener('click', () => {
      acceptRow.style.display = 'none';
      resultEl.textContent = 'Saran diabaikan. Pilih teks lain dan coba lagi.';
      AI.clearSuggestion();
    });

    // Inline warning link
    $('warn-open-settings')?.addEventListener('click', openSettings);
  }

  /* ─── Settings modal ─────────────────────────────────────── */
  function openSettings() {
    $('api-key-input').value = State.settings.apiKey || '';
    $('author-setting').value = State.settings.author || '';
    $('style-setting').value = State.settings.style || 'sastra';
    $('settings-modal').classList.add('open');
  }

  function closeSettings() {
    $('settings-modal').classList.remove('open');
  }

  function initSettingsModal() {
    $('btn-settings')?.addEventListener('click', openSettings);

    $('btn-save-settings')?.addEventListener('click', () => {
      const apiKey = $('api-key-input').value.trim();
      const author = $('author-setting').value.trim();
      const style  = $('style-setting').value;

      State.saveSettings({ apiKey, author, style });

      // Sync author to book page
      const authorInput = $('book-author-input');
      if (authorInput) {
        authorInput.value = author;
        $('book-author-preview').textContent = 'oleh ' + author;
      }

      closeSettings();
      checkApiKey();
      showToast('Pengaturan disimpan ✓');
    });

    $('btn-close-settings')?.addEventListener('click', closeSettings);

    // Click outside to close
    $('settings-modal')?.addEventListener('click', e => {
      if (e.target === $('settings-modal')) closeSettings();
    });

    // Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeSettings();
    });
  }

  /* ─── Boot ───────────────────────────────────────────────── */
  function init() {
    initNavTabs();
    initDraftToolbar();
    initAIPanel();
    initSettingsModal();
    Book.initMetaInputs();
    Book.initExportButtons();

    Chapters.render();
    Book.render();
    updateWordCount();
    checkApiKey();

    // Start on Draft page
    switchPage('draft');
  }

  document.addEventListener('DOMContentLoaded', init);

  /* ─── Public API ─────────────────────────────────────────── */
  return { showToast, switchPage, updateWordCount, openSettings };

})();

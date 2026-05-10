/* ═══════════════════════════════════════════════════════════════
   state.js — Central data store & persistence
   Loaded first so all other modules can access window.State
═══════════════════════════════════════════════════════════════ */

window.State = (function () {

  const STORAGE_KEY = 'folio_data';
  const SETTINGS_KEY = 'folio_settings';

  /* ── Default data ─────────────────────────────────────────── */
  const defaultChapters = [
    {
      id: 1,
      title: 'Fajar di Kota Tua',
      words: 4820,
      status: 'final',
      content: '',
      preview: 'Fajar baru saja menyeruak di balik atap-atap tua kota itu. Aruna berjalan menyusuri gang berbatu yang basah oleh embun semalam…',
    },
    {
      id: 2,
      title: 'Pertemuan Tak Terduga',
      words: 5102,
      status: 'final',
      content: '',
      preview: 'Pasar Kliwon selalu riuh di pagi hari. Aruna hampir tidak menyadari kehadiran perempuan itu—duduk di sudut warung, menatapnya…',
    },
    {
      id: 3,
      title: 'Surat dari Masa Lalu',
      words: 4388,
      status: 'final',
      content: '',
      preview: 'Amplop cokelat itu akhirnya ia robek juga. Tangannya gemetar saat membuka lembarannya—tulisan tangan ayahnya, yang sudah pergi tujuh tahun lalu…',
    },
    {
      id: 4,
      title: 'Jalan yang Bercabang',
      words: 5640,
      status: 'draft',
      content: '',
      preview: 'Kereta malam itu hampir penuh. Aruna duduk di dekat jendela, menatap lampu-lampu kota yang berlari mundur dalam gelap…',
    },
    {
      id: 5,
      title: 'Di Antara Dua Pilihan',
      words: 4850,
      status: 'final',
      content: '',
      preview: 'Pagi itu Danang datang lebih awal dari biasanya. Ia membawa dua cangkir kopi dan selembar kertas yang terlipat rapi…',
    },
  ];

  const defaultSettings = {
    apiKey: '',
    author: 'Aruna W.',
    style: 'sastra',
    bookTitle: 'Bayangan di Ujung Fajar',
    bookGenre: 'Novel · Fiksi Sastra',
  };

  /* ── Load / Save ──────────────────────────────────────────── */
  function loadChapters() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultChapters.map(c => ({ ...c }));
    } catch {
      return defaultChapters.map(c => ({ ...c }));
    }
  }

  function saveChapters() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chapters));
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? { ...defaultSettings, ...JSON.parse(raw) } : { ...defaultSettings };
    } catch {
      return { ...defaultSettings };
    }
  }

  function saveSettings(patch) {
    Object.assign(settings, patch);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  /* ── Live state ───────────────────────────────────────────── */
  const chapters = loadChapters();
  const settings = loadSettings();

  /* ── Chapter CRUD ─────────────────────────────────────────── */
  function getChapters()   { return chapters; }
  function getFinalChapters() { return chapters.filter(c => c.status === 'final'); }

  function addChapter(ch) {
    const id = chapters.length ? Math.max(...chapters.map(c => c.id)) + 1 : 1;
    chapters.push({ id, title: 'Bab Baru', words: 0, status: 'draft', content: '', preview: 'Belum ada konten…', ...ch });
    saveChapters();
  }

  function updateChapter(index, patch) {
    Object.assign(chapters[index], patch);
    saveChapters();
  }

  function deleteChapter(index) {
    chapters.splice(index, 1);
    chapters.forEach((c, i) => { c.id = i + 1; });
    saveChapters();
  }

  function toggleStatus(index) {
    chapters[index].status = chapters[index].status === 'final' ? 'draft' : 'final';
    saveChapters();
  }

  function promoteFromEditor(title, text) {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const preview = text.slice(0, 150) + (text.length > 150 ? '…' : '');
    addChapter({ title, words, status: 'final', content: text, preview });
  }

  /* ── Public API ───────────────────────────────────────────── */
  return {
    chapters,
    settings,
    getChapters,
    getFinalChapters,
    addChapter,
    updateChapter,
    deleteChapter,
    toggleStatus,
    promoteFromEditor,
    saveSettings,
  };

})();

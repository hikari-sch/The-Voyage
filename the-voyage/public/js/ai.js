/* ═══════════════════════════════════════════════════════════════
   ai.js — Gemini AI Editor integration
   Calls /api/gemini (server proxy) or Gemini directly if no server
═══════════════════════════════════════════════════════════════ */

window.AI = (function () {

  /* ── Prompt templates ─────────────────────────────────────── */
  const prompts = {
    koreksi: (txt, style) =>
      `Kamu adalah editor novel profesional berbahasa Indonesia. Koreksi ejaan, tanda baca, dan tata bahasa teks berikut. Pertahankan suara penulis. Berikan hasil koreksi saja tanpa penjelasan panjang:\n\n"${txt}"`,

    gaya: (txt, style) =>
      `Kamu adalah editor novel profesional berbahasa Indonesia dengan gaya ${style}. Perbaiki gaya penulisan teks ini agar lebih memikat, mengalir, dan sastrawi. Jaga karakter dan alur cerita:\n\n"${txt}"`,

    diksi: (txt, style) =>
      `Kamu adalah editor sastra Indonesia. Berikan 5-8 saran diksi atau pilihan kata alternatif yang lebih kuat, lebih puitis, atau lebih efektif untuk teks berikut. Format: kata asli → alternatif (alasan singkat):\n\n"${txt}"`,

    lanjut: (txt, style) =>
      `Kamu adalah penulis novel Indonesia berbakat dengan gaya ${style}. Lanjutkan paragraf berikut dengan 2-3 paragraf yang menarik, menjaga alur dan karakter:\n\n"${txt}"`,

    ringkas: (txt, style) =>
      `Kamu adalah editor novel profesional. Ringkas teks berikut menjadi lebih padat tanpa menghilangkan esensi cerita dan emosi:\n\n"${txt}"`,

    dramatisir: (txt, style) =>
      `Kamu adalah editor novel yang ahli dalam membangun ketegangan. Tulis ulang teks berikut agar lebih dramatis, intens, dan berkesan, dengan diksi yang kuat:\n\n"${txt}"`,
  };

  /* ── Internal state ───────────────────────────────────────── */
  let lastSuggestion = '';

  /* ── Core request ─────────────────────────────────────────── */
  async function request(prompt) {
    const apiKey = State.settings.apiKey;

    // Try server-side proxy first (works even without client key if .env is set)
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'X-Gemini-Key': apiKey } : {}),
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data.text;

    } catch (serverErr) {
      // Fallback: call Gemini directly from browser if we have a key
      if (!apiKey) throw new Error('API Key belum diatur.');

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    }
  }

  /* ── Run an AI action ─────────────────────────────────────── */
  async function run(action, text) {
    if (!text || !text.trim()) throw new Error('Tidak ada teks untuk dianalisis.');

    const style  = State.settings.style || 'sastra';
    const prompt = prompts[action](text.slice(0, 3000), style);
    const result = await request(prompt);

    lastSuggestion = result;
    return result;
  }

  function getLastSuggestion() { return lastSuggestion; }
  function clearSuggestion()   { lastSuggestion = ''; }

  return { run, getLastSuggestion, clearSuggestion };

})();

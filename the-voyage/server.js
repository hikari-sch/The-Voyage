'use strict';

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ─── Gemini proxy route ───────────────────────────────────────────
   Forwards AI requests from the browser so the API key can be kept
   server-side via .env (GEMINI_API_KEY). If the env key is absent,
   the client can send its own key in the X-Gemini-Key header.
──────────────────────────────────────────────────────────────────── */
app.post('/api/gemini', async (req, res) => {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    req.headers['x-gemini-key'] ||
    '';

  if (!apiKey) {
    return res.status(400).json({ error: 'No Gemini API key configured.' });
  }

  const { prompt, model = 'gemini-2.0-flash' } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'prompt is required.' });
  }

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );

    const data = await geminiRes.json();

    if (data.error) {
      return res.status(400).json({ error: data.error.message });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    res.json({ text });
  } catch (err) {
    console.error('[Gemini proxy error]', err.message);
    res.status(500).json({ error: 'Gemini request failed: ' + err.message });
  }
});

/* ─── Export route ─────────────────────────────────────────────────
   Receives an array of final chapters and returns a plain-text file.
──────────────────────────────────────────────────────────────────── */
app.post('/api/export/txt', (req, res) => {
  const { title, author, genre, chapters } = req.body;

  if (!chapters || !Array.isArray(chapters)) {
    return res.status(400).json({ error: 'chapters array required.' });
  }

  const lines = [
    title  || 'Tanpa Judul',
    author ? `oleh ${author}` : '',
    genre  || '',
    '',
    '─'.repeat(50),
    '',
  ];

  chapters.forEach((ch, i) => {
    lines.push(`BAB ${i + 1}: ${ch.title || 'Tanpa Judul'}`);
    lines.push('');
    lines.push(ch.content || ch.preview || '(kosong)');
    lines.push('');
    lines.push('─'.repeat(50));
    lines.push('');
  });

  const filename = (title || 'novel').replace(/[^a-z0-9]/gi, '_') + '.txt';
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(lines.join('\n'));
});

/* ─── SPA fallback ─────────────────────────────────────────────── */
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n  ✦ Folio Novel Studio`);
  console.log(`  → http://localhost:${PORT}`);
  console.log(`  → Mode: ${process.env.GEMINI_API_KEY ? 'Server-side API key' : 'Client-side API key'}\n`);
});

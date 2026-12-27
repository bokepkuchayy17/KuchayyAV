// scripts/generate-share.mjs
// Generate share/vid-X.html + sitemap.xml otomatis.
// Sumber data: app.js (video lokal) + Firestore (video dari Panel Admin).

import fs from 'node:fs/promises';
import path from 'node:path';

const SITE       = 'https://kuchayyav.web.id';
const PROJECT_ID = 'kuchayyav';
const API_KEY    = 'AIzaSyAwiYbBWDDHEOwVSwVMVsDxm65VlxUghs0';
const FS_BASE    = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// ============================================================
// Parser: ambil array `videos` dari app.js
// ============================================================
async function loadLocalVideos() {
  const src = await fs.readFile('app.js', 'utf8');
  const m = src.match(/(?:let|const|var)\s+videos\s*=\s*\[/);
  if (!m) throw new Error('Array `videos` tidak ditemukan di app.js');
  const start = m.index + m[0].length - 1;

  let depth = 0, inStr = null, esc = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === inStr) inStr = null;
    } else {
      if (ch === '"' || ch === "'" || ch === '`') inStr = ch;
      else if (ch === '[') depth++;
      else if (ch === ']') {
        depth--;
        if (depth === 0) {
          const arrStr = src.slice(start, i + 1);
          return Function('"use strict";return (' + arrStr + ')')();
        }
      }
    }
  }
  throw new Error('Array `videos` tidak ditutup dengan benar');
}

// ============================================================
// Firestore REST API
// ============================================================
function parseFsValue(v) {
  if (!v) return null;
  if ('stringValue' in v)     return v.stringValue;
  if ('integerValue' in v)    return parseInt(v.integerValue, 10);
  if ('doubleValue' in v)     return parseFloat(v.doubleValue);
  if ('booleanValue' in v)    return v.booleanValue;
  if ('nullValue' in v)       return null;
  if ('timestampValue' in v)  return v.timestampValue;
  if ('arrayValue' in v)      return (v.arrayValue.values || []).map(parseFsValue);
  if ('mapValue' in v) {
    const out = {};
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) {
      out[k] = parseFsValue(val);
    }
    return out;
  }
  return null;
}

async function loadFirestoreVideos() {
  const list = [];
  let pageToken = '';
  while (true) {
    const url = `${FS_BASE}/videos?key=${API_KEY}&pageSize=300`
      + (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '');
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`⚠️  Firestore HTTP ${res.status}`);
      return list;
    }
    const data = await res.json();
    (data.documents || []).forEach(doc => {
      const id = doc.name.split('/').pop();
      const f  = doc.fields || {};
      list.push({
        id,
        title:       parseFsValue(f.title)       || 'Tanpa Judul',
        thumbnail:   parseFsValue(f.thumbnail)   || '',
        duration:    parseFsValue(f.duration)    || '0:00',
        views:       parseFsValue(f.views)       || 0,
        likes:       parseFsValue(f.likes)       || 0,
        category:    parseFsValue(f.category)    || 'Lokal',
        description: parseFsValue(f.description) || '',
        embedUrl:    parseFsValue(f.embedUrl)    || '',
        createdAt:   parseFsValue(f.createdAt)   || ''
      });
    });
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return list;
}

// ============================================================
// Helper
// ============================================================
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function absUrl(u) {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return SITE + (u.startsWith('/') ? u : '/' + u);
}

function buildShareHtml(v) {
  const id        = String(v.id);
  const title     = v.title || 'Video';
  const thumb     = absUrl(v.thumbnail);
  const shareUrl  = `${SITE}/share/${encodeURIComponent(id)}.html`;
  const watchPath = `/?page=watch&id=${encodeURIComponent(id)}`;
  const canonical = `${SITE}${watchPath}`;
  const desc = (v.description || 'Tonton video ini di KuchayyAV. Gratis, kualitas HD!')
    .replace(/\s+/g, ' ').trim().slice(0, 180);

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} — KuchayyAV</title>
  <meta name="description" content="${esc(desc)}">
  <meta property="og:type" content="video.other">
  <meta property="og:site_name" content="KuchayyAV">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${esc(thumb)}">
  <meta property="og:url" content="${esc(shareUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${esc(thumb)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta http-equiv="refresh" content="0; url=${esc(watchPath)}">
  <style>
    body{background:#000;color:#fff;font-family:system-ui,sans-serif;
         display:grid;place-items:center;min-height:100vh;margin:0;
         text-align:center;padding:20px}
    a{color:#fff;text-decoration:underline}
  </style>
</head>
<body>
  <p>Mengalihkan ke <a href="${esc(watchPath)}">${esc(title)}</a> ...</p>
</body>
</html>
`;
}

function buildSitemap(allVideos) {
  const today = new Date().toISOString().split('T')[0];
  const entries = [
    { loc: `${SITE}/`, priority: '1.0', freq: 'hourly' },
    ...allVideos.map(v => ({
      loc:      `${SITE}/?page=watch&id=${encodeURIComponent(v.id)}`,
      priority: '0.8',
      freq:     'weekly'
    }))
  ];
  const body = entries.map(e => `  <url>
    <loc>${esc(e.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${e.freq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

// ============================================================
// Main
// ============================================================
async function main() {
  console.log('📖 Membaca app.js…');
  const local = await loadLocalVideos();
  console.log(`   → ${local.length} video lokal`);

  console.log('📥 Mengambil data dari Firestore…');
  const remote = await loadFirestoreVideos();
  console.log(`   → ${remote.length} video Firestore`);

  // Gabung: video lokal menang kalau ID sama
  const map = new Map();
  remote.forEach(v => map.set(v.id, v));
  local.forEach(v => map.set(v.id, v));
  const all = Array.from(map.values());
  console.log(`📦 Total unik: ${all.length}`);

  // Pastikan folder share/ ada
  await fs.mkdir('share', { recursive: true });

  // Hapus file share lama yang sudah tidak dipakai
  try {
    const existing = await fs.readdir('share');
    const validNames = new Set(all.map(v => `${v.id}.html`));
    for (const f of existing) {
      if (f.endsWith('.html') && !validNames.has(f)) {
        await fs.unlink(path.join('share', f));
        console.log(`🗑  Hapus share/${f} (video tidak ada lagi)`);
      }
    }
  } catch (e) { /* folder kosong */ }

  // Tulis file share
  for (const v of all) {
    const file = path.join('share', `${v.id}.html`);
    await fs.writeFile(file, buildShareHtml(v), 'utf8');
  }
  console.log(`✅ Menulis ${all.length} file di share/`);

  // Tulis sitemap.xml
  await fs.writeFile('sitemap.xml', buildSitemap(all), 'utf8');
  console.log('✅ sitemap.xml ditulis');

  console.log('\nSelesai.');
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});

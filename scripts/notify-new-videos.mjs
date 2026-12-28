// scripts/notify-new-videos.mjs
// Cek Firestore video baru → kirim notifikasi ke channel Telegram.

import fs from 'node:fs/promises';
import path from 'node:path';

const SITE       = 'https://kuchayyav.web.id';
const PROJECT_ID = 'kuchayyav';
const API_KEY    = 'AIzaSyAwiYbBWDDHEOwVSwVMVsDxm65VlxUghs0';
const FS_BASE    = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

const STATE_DIR  = '.state';
const STATE_FILE = path.join(STATE_DIR, 'known-videos.json');
const MAX_NOTIFY = 5; // Batas notifikasi per run agar tidak spam

const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TG_CHAT  = process.env.TELEGRAM_CHAT_ID;

// ============================================================
// Firestore REST
// ============================================================
function parseFsValue(v) {
  if (!v) return null;
  if ('stringValue' in v)    return v.stringValue;
  if ('integerValue' in v)   return parseInt(v.integerValue, 10);
  if ('doubleValue' in v)    return parseFloat(v.doubleValue);
  if ('booleanValue' in v)   return v.booleanValue;
  if ('nullValue' in v)      return null;
  if ('timestampValue' in v) return v.timestampValue;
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
        duration:    parseFsValue(f.duration)    || '',
        category:    parseFsValue(f.category)    || 'Lokal',
        description: parseFsValue(f.description) || '',
        createdAt:   parseFsValue(f.createdAt)   || ''
      });
    });
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return list;
}

// ============================================================
// State
// ============================================================
async function loadState() {
  try {
    return JSON.parse(await fs.readFile(STATE_FILE, 'utf8'));
  } catch {
    return { known: [], lastRun: null };
  }
}
async function saveState(state) {
  await fs.mkdir(STATE_DIR, { recursive: true });
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2) + '\n');
}

// ============================================================
// Telegram
// ============================================================
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[c]));
}

async function sendTelegram(text) {
  const url = `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TG_CHAT,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false
    })
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Telegram HTTP ${res.status}: ${txt.slice(0, 200)}`);
  }
}

async function getBestShareUrl(videoId) {
  const shareUrl = `${SITE}/share/${encodeURIComponent(videoId)}.html`;
  try {
    const res = await fetch(shareUrl, { method: 'HEAD' });
    if (res.ok) return shareUrl;
  } catch {}
  return `${SITE}/?page=watch&id=${encodeURIComponent(videoId)}`;
}

// ============================================================
// Main
// ============================================================
async function main() {
  if (!TG_TOKEN || !TG_CHAT) {
    console.log('⚠️ TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID belum diset di GitHub Secrets.');
    console.log('   Panduan setup ada di pesan chat. Lewati notifikasi.');
    return;
  }

  console.log('📥 Mengambil video dari Firestore...');
  const videos = await loadFirestoreVideos();
  console.log(`   → ${videos.length} video`);

  if (videos.length === 0) {
    console.log('Tidak ada video. Selesai.');
    return;
  }

  const state = await loadState();
  const knownSet = new Set(state.known || []);

  // First run: seed state + kirim pesan test konfirmasi
  if (!state.known || state.known.length === 0) {
    console.log(`🆕 Run pertama: seed ${videos.length} video (tanpa kirim notifikasi per video).`);
    try {
      await sendTelegram(
        `✅ <b>Bot KuchayyAV terhubung!</b>\n\n` +
        `Notifikasi video baru akan dikirim ke sini.\n` +
        `Total video saat ini: <b>${videos.length}</b>\n` +
        `Situs: ${SITE}`
      );
      console.log('✅ Pesan test konfirmasi terkirim ke Telegram.');
    } catch (e) {
      console.error('❌ Gagal kirim pesan test:', e.message);
    }
    state.known = videos.map(v => v.id);
    state.lastRun = new Date().toISOString();
    await saveState(state);
    return;
  }

  const newVideos = videos.filter(v => !knownSet.has(v.id));
  console.log(`🆕 Video baru terdeteksi: ${newVideos.length}`);

  if (newVideos.length === 0) {
    state.lastRun = new Date().toISOString();
    await saveState(state);
    console.log('Tidak ada video baru.');
    return;
  }

  // Urutkan: video terbaru (createdAt) dulu
  newVideos.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const toNotify = newVideos.slice(0, MAX_NOTIFY);
  const notifiedIds = new Set();

  for (const v of toNotify) {
    const shareUrl = await getBestShareUrl(v.id);
    const title    = escapeHtml(v.title);
    const category = escapeHtml(v.category);
    const duration = escapeHtml(v.duration);
    const desc     = escapeHtml((v.description || '').replace(/\s+/g, ' ').trim().slice(0, 140));

    const message =
      `🆕 <b>${title}</b>\n\n` +
      `📂 ${category}${duration ? ` • ⏱ ${duration}` : ''}` +
      (desc ? `\n\n${desc}` : '') +
      `\n\n▶️ <a href="${shareUrl}">Tonton sekarang</a>`;

    try {
      await sendTelegram(message);
      console.log(`✅ Notifikasi terkirim: ${v.id} — ${v.title}`);
      notifiedIds.add(v.id);
      await new Promise(r => setTimeout(r, 1500)); // jeda antar pesan
    } catch (e) {
      console.error(`❌ Gagal kirim ${v.id}:`, e.message);
    }
  }

  // Update state: hanya video yang masih ada di Firestore
  const currentIds = new Set(videos.map(v => v.id));
  const finalKnown = new Set();
  knownSet.forEach(id => { if (currentIds.has(id)) finalKnown.add(id); });
  notifiedIds.forEach(id => finalKnown.add(id));

  state.known = Array.from(finalKnown);
  state.lastRun = new Date().toISOString();
  await saveState(state);

  console.log(`\n📊 Ringkasan: ${notifiedIds.size} notifikasi dikirim, ${newVideos.length - notifiedIds.size} tertunda untuk run berikutnya.`);
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});

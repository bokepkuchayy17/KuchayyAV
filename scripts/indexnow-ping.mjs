// scripts/indexnow-ping.mjs
// Mengirim URL dari sitemap.xml ke IndexNow (Bing, Yandex, dll)
// Referensi: https://www.indexnow.org/documentation

import fs from 'node:fs/promises';
import crypto from 'node:crypto';

const SITE = 'https://kuchayyav.web.id';
const HOST = 'kuchayyav.web.id';
const KEY_FILE = 'indexnow-key.txt';

function logNewFile(path) {
  console.log(`NEW_FILE: ${path}`);
}

async function readKey() {
  try {
    const k = (await fs.readFile(KEY_FILE, 'utf8')).trim();
    if (/^[a-f0-9]{32}$/i.test(k)) return k;
  } catch {}
  return null;
}

async function ensureKey() {
  let key = await readKey();

  if (!key) {
    key = crypto.randomBytes(16).toString('hex');
    await fs.writeFile(KEY_FILE, key + '\n');
    logNewFile(KEY_FILE);
    console.log('🔑 Key IndexNow baru dibuat:', key);
  } else {
    console.log('🔑 Key IndexNow ditemukan:', key);
  }

  // File verifikasi harus tersedia di root domain: https://kuchayyav.web.id/<key>.txt
  const keyFilePath = `${key}.txt`;
  try {
    await fs.access(keyFilePath);
  } catch {
    await fs.writeFile(keyFilePath, key + '\n');
    logNewFile(keyFilePath);
    console.log('📄 File verifikasi dibuat:', keyFilePath);
  }

  return key;
}

async function collectUrls() {
  const urls = new Set([`${SITE}/`]);

  try {
    const xml = await fs.readFile('sitemap.xml', 'utf8');
    const re = /<loc>\s*([^<]+?)\s*<\/loc>/gi;
    let m;
    while ((m = re.exec(xml))) {
      urls.add(m[1].trim());
    }
    console.log(`📑 URL dari sitemap.xml: ${urls.size}`);
  } catch (e) {
    console.warn('⚠️ sitemap.xml tidak ditemukan / tidak bisa dibaca:', e.message);
  }

  // Fallback: tambahkan file share jika sitemap kosong
  try {
    const files = await fs.readdir('share');
    files.filter(f => f.endsWith('.html')).forEach(f => urls.add(`${SITE}/share/${f}`));
  } catch {}

  return Array.from(urls);
}

async function main() {
  const key = await ensureKey();
  const urls = await collectUrls();

  if (urls.length === 0) {
    console.log('Tidak ada URL untuk di-ping.');
    return;
  }

  console.log(`🚀 Mengirim ${urls.length} URL ke IndexNow...`);

  // IndexNow menerima hingga 10.000 URL per request
  const CHUNK = 10000;
  const keyLocation = `${SITE}/${key}.txt`;
  let success = 0;
  let fail = 0;

  for (let i = 0; i < urls.length; i += CHUNK) {
    const batch = urls.slice(i, i + CHUNK);

    const payload = {
      host: HOST,
      key,
      keyLocation,
      urlList: batch
    };

    try {
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const batchNo = Math.floor(i / CHUNK) + 1;
      if (res.status === 200 || res.status === 202) {
        console.log(`✅ Batch ${batchNo} diterima (HTTP ${res.status})`);
        success += batch.length;
      } else {
        const txt = await res.text().catch(() => '');
        console.warn(`⚠️ Batch ${batchNo} ditolak: HTTP ${res.status} ${txt.slice(0, 200)}`);
        fail += batch.length;
      }
    } catch (err) {
      console.error(`❌ Batch ${Math.floor(i / CHUNK) + 1} error:`, err.message);
      fail += batch.length;
    }
  }

  console.log(`📊 Ringkasan: ${success} URL berhasil dikirim, ${fail} gagal.`);
  console.log('');
  console.log('Catatan:');
  console.log('- IndexNow akan meneruskan notifikasi ke Bing, Yandex, Seznam, Naver, dll.');
  console.log('- Google TIDAK lagi mendukung ping sitemap via URL (deprecated 2023).');
  console.log('  Untuk Google: submit sitemap.xml manual di Google Search Console.');
  console.log('- Kalau file key baru dibuat pada run ini, ping pertama mungkin ditolak');
  console.log('  sampai file key tersedia di https://kuchayyav.web.id/<key>.txt');
  console.log('  (run berikutnya akan otomatis berhasil).');
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});

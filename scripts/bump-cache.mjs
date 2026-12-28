// scripts/bump-cache.mjs
// Otomatis menaikkan angka versi di CACHE_NAME pada sw.js
// Contoh: 'kuchayy-v24' → 'kuchayy-v25'

import fs from 'node:fs/promises';

const FILE = 'sw.js';
const RE = /(const\s+CACHE_NAME\s*=\s*['"]kuchayy-v)(\d+)(['"])/;

async function main() {
  let src;
  try {
    src = await fs.readFile(FILE, 'utf8');
  } catch (e) {
    console.error(`❌ File ${FILE} tidak ditemukan:`, e.message);
    process.exit(1);
  }

  const m = src.match(RE);
  if (!m) {
    console.error(`❌ CACHE_NAME dengan format 'kuchayy-vNN' tidak ditemukan di ${FILE}.`);
    console.error('   Contoh yang diharapkan: const CACHE_NAME = \'kuchayy-v25\';');
    process.exit(1);
  }

  const current = parseInt(m[2], 10);
  const next = current + 1;
  src = src.replace(RE, `$1${next}$3`);
  await fs.writeFile(FILE, src, 'utf8');

  console.log(`✅ CACHE_NAME: kuchayy-v${current} → kuchayy-v${next}`);
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});

// ==========================================
// KONFIGURASI
// ==========================================
const TUTORIAL_URL = "https://drive.google.com/file/d/1wbaGrrXkEmtDtoANpm7z1xOhFLi38xC7/view?usp=drivesdk";

// ==========================================
// DATA VIDEO LOKAL
// ==========================================
let videos = [
  {
    id: "vid-2", title: "Cantik banget pacar orang",
    thumbnail: "/thumbs/vid-2.jpg", 
    duration: "1:23", views: 9754, likes: 764,
    category: "Lokal", description: "abg, skandal, terbaru, viral, bocil, tocil, hyper, keenakan, pacar, mulus, meki pink, cantik, tobrut, ngentod pacar, ngewe pacar, tocil hyper, keenakan bngett, sange parah, cewek colmek, coolmex. KESUSAHAN MENONTON VIDEO? KLIK KOLOM TUTORIAL NONTON DIBAWAH!! ",
    embedUrl: "https://tv1.indoav.app/e/JTdBbBivPr8P"
  },
  {
    id: "vid-1", title: "Fav banget kalau udh diulek begini",
    thumbnail: "/thumbs/vid-1.jpg", 
    duration: "1:34", views: 145, likes: 30,
    category: "Lokal", description: "abg, skandal, terbaru, viral, bocil, tocil, hyper, keenakan, pacar, mulus, meki pink, cantik, tobrut, ngentod pacar, ngewe pacar, tocil hyper, keenakan bngett, sange parah, cewek colmek, coolmex. KESUSAHAN MENONTON VIDEO? KLIK KOLOM TUTORIAL NONTON DIBAWAH!! ",
    embedUrl: "https://tv1.indoav.app/e/CQbfUTPIrXub"
  }
];

// ==========================================
// HALAMAN STATIS
// ==========================================
const staticPages = {
  about: { title: "Tentang KuchayyAV", content: "<p><strong>KuchayyAV</strong> adalah platform streaming video yang menyediakan konten terbaru setiap hari.</p>" },
  terms: { title: "Syarat & Ketentuan", content: "<p>Dengan mengakses KuchayyAV, Anda menyetujui syarat dan ketentuan yang berlaku.</p>" },
  contact: { title: "Hubungi Kami", content: "<p>📧 <strong>admin@kuchayyav.web.id</strong></p>" },
  transparency: { title: "Laporan Transparansi", content: "<p>Kami berkomitmen menyediakan laporan transparansi terkait permintaan penghapusan konten.</p>" },
  legal: { title: "Informasi Legal", content: "<p>Semua konten dipublikasikan berdasarkan izin distribusi yang sah.</p>" },
  partners: { title: "Mitra", content: "<p>Hubungi <strong>admin@kuchayyav.web.id</strong> untuk kerja sama.</p>" },
  report: { title: "Laporkan Konten", content: "<p>Laporkan konten melanggar ke <strong>admin@kuchayyav.web.id</strong>.</p>" },
  dmca: { title: "Hak Cipta / DMCA", content: "<p>Kirim pemberitahuan DMCA ke <strong>admin@kuchayyav.web.id</strong>.</p>" },
  privacy: { title: "Kebijakan Privasi", content: "<p>Data komentar dan riwayat disimpan lokal di browser Anda (localStorage).</p>" }
};

function renderComingSoon(page) {
  appContainer.innerHTML = `<div class="page-shell"><div class="text-panel" style="text-align:center;padding:60px 20px">
    <h1 class="page-title"><i class="fa-solid fa-screwdriver-wrench"></i> ${page.charAt(0).toUpperCase() + page.slice(1)}</h1>
    <p class="muted">Halaman ini sedang dalam pengembangan.</p>
    <p style="margin-top:25px"><a href="?sort=latest" class="primary-btn" style="display:inline-block;text-decoration:none;padding:11px 24px"><i class="fa-solid fa-house"></i> Kembali ke Beranda</a></p>
  </div></div>`;
}

// ==========================================
// STATE
// ==========================================
const ITEMS_PER_PAGE = 12;
const appContainer = document.getElementById('app');
let currentSearch = '';
let currentSort = 'latest';
let currentCategory = '';
let viewMode = localStorage.getItem('viewMode') || 'grid';

// ==========================================
// FUNGSI BANTUAN
// ==========================================
function formatNumber(num) { return new Intl.NumberFormat('id-ID').format(num); }
function parseDurationToSeconds(duration) {
  const parts = String(duration || '0:00').split(':').map(Number);
  return parts.length === 2 ? parts[0] * 60 + parts[1] : (parts[0] || 0) * 60;
}
function getUniqueCategories() { return [...new Set(videos.map(v => v.category).filter(Boolean))]; }
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}
function generateTags(description) {
  if (!description) return 'Tidak ada deskripsi.';
  let tags = description.split(',').map(t => t.trim());
  tags = tags.filter(t => t.length > 0 && t.length < 25);
  let html = '<div class="video-tags">';
  tags.forEach(tag => {
    html += `<a href="?q=${encodeURIComponent(tag)}" class="video-tag">#${escapeHtml(tag)}</a>`;
  });
  html += '</div>';
  return html;
}

// ==========================================
// RIWAYAT TONTONAN
// ==========================================
function saveToHistory(videoId) {
  try {
    let history = JSON.parse(localStorage.getItem('watchHistory') || '[]');
    history = history.filter(id => id !== videoId);
    history.unshift(videoId);
    history = history.slice(0, 10);
    localStorage.setItem('watchHistory', JSON.stringify(history));
  } catch (e) {}
}

function renderHistory() {
  try {
    const historyIds = JSON.parse(localStorage.getItem('watchHistory') || '[]');
    if (historyIds.length === 0) return '';
    let html = `<div class="history-section">
      <h3 class="section-heading" style="margin-top:0"><i class="fa-solid fa-clock-rotate-left"></i> Terakhir Ditonton</h3>
      <div class="history-scroll">`;
    historyIds.forEach(id => {
      const video = videos.find(v => v.id === id);
      if (video) {
        html += `<a href="?page=watch&id=${encodeURIComponent(video.id)}" class="history-item">
          <img src="${escapeHtml(video.thumbnail)}" alt="${escapeHtml(video.title)}">
          <span>${escapeHtml(video.title)}</span>
        </a>`;
      }
    });
    html += `</div></div>`;
    return html;
  } catch (e) { return ''; }
}

// ==========================================
// KOMENTAR (lokal per browser)
// ==========================================
function getComments(videoId) {
  try { return JSON.parse(localStorage.getItem('comments_' + videoId) || '[]'); } catch (e) { return []; }
}

function renderComments(videoId) {
  const list = document.getElementById('commentList');
  const count = document.getElementById('commentCount');
  if (!list || !count) return;
  const comments = getComments(videoId);
  count.textContent = comments.length;
  if (comments.length === 0) {
    list.innerHTML = `<p class="muted" style="text-align:center;font-size:13px;padding:20px 0"><i class="fa-regular fa-comment-dots"></i> Belum ada komentar. Jadilah yang pertama!</p>`;
    return;
  }
  list.innerHTML = comments.map(c => {
    const initial = escapeHtml((c.name || 'A').charAt(0).toUpperCase());
    const dateStr = new Date(c.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    return `
      <div class="comment-item">
        <div class="comment-avatar">${initial}</div>
        <div class="comment-content">
          <div class="comment-header">
            <span class="comment-name">${escapeHtml(c.name)}</span>
            <span class="comment-date">${dateStr}</span>
          </div>
          <p class="comment-text">${escapeHtml(c.text)}</p>
        </div>
      </div>`;
  }).join('');
}

function handleSubmitComment(event, videoId) {
  event.preventDefault();
  const nameInput = document.getElementById('commentName');
  const textInput = document.getElementById('commentText');
  const currentUser = window.KAuth?.getUser();
  const name = nameInput.value.trim() || currentUser?.displayName || 'Anonim';
  const text = textInput.value.trim();
  if (!text) return;
  const comments = getComments(videoId);
  comments.unshift({ name, text, date: new Date().toISOString() });
  localStorage.setItem('comments_' + videoId, JSON.stringify(comments));
  textInput.value = '';
  showToast('Komentar berhasil dikirim!');
  renderComments(videoId);
}

// ==========================================
// AUTOCOMPLETE PENCARIAN
// ==========================================
function initAutocomplete() {
  const searchInput = document.getElementById('searchInput');
  const suggestionsBox = document.getElementById('searchSuggestions');
  if (!searchInput || !suggestionsBox) return;
  searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase().trim();
    suggestionsBox.innerHTML = '';
    if (query.length < 2) { suggestionsBox.classList.remove('active'); return; }
    const matches = videos.filter(v => (v.title || '').toLowerCase().includes(query)).slice(0, 5);
    if (matches.length > 0) {
      matches.forEach(video => {
        const a = document.createElement('a');
        a.href = `?page=watch&id=${encodeURIComponent(video.id)}`;
        a.innerHTML = `<i class="fa-solid fa-magnifying-glass" style="font-size:10px;margin-right:8px"></i> ${escapeHtml(video.title)}`;
        suggestionsBox.appendChild(a);
      });
      suggestionsBox.classList.add('active');
    } else {
      suggestionsBox.classList.remove('active');
    }
  });
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
      suggestionsBox.classList.remove('active');
    }
  });
}

// ==========================================
// FLOATING SOSIAL (TELEGRAM / WHATSAPP)
// ==========================================
function initFloatingSocial() {
  const wrap = document.getElementById('floatingSocial');
  const fab = document.getElementById('socialFab');
  const minBtn = document.getElementById('socialMinimize');
  const handle = document.getElementById('socialEdgeHandle');
  if (!wrap || !fab) return;

  const page = new URLSearchParams(window.location.search).get('page');
  if (page === 'admin' || page === 'login' || page === 'register') {
    wrap.style.display = 'none';
    if (handle) handle.style.display = 'none';
    return;
  }

  const MIN_KEY = 'kuchayy_social_minimized';
  const applyMin = (isMin) => {
    document.body.classList.toggle('social-minimized', isMin);
    try { localStorage.setItem(MIN_KEY, isMin ? '1' : '0'); } catch (e) {}
  };

  try {
    if (localStorage.getItem(MIN_KEY) === '1') {
      document.body.classList.add('social-minimized');
    }
  } catch (e) {}

  fab.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = wrap.classList.toggle('open');
    fab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    fab.innerHTML = isOpen
      ? '<i class="fa-solid fa-xmark"></i>'
      : '<i class="fa-solid fa-bullhorn"></i>';
  });

  if (minBtn) {
    minBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.classList.remove('open');
      fab.setAttribute('aria-expanded', 'false');
      fab.innerHTML = '<i class="fa-solid fa-bullhorn"></i>';
      applyMin(true);
    });
  }

  if (handle) {
    handle.addEventListener('click', (e) => {
      e.stopPropagation();
      applyMin(false);
    });
  }

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target) && wrap.classList.contains('open')) {
      wrap.classList.remove('open');
      fab.setAttribute('aria-expanded', 'false');
      fab.innerHTML = '<i class="fa-solid fa-bullhorn"></i>';
    }
  });
}

// ==========================================
// LIKE & TEMA
// ==========================================
function getLikedVideos() { try { return JSON.parse(localStorage.getItem('likedVideos') || '[]'); } catch (e) { return []; } }
function isLiked(videoId) { return getLikedVideos().includes(videoId); }
function getDisplayLikes(video) { return (video.likes || 0) + (isLiked(video.id) ? 1 : 0); }
function toggleLike(videoId) {
  const liked = getLikedVideos();
  const idx = liked.indexOf(videoId);
  if (idx > -1) liked.splice(idx, 1); else liked.push(videoId);
  localStorage.setItem('likedVideos', JSON.stringify(liked));
  return idx === -1;
}
function handleLikeClick(event, videoId) {
  event.preventDefault(); event.stopPropagation();
  const nowLiked = toggleLike(videoId);
  const video = videos.find(v => v.id === videoId);
  const btn = event.currentTarget;
  btn.classList.toggle('liked', nowLiked);
  btn.innerHTML = `<i class="${nowLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${formatNumber(getDisplayLikes(video))}`;
}
function handleWatchLike(videoId) {
  const nowLiked = toggleLike(videoId);
  const btn = document.getElementById('likeBtn');
  const video = videos.find(v => v.id === videoId);
  if (btn) {
    btn.classList.toggle('liked', nowLiked);
    btn.innerHTML = `<i class="${nowLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${nowLiked ? 'Disukai' : 'Suka'}`;
  }
  const statLine = document.querySelector('.stat-line');
  if (statLine && video) {
    statLine.innerHTML = `<i class="fa-regular fa-eye"></i> ${formatNumber(video.views || 0)} tayangan &bull; <i class="fa-solid fa-heart" style="color:var(--muted)"></i> ${formatNumber(getDisplayLikes(video))} suka`;
  }
}

// ==========================================
// TOAST, SHARE, SCROLL, TEMA, MENU
// ==========================================
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#4ade80"></i> <span>${escapeHtml(msg)}</span>`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

async function handleShare(videoId) {
  const video = videos.find(v => v.id === videoId);
  if (!video) return;

  const origin = window.location.origin;
  let shareUrl = `${origin}/?page=watch&id=${encodeURIComponent(video.id)}`;

  try {
    const res = await fetch(`${origin}/share/${encodeURIComponent(video.id)}.html`, {
      method: 'HEAD',
      cache: 'no-store'
    });
    if (res.ok) {
      shareUrl = `${origin}/share/${encodeURIComponent(video.id)}.html`;
    }
  } catch (e) {}

  if (navigator.share) {
    try {
      await navigator.share({
        title: video.title,
        text: `Tonton "${video.title}" di KuchayyAV`,
        url: shareUrl
      });
      return;
    } catch (e) {}
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('Link berhasil disalin!');
  } catch (e) {
    prompt('Salin link ini:', shareUrl);
  }
}

function handleDownloadClick() {
  showToast('Fitur download belum tersedia.');
}

function initScrollToTop() {
  const btn = document.getElementById('scrollTopBtn');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) btn.classList.add('show');
    else btn.classList.remove('show');
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
  } else {
    themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
  }
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    themeToggle.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });
}

function initMobileMenu() {
  const btn = document.getElementById('mobileMenu');
  const links = document.getElementById('mobileLinks');
  if (!btn || !links) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    btn.innerHTML = isOpen
      ? '<i class="fa-solid fa-xmark"></i>'
      : '<i class="fa-solid fa-bars"></i>';
  });

  document.addEventListener('click', (e) => {
    if (!links.contains(e.target) && !btn.contains(e.target)) {
      if (links.classList.contains('open')) {
        links.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
      }
    }
  });
}

function initCategoryMenu() {
  const menu = document.getElementById('categoryMenu');
  if (!menu) return;
  const cats = getUniqueCategories();
  let html = `<a href="?sort=${currentSort}">Semua Kategori</a>`;
  cats.forEach(cat => {
    html += `<a href="?sort=${currentSort}&cat=${encodeURIComponent(cat)}">${escapeHtml(cat)}</a>`;
  });
  menu.innerHTML = html;
}

// ==========================================
// NAVIGASI VIDEO
// ==========================================
function handleVideoClick(event, videoId) {
  event.preventDefault();
  window.location.href = `?page=watch&id=${encodeURIComponent(videoId)}`;
}

function handlePlayClick(videoId) {
  const player = document.getElementById('videoIframe');
  if (!player) return;
  player.src = player.getAttribute('data-src');
  const overlay = document.getElementById('videoOverlay');
  if (overlay) overlay.style.display = 'none';
  const video = videos.find(v => v.id === videoId);
  if (video) {
    video.views = (video.views || 0) + 1;
    saveToHistory(videoId);
  }
}

function handleRelatedVideoClick(event, videoId) {
  event.preventDefault();
  window.location.href = `?page=watch&id=${encodeURIComponent(videoId)}`;
}

// ==========================================
// RENDER VIDEO
// ==========================================
function getProcessedVideos() {
  let result = [...videos];
  if (currentSearch && currentSearch.trim()) {
    const q = currentSearch.toLowerCase().trim();
    result = result.filter(v =>
      (v.title || '').toLowerCase().includes(q) ||
      (v.description || '').toLowerCase().includes(q)
    );
  }
  if (currentCategory) result = result.filter(v => v.category === currentCategory);

  switch (currentSort) {
    case 'latest':
      result.sort((a, b) => parseInt(String(b.id).replace('vid-', ''), 10) - parseInt(String(a.id).replace('vid-', ''), 10));
      break;
    case 'views':
      result.sort((a, b) => (b.views || 0) - (a.views || 0));
      break;
    case 'likes':
      result.sort((a, b) => getDisplayLikes(b) - getDisplayLikes(a));
      break;
    case 'comments':
      result.sort((a, b) => getComments(b.id).length - getComments(a.id).length);
      break;
    case 'duration':
      result.sort((a, b) => parseDurationToSeconds(b.duration) - parseDurationToSeconds(a.duration));
      break;
    case 'random':
      result.sort(() => Math.random() - 0.5);
      break;
    case 'trending':
    default:
      result.sort((a, b) => (b.views || 0) - (a.views || 0));
      break;
  }
  return result;
}

function renderHome(page = 1) {
  const processedVideos = getProcessedVideos();
  const totalPages = Math.ceil(processedVideos.length / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const currentVideos = processedVideos.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (processedVideos.length === 0) {
    appContainer.innerHTML = `<div class="empty-state"><p>Tidak ada video yang cocok.</p></div>`;
    return;
  }

  let gridHTML = '';
  if (page === 1 && !currentSearch && !currentCategory) {
    gridHTML += renderHistory();
  }

  if (currentSearch || currentCategory) {
    let title = '';
    if (currentSearch) title += `Hasil untuk "<strong>${escapeHtml(currentSearch)}</strong>" `;
    if (currentCategory) title += `di Kategori "<strong>${escapeHtml(currentCategory)}</strong>" `;
    gridHTML += `<div class="section-heading" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <span>${title} — ${processedVideos.length} video</span>
      <a href="?sort=${currentSort}" style="font-size:13px;color:var(--muted);text-decoration:underline">✕ Reset Filter</a>
    </div>`;
  }

  gridHTML += `
    <div class="view-toggle">
      <button class="view-btn ${viewMode === 'grid' ? 'active' : ''}" onclick="changeViewMode('grid')" title="Tampilan Grid"><i class="fa-solid fa-table-cells"></i></button>
      <button class="view-btn ${viewMode === 'list' ? 'active' : ''}" onclick="changeViewMode('list')" title="Tampilan List"><i class="fa-solid fa-list"></i></button>
    </div>`;

  gridHTML += `<h1 class="page-main-title">Streaming Video Viral Terbaru - KuchayyAV</h1>`;
  gridHTML += `<div class="video-grid ${viewMode === 'list' ? 'list-view' : ''}">`;

  currentVideos.forEach(video => {
    const liked = isLiked(video.id);
    gridHTML += `
      <article class="video-card">
        <a href="?page=watch&id=${encodeURIComponent(video.id)}" class="thumb-link" onclick="handleVideoClick(event, '${escapeHtml(video.id)}')">
          <img src="${escapeHtml(video.thumbnail)}" alt="${escapeHtml(video.title)}" loading="lazy" onerror="this.onerror=null;this.src='https://via.placeholder.com/400x225?text=No+Thumbnail'">
          <span class="duration-pill">${escapeHtml(video.duration || '0:00')}</span>
        </a>
        <div class="card-body">
          <a href="?page=watch&id=${encodeURIComponent(video.id)}" class="video-title" onclick="handleVideoClick(event, '${escapeHtml(video.id)}')">${escapeHtml(video.title)}</a>
          <div class="card-meta">
            <div class="meta-left">
              <span><i class="fa-regular fa-eye"></i> ${formatNumber(video.views || 0)}</span>
              <button class="like-inline ${liked ? 'liked' : ''}" onclick="handleLikeClick(event, '${escapeHtml(video.id)}')">
                <i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${formatNumber(getDisplayLikes(video))}
              </button>
            </div>
          </div>
        </div>
      </article>`;
  });
  gridHTML += `</div>`;

  let paginationHTML = '';
  if (totalPages > 1) {
    paginationHTML = `<div class="pagination">`;
    const prevAction = page > 1 ? `changePage(${page - 1})` : '';
    paginationHTML += `<button class="page-btn" ${page === 1 ? 'disabled' : ''} onclick="${prevAction}"><i class="fa-solid fa-chevron-left"></i></button>`;
    for (let i = 1; i <= totalPages; i++) {
      paginationHTML += `<button class="page-btn ${i === page ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }
    const nextAction = page < totalPages ? `changePage(${page + 1})` : '';
    paginationHTML += `<button class="page-btn" ${page === totalPages ? 'disabled' : ''} onclick="${nextAction}"><i class="fa-solid fa-chevron-right"></i></button>`;
    paginationHTML += `</div>`;
  }

  appContainer.innerHTML = gridHTML + paginationHTML;
}

function renderWatchPage(videoId) {
  const video = videos.find(v => v.id === videoId);
  if (!video) {
    appContainer.innerHTML = `<div class="empty-state">Video tidak ditemukan.</div>`;
    return;
  }

  const liked = isLiked(video.id);

  // ===== VIDEO TERKAIT: RANDOM DARI SEMUA VIDEO (TANPA KATEGORI) =====
  let related = videos.filter(v => v.id !== videoId);
  for (let i = related.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [related[i], related[j]] = [related[j], related[i]];
  }
  related = related.slice(0, 12);

  appContainer.innerHTML = `
    <div class="page-shell">
      <div class="detail-layout">
        <div>
          <div style="position: relative; width: 100%; aspect-ratio: 16/9; border-radius: 9px; overflow: hidden; background: #000;">
            <iframe id="videoIframe" class="player" data-src="${escapeHtml(video.embedUrl)}" title="${escapeHtml(video.title)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe>
            <div id="videoOverlay" onclick="handlePlayClick('${escapeHtml(video.id)}')" style="position: absolute; inset: 0; background: url('${escapeHtml(video.thumbnail)}') center/cover; display: grid; place-items: center; cursor: pointer; z-index: 10;">
              <div style="background: rgba(0,0,0,0.7); padding: 12px 24px; border-radius: 8px; font-weight: bold; color: #fff; display: flex; align-items: center; gap: 10px; font-size: 16px;">
                <i class="fa-solid fa-circle-play" style="font-size: 28px;"></i> Putar Video
              </div>
            </div>
          </div>
          <div class="video-error-notice"><i class="fa-solid fa-triangle-exclamation"></i> <span>Jika video tidak bisa terputar, silakan ikuti petunjuknya <a href="${TUTORIAL_URL}" target="_blank">di sini</a>.</span></div>
          <h1 class="detail-title">${escapeHtml(video.title)}</h1>
          <div>${video.category ? `<span class="badge"><i class="fa-solid fa-folder" style="margin-right:4px"></i> ${escapeHtml(video.category)}</span>` : ''}</div>
          ${generateTags(video.description)}
          <div class="stat-line"><i class="fa-regular fa-eye"></i> ${formatNumber(video.views || 0)} tayangan &bull; <i class="fa-solid fa-heart" style="color:var(--muted)"></i> ${formatNumber(getDisplayLikes(video))} suka</div>
          <div class="detail-actions">
            <button class="primary-btn ${liked ? 'liked' : ''}" id="likeBtn" onclick="handleWatchLike('${escapeHtml(video.id)}')"><i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${liked ? 'Disukai' : 'Suka'}</button>
            <button class="secondary-btn" onclick="handleShare('${escapeHtml(video.id)}')"><i class="fa-solid fa-share-nodes"></i> Bagikan</button>
            <button class="secondary-btn" style="background:#1e1e1e;border-color:#333;color:#fff" onclick="handleDownloadClick()"><i class="fa-solid fa-download"></i> Download</button>
            <a href="${TUTORIAL_URL}" target="_blank" class="secondary-btn" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center;"><i class="fa-solid fa-circle-question"></i> Tutorial Nonton</a>
            <a href="index.html" class="secondary-btn" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center; flex: 1 1 100%; margin-top: 10px;"><i class="fa-solid fa-house"></i> Kembali ke Beranda</a>
          </div>
          <div class="comments-section">
            <h3 class="section-heading" style="margin-top:0"><i class="fa-regular fa-comments"></i> Komentar (<span id="commentCount">0</span>)</h3>
            <form class="comment-form" onsubmit="handleSubmitComment(event, '${escapeHtml(video.id)}')">
              <input type="text" id="commentName" placeholder="Nama Anda (opsional)" maxlength="30">
              <textarea id="commentText" placeholder="Tulis komentar Anda di sini..." required maxlength="500"></textarea>
              <button type="submit" class="primary-btn"><i class="fa-solid fa-paper-plane"></i> Kirim</button>
            </form>
            <div id="commentList" class="comment-list"></div>
          </div>
        </div>
        <div class="related-grid">
          <h3 class="section-heading" style="margin-top:0">Video Terkait</h3>
          ${related.map(rel => `
            <a href="?page=watch&id=${encodeURIComponent(rel.id)}" class="related-item" onclick="handleRelatedVideoClick(event, '${escapeHtml(rel.id)}')">
              <img src="${escapeHtml(rel.thumbnail)}" alt="${escapeHtml(rel.title)}" onerror="this.onerror=null;this.src='https://via.placeholder.com/115x65?text=No+Img'">
              <div>
                <div style="font-size:13px; font-weight:500; line-height:1.3; margin-bottom:4px">${escapeHtml(rel.title)}</div>
                <div style="font-size:11px; color:var(--muted)"><i class="fa-regular fa-eye"></i> ${formatNumber(rel.views || 0)} tayangan</div>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    </div>`;

  renderComments(video.id);
}

function renderStaticPage(pageName) {
  const page = staticPages[pageName];
  if (!page) {
    appContainer.innerHTML = `<div class="page-shell"><div class="text-panel" style="text-align:center;padding:60px 20px"><h1 style="font-size:60px;margin:0;color:var(--muted)"><i class="fa-solid fa-ghost"></i> 404</h1><h2 class="page-title" style="margin:10px 0 20px">Halaman Tidak Ditemukan</h2><p class="muted">Maaf, halaman yang Anda cari tidak tersedia.</p><p style="margin-top:25px"><a href="?sort=latest" class="primary-btn" style="display:inline-block;text-decoration:none;padding:11px 24px"><i class="fa-solid fa-house"></i> Kembali ke Beranda</a></p></div></div>`;
    return;
  }
  appContainer.innerHTML = `<div class="page-shell"><div class="text-panel"><h1 class="page-title">${escapeHtml(page.title)}</h1><div style="line-height:1.8;color:var(--text)">${page.content}</div><p style="margin-top:30px;padding-top:20px;border-top:1px solid var(--line)"><a href="?sort=latest" style="color:var(--muted);text-decoration:underline"><i class="fa-solid fa-arrow-left"></i> Kembali ke Beranda</a></p></div></div>`;
}

// ==========================================
// ROUTER
// ==========================================
function initApp() {
  const urlParams = new URLSearchParams(window.location.search);
  const pageParam = urlParams.get('page');
  const idParam = urlParams.get('id');
  const sortParam = urlParams.get('sort');
  const qParam = urlParams.get('q');
  const catParam = urlParams.get('cat');

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (sortParam) currentSort = sortParam;
  if (qParam) currentSearch = qParam;
  if (catParam) currentCategory = catParam;

  initTheme();
  initMobileMenu();
  initCategoryMenu();
  initScrollToTop();
  initAutocomplete();
  initFloatingSocial();

  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = currentSearch;

  if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const q = searchInput.value.trim();
      const params = new URLSearchParams();
      params.set('sort', currentSort);
      if (q) params.set('q', q);
      if (currentCategory) params.set('cat', currentCategory);
      window.location.href = `?${params.toString()}`;
    });
  }

  document.querySelectorAll('.subnav a[data-sort]').forEach(link => {
    if (link.dataset.sort === currentSort) link.classList.add('active');
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const params = new URLSearchParams();
      params.set('sort', this.dataset.sort);
      if (currentSearch) params.set('q', currentSearch);
      if (currentCategory) params.set('cat', currentCategory);
      window.location.href = `?${params.toString()}`;
    });
  });

  const randomLink = document.getElementById('randomLink');
  if (randomLink) {
    randomLink.addEventListener('click', function(e) {
      e.preventDefault();
      currentSort = 'random';
      document.querySelectorAll('.subnav a').forEach(a => a.classList.remove('active'));
      randomLink.classList.add('active');
      renderHome(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const subnav = document.getElementById('subnav');

  (async () => {
    await mergeRemoteVideos();

    // Catat statistik pengunjung (kecuali halaman admin)
    if (pageParam !== 'admin' && window.KDB && typeof window.KDB.trackVisit === 'function') {
      let pageType = 'other';
      if (!pageParam) pageType = 'home';
      else if (pageParam === 'watch') pageType = 'watch';
      window.KDB.trackVisit({ pageType, videoId: idParam || '' }).catch(() => {});
    }

    if (pageParam === 'watch' && idParam) {
      renderWatchPage(idParam);
      if (subnav) subnav.style.display = 'none';
    } else if (pageParam === 'login' || pageParam === 'register' || pageParam === 'profile' || pageParam === 'admin') {
      if (subnav) subnav.style.display = 'none';
    } else if (pageParam === 'upload') {
      renderComingSoon(pageParam);
      if (subnav) subnav.style.display = 'none';
    } else if (pageParam) {
      renderStaticPage(pageParam);
      if (subnav) subnav.style.display = 'none';
    } else {
      renderHome(1);
    }
  })();
}

window.changePage = function(page) {
  renderHome(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.changeViewMode = function(mode) {
  viewMode = mode;
  localStorage.setItem('viewMode', mode);
  renderHome(1);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ==========================================
// FITUR LOGIN (UI Firebase Auth)
// ==========================================
function initialsFromUser(user) {
  const name = user.displayName || user.email || 'U';
  return name.trim().charAt(0).toUpperCase();
}

function renderUserMenu(user) {
  document.body.classList.toggle('logged-in', !!user);

  const ml = document.getElementById('mobileLinks');
  if (ml) {
    let adminLink = ml.querySelector('.admin-link');
    const admin = !!(user && window.KAuth && window.KAuth.isAdmin && window.KAuth.isAdmin(user));
    if (admin) {
      if (!adminLink) {
        adminLink = document.createElement('a');
        adminLink.href = '?page=admin';
        adminLink.className = 'admin-link';
        adminLink.innerHTML = '<i class="fa-solid fa-user-shield"></i> Panel Admin';
        ml.appendChild(adminLink);
      }
      adminLink.style.display = '';
    } else if (adminLink) {
      adminLink.style.display = 'none';
    }
  }

  const box = document.getElementById('userMenu');
  if (!box) return;
  if (!user) {
    box.innerHTML = `<a href="?page=login" class="user-login-link">Masuk</a>`;
    return;
  }
  const avatar = user.photoURL
    ? `<img class="avatar" src="${escapeHtml(user.photoURL)}" alt="">`
    : `<span class="avatar">${escapeHtml(initialsFromUser(user))}</span>`;
  const name = (user.displayName || user.email || 'User').split(' ')[0];
  box.innerHTML = `
    <a href="?page=profile" title="Profil">${avatar} <span>${escapeHtml(name)}</span></a>
    <button onclick="handleLogout()" title="Keluar"><i class="fa-solid fa-right-from-bracket"></i></button>
  `;
}

async function handleLogout() {
  try {
    await window.KAuth.logout();
    showToast('Berhasil keluar');
    window.location.href = '/';
  } catch (e) {
    showToast('Gagal keluar');
  }
}
window.handleLogout = handleLogout;

function showAuthError(msg) {
  const el = document.getElementById('authError');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
}

function friendlyAuthError(e) {
  const code = e?.code || '';
  if (code.includes('invalid-email')) return 'Format email salah.';
  if (code.includes('user-not-found')) return 'Akun tidak ditemukan.';
  if (code.includes('wrong-password') || code.includes('invalid-credential')) return 'Email atau password salah.';
  if (code.includes('email-already-in-use')) return 'Email sudah terdaftar.';
  if (code.includes('weak-password')) return 'Password minimal 6 karakter.';
  if (code.includes('popup-closed-by-user')) return 'Login Google dibatalkan.';
  if (code.includes('unauthorized-domain')) return 'Domain belum diizinkan di Firebase Console.';
  return 'Gagal: ' + (e?.message || 'coba lagi');
}

function renderLoginPage() {
  appContainer.innerHTML = `
    <div class="auth-panel">
      <h1><i class="fa-solid fa-right-to-bracket"></i> Masuk</h1>
      <div id="authError" class="auth-error"></div>
      <button class="btn-google" onclick="handleGoogleLogin()">
        <i class="fa-brands fa-google"></i> Masuk dengan Google
      </button>
      <div class="auth-divider">— atau —</div>
      <form onsubmit="handleEmailLogin(event)">
        <div class="auth-field"><label>Email</label><input id="loginEmail" type="email" required></div>
        <div class="auth-field"><label>Password</label><input id="loginPass" type="password" required minlength="6"></div>
        <button type="submit" class="primary-btn" style="width:100%">Masuk</button>
      </form>
      <p class="auth-switch">Belum punya akun? <a href="?page=register">Daftar di sini</a></p>
    </div>`;
}

function renderRegisterPage() {
  appContainer.innerHTML = `
    <div class="auth-panel">
      <h1><i class="fa-solid fa-user-plus"></i> Daftar</h1>
      <div id="authError" class="auth-error"></div>
      <button class="btn-google" onclick="handleGoogleLogin()">
        <i class="fa-brands fa-google"></i> Daftar dengan Google
      </button>
      <div class="auth-divider">— atau —</div>
      <form onsubmit="handleEmailRegister(event)">
        <div class="auth-field"><label>Nama Tampilan</label><input id="regName" type="text" maxlength="30"></div>
        <div class="auth-field"><label>Email</label><input id="regEmail" type="email" required></div>
        <div class="auth-field"><label>Password (min 6)</label><input id="regPass" type="password" required minlength="6"></div>
        <button type="submit" class="primary-btn" style="width:100%">Daftar</button>
      </form>
      <p class="auth-switch">Sudah punya akun? <a href="?page=login">Masuk di sini</a></p>
    </div>`;
}

function renderProfilePage(userArg) {
  const user = userArg !== undefined ? userArg : window.KAuth?.getUser();
  if (!user) {
    appContainer.innerHTML = `
      <div class="auth-panel">
        <h1>Profil</h1>
        <p class="muted">Anda belum masuk.</p>
        <p style="margin-top:14px"><a href="?page=login" class="primary-btn" style="display:inline-block;text-decoration:none;padding:11px 20px">Masuk</a></p>
      </div>`;
    return;
  }
  appContainer.innerHTML = `
    <div class="auth-panel">
      <h1>Profil</h1>
      <p><strong>Nama:</strong> ${escapeHtml(user.displayName || 'Tanpa Nama')}</p>
      <p><strong>Email:</strong> ${escapeHtml(user.email || '-')}</p>
      <p style="margin-top:16px">
        <button class="secondary-btn" onclick="handleLogout()"><i class="fa-solid fa-right-from-bracket"></i> Keluar</button>
        <a href="/" class="secondary-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;margin-left:6px"><i class="fa-solid fa-house"></i> Beranda</a>
      </p>
    </div>`;
}

async function handleGoogleLogin() {
  try {
    await window.KAuth.loginGoogle();
    window.location.href = '/';
  } catch (e) {
    showAuthError(friendlyAuthError(e));
  }
}
async function handleEmailLogin(event) {
  event.preventDefault();
  try {
    await window.KAuth.loginEmail(document.getElementById('loginEmail').value, document.getElementById('loginPass').value);
    window.location.href = '/';
  } catch (e) {
    showAuthError(friendlyAuthError(e));
  }
}
async function handleEmailRegister(event) {
  event.preventDefault();
  try {
    await window.KAuth.registerEmail(
      document.getElementById('regEmail').value,
      document.getElementById('regPass').value,
      document.getElementById('regName').value
    );
    window.location.href = '/';
  } catch (e) {
    showAuthError(friendlyAuthError(e));
  }
}
window.handleGoogleLogin = handleGoogleLogin;
window.handleEmailLogin = handleEmailLogin;
window.handleEmailRegister = handleEmailRegister;

// ==========================================
// PANEL ADMIN + FIRESTORE VIDEO
// ==========================================
let remoteVideosLoaded = false;
let remoteVideosLoading = null;

async function mergeRemoteVideos() {
  if (remoteVideosLoaded) return;
  if (remoteVideosLoading) return remoteVideosLoading;

  remoteVideosLoading = (async () => {
    let tries = 0;
    while (!window.KDB && tries < 40) {
      await new Promise(r => setTimeout(r, 150));
      tries++;
    }
    if (!window.KDB) {
      remoteVideosLoading = null;
      return;
    }

    try {
      const remoteVideos = await window.KDB.loadVideos();
      if (remoteVideos && remoteVideos.length) {
        const existingIds = new Set(videos.map(v => v.id));
        remoteVideos.forEach(rv => {
          if (!existingIds.has(rv.id)) {
            videos.unshift(rv);
            existingIds.add(rv.id);
          }
        });
      }
      remoteVideosLoaded = true;
    } catch (e) {
      console.warn('Gagal memuat video Firestore:', e);
    } finally {
      remoteVideosLoading = null;
    }
  })();

  return remoteVideosLoading;
}

const ADMIN_SETTINGS = {
  imgbbKey: 'kuchayy_imgbb_key',
  ghToken: 'kuchayy_gh_token'
};

function getAdminSetting(key) {
  try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
}
function setAdminSetting(key, val) {
  try {
    if (val) localStorage.setItem(key, val);
    else localStorage.removeItem(key);
  } catch (e) {}
}

window.saveAdminSettings = function() {
  const imgbb = (document.getElementById('admImgbbKey')?.value || '').trim();
  const gh = (document.getElementById('admGhToken')?.value || '').trim();
  setAdminSetting(ADMIN_SETTINGS.imgbbKey, imgbb);
  setAdminSetting(ADMIN_SETTINGS.ghToken, gh);
  showToast('Pengaturan admin disimpan di browser ini.');
};

function clearAdminMsg() {
  const el = document.getElementById('adminMsg');
  if (el) el.classList.remove('show');
}

window.handleRandomMetrics = function(ev) {
  const btn = ev?.currentTarget;
  const viewsInput = document.getElementById('admViews');
  const likesInput = document.getElementById('admLikes');

  const MIN_VIEWS = 612;
  const MAX_VIEWS = 98679;
  const MIN_LIKES = 278;
  const MAX_LIKES_LIMIT = 76526;

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  }

  const views = Math.floor(Math.random() * (MAX_VIEWS - MIN_VIEWS + 1)) + MIN_VIEWS;
  const maxAllowedLikes = Math.min(MAX_LIKES_LIMIT, Math.floor(views * 0.75));
  const safeMaxLikes = Math.max(MIN_LIKES, maxAllowedLikes);
  const likes = Math.floor(Math.random() * (safeMaxLikes - MIN_LIKES + 1)) + MIN_LIKES;

  if (viewsInput) viewsInput.value = views;
  if (likesInput) likesInput.value = likes;

  showToast(`Acak: ${formatNumber(views)} tayangan • ${formatNumber(likes)} suka`);

  if (btn) {
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-shuffle"></i> Acak';
    }, 400);
  }
};

// ---------- Helper Metadata Embed ----------
function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return '';
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function normalizeDuration(raw) {
  if (!raw) return '';
  raw = String(raw).trim();
  const iso = raw.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i);
  if (iso) {
    const h = parseInt(iso[1] || 0, 10);
    const m = parseInt(iso[2] || 0, 10);
    const s = Math.round(parseFloat(iso[3] || 0));
    return formatSeconds(h * 3600 + m * 60 + s);
  }
  if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(raw)) return raw;
  if (/^\d+(?:\.\d+)?$/.test(raw)) {
    const sec = Math.round(parseFloat(raw));
    if (sec > 5 && sec < 86400) return formatSeconds(sec);
  }
  return '';
}

function parseMetadataFromHtml(html, baseUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const meta = (prop) => {
    const el = doc.querySelector(`meta[property="${prop}"], meta[name="${prop}"]`);
    return el ? el.getAttribute('content') : null;
  };

  let title = meta('og:title') || meta('twitter:title')
           || doc.querySelector('title')?.textContent?.trim() || '';
  title = title.replace(/\s+/g, ' ').trim();

  let thumb = meta('og:image') || meta('og:image:secure_url') || meta('og:image:url')
           || meta('twitter:image') || meta('twitter:image:src')
           || meta('thumbnail') || meta('thumbnailUrl')
           || doc.querySelector('video[poster]')?.getAttribute('poster')
           || doc.querySelector('img[itemprop="thumbnail"]')?.getAttribute('src')
           || '';

  let parsedDur = '';

  doc.querySelectorAll('script[type="application/ld+json"]').forEach(el => {
    try {
      const data = JSON.parse(el.textContent);
      const items = Array.isArray(data) ? data : [data];
      items.forEach(item => {
        if (!thumb && item.thumbnailUrl) {
          thumb = typeof item.thumbnailUrl === 'string' ? item.thumbnailUrl : '';
        } else if (!thumb && item.image) {
          thumb = typeof item.image === 'string' ? item.image : '';
        }
        if (!title && item.name) title = item.name;
        if (item.duration && !parsedDur) parsedDur = item.duration;
      });
    } catch (e) {}
  });

  if (!thumb) {
    const m = html.match(/(?:poster|image|thumbnail|thumb)\s*[:=]\s*["']([^"']+\.(?:jpg|jpeg|png|webp|gif)(?:\?[^"']*)?)["']/i)
           || html.match(/<video[^>]+poster=["']([^"']+)["']/i);
    if (m) thumb = m[1];
  }

  let durRaw = meta('og:video:duration') || meta('video:duration') || meta('duration') || parsedDur;
  if (!durRaw) {
    const dm = html.match(/(?:duration|length)\s*[:=]\s*["']?(\d{1,2}:\d{2}(?::\d{2})?)["']?/i)
            || html.match(/"duration"\s*:\s*(\d+(?:\.\d+)?)/);
    if (dm) durRaw = dm[1];
  }
  const duration = normalizeDuration(durRaw);

  if (thumb && !/^https?:\/\//i.test(thumb) && !thumb.startsWith('data:')) {
    try { thumb = new URL(thumb, baseUrl).href; } catch (e) {}
  }

  return { title, thumbnail: thumb, duration };
}

async function fetchHtmlViaProxy(targetUrl) {
  const proxies = [
    u => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
    u => `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(u)}`,
    u => `https://corsproxy.io/?${encodeURIComponent(u)}`,
    u => `https://thingproxy.freeboard.io/fetch/${u}`
  ];
  for (const proxy of proxies) {
    try {
      const res = await fetch(proxy(targetUrl), { cache: 'no-store' });
      if (!res.ok) continue;
      const text = await res.text();
      if (text && text.length > 100) return text;
    } catch (e) {}
  }
  throw new Error('Semua proxy gagal mengambil halaman embed.');
}

let metaFetching = false;
let lastFetchedEmbedUrl = '';

window.handleAutoFetchMeta = async function(ev) {
  const urlInput = document.getElementById('admEmbedUrl');
  const url = urlInput?.value.trim();
  if (!url || !/^https?:\/\//i.test(url)) {
    showAdminMsg('Masukkan Embed URL yang valid terlebih dahulu (https://...).');
    return;
  }

  const isManual = !!ev;
  if (!isManual && url === lastFetchedEmbedUrl) return;
  if (metaFetching) return;

  metaFetching = true;
  lastFetchedEmbedUrl = url;
  clearAdminMsg();

  const btn = document.getElementById('admFetchBtn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengambil...';
  }

  try {
    const html = await fetchHtmlViaProxy(url);
    const meta = parseMetadataFromHtml(html, url);
    const filled = [];

    if (meta.title) {
      const t = document.getElementById('admTitle');
      if (t) { t.value = meta.title; filled.push('judul'); }
    }
    if (meta.duration) {
      const d = document.getElementById('admDuration');
      if (d) { d.value = meta.duration; filled.push('durasi'); }
    }
    if (meta.thumbnail) {
      const th = document.getElementById('admThumbUrl');
      if (th) { th.value = meta.thumbnail; filled.push('thumbnail'); }

      const imgbbKey = getAdminSetting(ADMIN_SETTINGS.imgbbKey);
      if (imgbbKey) {
        try {
          const fd = new FormData();
          fd.append('image', meta.thumbnail);
          const upRes = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`, {
            method: 'POST',
            body: fd
          });
          const upData = await upRes.json();
          if (upRes.ok && upData.success && upData.data?.url) {
            if (th) th.value = upData.data.url;
            filled.push('thumbnail (ImgBB)');
          }
        } catch (e) {}
      }
    }

    if (filled.length) {
      showToast('Metadata terisi: ' + filled.join(', '));
    } else {
      showAdminMsg('Halaman embed tidak memberi metadata (judul/thumbnail/durasi). Silakan isi manual.');
    }
  } catch (e) {
    showAdminMsg('Gagal ambil metadata: ' + (e?.message || 'coba lagi manual.'));
  } finally {
    metaFetching = false;
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Ambil Metadata';
    }
  }
};

window.handleUploadThumb = async function(ev) {
  const btn = ev?.currentTarget;
  const fileInput = document.getElementById('admThumbFile');
  const thumbInput = document.getElementById('admThumbUrl');
  const file = fileInput?.files?.[0];

  if (!file) {
    showAdminMsg('Pilih file gambar terlebih dahulu.');
    return;
  }

  const key = getAdminSetting(ADMIN_SETTINGS.imgbbKey);
  if (!key) {
    showAdminMsg('API Key ImgBB belum diisi. Buka "Pengaturan Admin" di atas.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Upload...';
  }

  try {
    const fd = new FormData();
    fd.append('image', file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      body: fd
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data?.error?.message || 'Upload gagal');
    }

    const url = data.data.url;
    if (thumbInput) thumbInput.value = url;
    clearAdminMsg();
    showToast('Thumbnail berhasil diupload.');
  } catch (e) {
    showAdminMsg('Gagal upload thumbnail: ' + (e?.message || 'coba lagi'));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Upload ke ImgBB';
    }
  }
};

async function triggerShareWorkflow() {
  const token = getAdminSetting(ADMIN_SETTINGS.ghToken);
  if (!token) throw new Error('GitHub Token belum diisi');

  const owner = 'bokepkuchayy17';
  const repo = 'KuchayyAV';
  const workflow = 'generate-share.yml';

  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow}/dispatches`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ref: 'main' })
    }
  );

  if (res.status !== 204) {
    const txt = await res.text();
    throw new Error('HTTP ' + res.status + ' ' + txt.slice(0, 180));
  }
}

window.handleTriggerShare = async function(ev) {
  const btn = ev?.currentTarget;
  const token = getAdminSetting(ADMIN_SETTINGS.ghToken);

  if (!token) {
    showAdminMsg('GitHub Token belum diisi. Buka "Pengaturan Admin" di atas.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memicu...';
  }

  try {
    await triggerShareWorkflow();
    clearAdminMsg();
    showToast('Workflow Share & Sitemap dipicu. Tunggu ±1 menit.');
  } catch (e) {
    showAdminMsg('Gagal memicu workflow: ' + (e?.message || 'coba lagi'));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-rotate"></i> Update Share & Sitemap';
    }
  }
};

// ---------- Panel Admin Baru ----------
function renderAdminPage(userArg) {
  const subnav = document.getElementById('subnav');
  if (subnav) subnav.style.display = 'none';

  const user = userArg !== undefined ? userArg : window.KAuth?.getUser();

  if (!user) {
    appContainer.innerHTML = `
      <div class="auth-panel">
        <h1><i class="fa-solid fa-user-shield"></i> Panel Admin</h1>
        <p class="muted">Anda harus masuk dengan akun admin terlebih dahulu.</p>
        <p style="margin-top:16px">
          <a href="?page=login" class="primary-btn" style="display:inline-block;text-decoration:none;padding:11px 20px">Masuk</a>
        </p>
      </div>`;
    return;
  }

  if (!window.KAuth || !window.KAuth.isAdmin(user)) {
    appContainer.innerHTML = `
      <div class="auth-panel">
        <h1>Panel Admin</h1>
        <p class="muted">Akun <strong>${escapeHtml(user.email || '')}</strong> tidak memiliki izin admin.</p>
        <p style="margin-top:16px"><a href="/" class="secondary-btn" style="text-decoration:none;padding:10px 16px;display:inline-block">Kembali</a></p>
      </div>`;
    return;
  }

  const imgbbKey = getAdminSetting(ADMIN_SETTINGS.imgbbKey);
  const ghToken = getAdminSetting(ADMIN_SETTINGS.ghToken);
  const adsDisabled = getAdminSetting('kuchayy_disable_ads') === '1';

  appContainer.innerHTML = `
    <div class="adm-layout">
      <aside class="adm-sidebar">
        <button type="button" class="adm-side-btn active" data-adm-view="stats" title="Statistik Pengunjung">
          <i class="fa-solid fa-chart-line"></i><span>Statistik</span>
        </button>
        <button type="button" class="adm-side-btn" data-adm-view="videos" title="Daftar Video">
          <i class="fa-solid fa-video"></i><span>Video</span>
        </button>
      </aside>

      <div class="adm-main">
        <section id="admStatsView" class="adm-view">
          <div class="auth-panel">
            <h1><i class="fa-solid fa-chart-line"></i> Statistik Pengunjung</h1>
            <div id="adminStatsContent"><p class="muted">Memuat statistik...</p></div>
          </div>
        </section>

        <section id="admVideosView" class="adm-view" style="display:none">
          <div class="auth-panel">
            <h1><i class="fa-solid fa-video"></i> Semua Video <span id="adminTotalVideoBadge" class="adm-total-badge">0</span></h1>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
              <button type="button" class="primary-btn" id="admToggleFormBtn">
                <i class="fa-solid fa-plus"></i> Tambah Video Baru
              </button>
              <button type="button" class="secondary-btn" onclick="loadAdminVideoList()">
                <i class="fa-solid fa-rotate"></i> Muat Ulang
              </button>
            </div>

            <div id="adminVideoFormWrap" style="display:none">
              <div class="adm-ads-control-box" style="margin-bottom:16px">
                <div style="font-weight:600; font-size:13px; margin-bottom:6px">
                  <i class="fa-solid fa-bullhorn"></i> Kontrol Iklan di Browser Ini (Admin)
                </div>
                <div style="font-size:12px; color:var(--muted); margin-bottom:10px">
                  Status: <strong>${adsDisabled ? 'IKLAN DIMATIKAN' : 'IKLAN AKTIF'}</strong>.
                  Halaman Admin/Login/Profil selalu bebas iklan. Klik tombol di bawah jika ingin mematikan iklan juga saat membuka Beranda / halaman nonton di browser ini.
                </div>
                ${
                  adsDisabled
                    ? `<button type="button" class="secondary-btn" onclick="setAdsDisabled(false)">
                         <i class="fa-solid fa-toggle-off"></i> Aktifkan Iklan Lagi di Browser Ini
                       </button>`
                    : `<button type="button" class="secondary-btn" onclick="setAdsDisabled(true)">
                         <i class="fa-solid fa-ban"></i> Matikan Iklan di Browser Ini
                       </button>`
                }
              </div>

              <details style="margin-bottom:16px">
                <summary>⚙️ Pengaturan Admin (ImgBB &amp; GitHub Token)</summary>
                <div class="auth-field" style="margin-top:10px">
                  <label>API Key ImgBB (untuk upload thumbnail)</label>
                  <input id="admImgbbKey" type="text" placeholder="Tempel API Key ImgBB" value="${escapeHtml(imgbbKey)}">
                </div>
                <div class="auth-field">
                  <label>GitHub Token (Actions: Read and write)</label>
                  <input id="admGhToken" type="password" placeholder="github_pat_..." value="${escapeHtml(ghToken)}">
                </div>
                <button type="button" class="secondary-btn" onclick="saveAdminSettings()">Simpan Pengaturan (browser ini)</button>
                <div style="font-size:11px;color:var(--muted);margin-top:6px">Disimpan di localStorage browser Anda. Jangan pakai di perangkat publik.</div>
              </details>

              <div id="adminMsg" class="auth-error"></div>

              <form id="adminVideoForm" onsubmit="handleAdminAddVideo(event)">
                <div class="auth-field">
                  <label>Judul Video *</label>
                  <input id="admTitle" type="text" required maxlength="120">
                </div>
                <div class="auth-field">
                  <label>Kategori *</label>
                  <input id="admCategory" type="text" value="Lokal" required maxlength="40">
                </div>
                <div class="auth-field">
                  <label>Durasi *</label>
                  <input id="admDuration" type="text" placeholder="4:05" required>
                </div>
                <div class="auth-field">
                  <label>Embed URL *</label>
                  <div style="display:flex; gap:8px; flex-wrap:wrap">
                    <input id="admEmbedUrl" type="url" placeholder="https://tv1.indoav.app/e/xxxxx" required
                      style="flex:1; min-width:180px"
                      onchange="handleAutoFetchMeta()"
                      onpaste="setTimeout(() => handleAutoFetchMeta(), 150)">
                    <button type="button" id="admFetchBtn" class="secondary-btn" onclick="handleAutoFetchMeta(event)">
                      <i class="fa-solid fa-wand-magic-sparkles"></i> Ambil Metadata
                    </button>
                  </div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px">Tempel link embed → sistem otomatis mencoba mengambil judul, thumbnail, dan durasi.</div>
                </div>

                <div class="auth-field">
                  <label>Thumbnail URL *</label>
                  <input id="admThumbUrl" type="text" placeholder="/thumbs/vid-80.jpg atau https://..." required>
                  <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap; align-items:center">
                    <input id="admThumbFile" type="file" accept="image/*" style="flex:1; min-width:180px">
                    <button type="button" class="secondary-btn" onclick="handleUploadThumb(event)">
                      <i class="fa-solid fa-cloud-arrow-up"></i> Upload ke ImgBB
                    </button>
                  </div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px">Upload gambar → URL otomatis terisi. Bisa juga tempel URL atau path /thumbs/...</div>
                </div>

                <div class="auth-field">
                  <label>Jumlah Tayangan (612 – 98.679)</label>
                  <div style="display:flex; gap:8px">
                    <input id="admViews" type="number" min="0" value="0" style="flex:1">
                    <button type="button" class="secondary-btn" onclick="handleRandomMetrics(event)" title="Acak Views & Likes">
                      <i class="fa-solid fa-shuffle"></i> Acak
                    </button>
                  </div>
                </div>

                <div class="auth-field">
                  <label>Jumlah Suka (278 – 76.526)</label>
                  <div style="display:flex; gap:8px">
                    <input id="admLikes" type="number" min="0" value="0" style="flex:1">
                    <button type="button" class="secondary-btn" onclick="handleRandomMetrics(event)" title="Acak Views & Likes">
                      <i class="fa-solid fa-shuffle"></i> Acak
                    </button>
                  </div>
                </div>

                <div class="auth-field">
                  <label>Deskripsi / Tag (pisahkan dengan koma)</label>
                  <textarea id="admDesc" style="min-height:70px" placeholder="abg, viral, terbaru">abg, skandal, terbaru, viral, bocil, tocil, hyper, keenakan, pacar, mulus, meki pink, cantik, tobrut, ngentod pacar, ngewe pacar, tocil hyper, keenakan bngett, sange parah, cewek colmek, coolmax,</textarea>
                </div>

                <button type="submit" id="admSubmitBtn" class="primary-btn" style="width:100%">
                  <i class="fa-solid fa-upload"></i> Simpan Video
                </button>
              </form>

              <div style="margin-top:16px; display:flex; gap:8px; flex-wrap:wrap">
                <button type="button" class="secondary-btn" onclick="handleTriggerShare(event)">
                  <i class="fa-solid fa-rotate"></i> Update Share &amp; Sitemap
                </button>
              </div>
            </div>

            <div id="adminVideoListWrap" style="margin-top:18px">
              <p class="muted">Memuat daftar video...</p>
            </div>
          </div>
        </section>
      </div>
    </div>`;

  document.querySelectorAll('.adm-side-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.admView;
      document.querySelectorAll('.adm-side-btn').forEach(b => b.classList.toggle('active', b === btn));
      const statsView = document.getElementById('admStatsView');
      const videosView = document.getElementById('admVideosView');
      if (view === 'stats') {
        statsView.style.display = '';
        videosView.style.display = 'none';
        loadAdminStats();
      } else {
        statsView.style.display = 'none';
        videosView.style.display = '';
        loadAdminVideoList();
      }
    });
  });

  const toggleBtn = document.getElementById('admToggleFormBtn');
  const formWrap = document.getElementById('adminVideoFormWrap');
  if (toggleBtn && formWrap) {
    toggleBtn.addEventListener('click', () => {
      const isHidden = formWrap.style.display === 'none' || !formWrap.style.display;
      formWrap.style.display = isHidden ? '' : 'none';
      toggleBtn.innerHTML = isHidden
        ? '<i class="fa-solid fa-minus"></i> Tutup Form'
        : '<i class="fa-solid fa-plus"></i> Tambah Video Baru';
    });
  }

  loadAdminStats();
  loadAdminVideoList();
}

async function loadAdminStats() {
  const box = document.getElementById('adminStatsContent');
  if (!box) return;

  if (!window.KDB || typeof window.KDB.loadStats !== 'function') {
    box.innerHTML = '<p class="muted">Statistik belum siap.</p>';
    return;
  }

  box.innerHTML = '<p class="muted">Memuat statistik...</p>';

  const stats = await window.KDB.loadStats();
  const total = stats.total || {};
  const today = stats.today || { views: 0, uniques: 0 };
  const daily = stats.daily || [];

  const topVideos = [...videos]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);

  const last7 = daily.slice(-7);
  const maxViews = Math.max(1, ...last7.map(d => d.views || 0));

  let chartHTML = '<div class="adm-chart-wrap">';
  if (last7.length === 0) {
    chartHTML += '<p class="muted" style="font-size:11px;margin:auto">Belum ada data harian.</p>';
  } else {
    last7.forEach(d => {
      const v = d.views || 0;
      const h = v > 0 ? Math.max(6, Math.round((v / maxViews) * 82)) : 2;
      const label = (d.date || '').slice(5).replace('-', '/');
      chartHTML += `
        <div class="adm-chart-col">
          <div class="adm-chart-val">${formatNumber(v)}</div>
          <div class="adm-chart-bar ${v === 0 ? 'zero' : ''}" style="height:${h}px"></div>
          <div class="adm-chart-day">${escapeHtml(label)}</div>
        </div>`;
    });
  }
  chartHTML += '</div>';

  const devMobile = total.mobile || 0;
  const devDesktop = total.desktop || 0;
  const devTablet = total.tablet || 0;
  const devTotal = Math.max(1, devMobile + devDesktop + devTablet);
  const pct = (n) => Math.round((n / devTotal) * 100);

  const devicesHTML = `
    <div class="adm-device-list">
      <div class="adm-device-row">
        <span>📱 Mobile</span>
        <div class="adm-device-bar-bg"><div class="adm-device-bar-fill" style="width:${pct(devMobile)}%"></div></div>
        <span class="adm-device-count">${pct(devMobile)}%</span>
      </div>
      <div class="adm-device-row">
        <span>💻 Desktop</span>
        <div class="adm-device-bar-bg"><div class="adm-device-bar-fill blue" style="width:${pct(devDesktop)}%"></div></div>
        <span class="adm-device-count">${pct(devDesktop)}%</span>
      </div>
      <div class="adm-device-row">
        <span>📟 Tablet</span>
        <div class="adm-device-bar-bg"><div class="adm-device-bar-fill amber" style="width:${pct(devTablet)}%"></div></div>
        <span class="adm-device-count">${pct(devTablet)}%</span>
      </div>
    </div>`;

  const topHTML = topVideos.map(v => `
    <div class="adm-top-item">
      <img src="${escapeHtml(v.thumbnail)}" alt="" onerror="this.style.display='none'">
      <div class="adm-top-info">
        <div class="adm-top-title">${escapeHtml(v.title)}</div>
        <div class="adm-top-meta">
          <i class="fa-regular fa-eye"></i> ${formatNumber(v.views || 0)} tayangan •
          <i class="fa-regular fa-heart"></i> ${formatNumber(v.likes || 0)}
        </div>
      </div>
    </div>
  `).join('') || '<p class="muted" style="font-size:11px">Belum ada video.</p>';

  box.innerHTML = `
    <div class="adm-stats-grid">
      <div class="adm-stat-card">
        <div class="adm-stat-label">Total Kunjungan</div>
        <div class="adm-stat-value lime">${formatNumber(total.views || 0)}</div>
        <div class="adm-stat-sub">${formatNumber(total.watchViews || 0)} buka video • ${formatNumber(total.homeViews || 0)} beranda</div>
      </div>
      <div class="adm-stat-card">
        <div class="adm-stat-label">Pengunjung Unik</div>
        <div class="adm-stat-value">${formatNumber(total.uniques || 0)}</div>
        <div class="adm-stat-sub">Berdasarkan browser</div>
      </div>
      <div class="adm-stat-card">
        <div class="adm-stat-label">Hari Ini (WIB)</div>
        <div class="adm-stat-value">${formatNumber(today.views || 0)}</div>
        <div class="adm-stat-sub">${formatNumber(today.uniques || 0)} unik</div>
      </div>
      <div class="adm-stat-card">
        <div class="adm-stat-label">7 Hari Terakhir</div>
        <div class="adm-stat-value">${formatNumber(stats.views7d || 0)}</div>
        <div class="adm-stat-sub">${formatNumber(stats.uniques7d || 0)} unik</div>
      </div>
    </div>

    <div class="adm-stats-section-title">
      <span>Grafik 7 Hari Terakhir</span>
      <span class="small">WIB / Asia/Jakarta</span>
    </div>
    ${chartHTML}

    <div class="adm-stats-section-title"><span>Perangkat Pengunjung</span></div>
    ${devicesHTML}

    <div class="adm-stats-section-title"><span>Top 5 Video Terpopuler</span></div>
    <div class="adm-top-list">${topHTML}</div>
  `;
}

async function loadAdminVideoList() {
  const box = document.getElementById('adminVideoListWrap');
  if (!box) return;

  box.innerHTML = '<p class="muted">Memuat daftar video...</p>';

  let remote = [];
  try {
    if (window.KDB) remote = await window.KDB.loadVideos();
  } catch (e) {
    console.warn('Gagal memuat video Firestore:', e);
  }

  if (remote && remote.length) {
    const existingIds = new Set(videos.map(v => v.id));
    remote.forEach(rv => {
      if (!existingIds.has(rv.id)) {
        videos.unshift(rv);
        existingIds.add(rv.id);
      }
    });
  }

  const remoteIds = new Set((remote || []).map(v => v.id));
  const localVideos = videos.filter(v => !remoteIds.has(v.id));
  const all = [...remote, ...localVideos];
  all.sort((a, b) => parseInt(String(b.id).replace('vid-', ''), 10) - parseInt(String(a.id).replace('vid-', ''), 10));

  const badge = document.getElementById('adminTotalVideoBadge');
  if (badge) badge.textContent = all.length;

  if (!all.length) {
    box.innerHTML = '<p class="muted">Belum ada video.</p>';
    return;
  }

  box.innerHTML = `<div class="admin-remote-list">` + all.map(v => {
    const isRemote = remoteIds.has(v.id);
    return `
    <div class="admin-remote-item">
      <img src="${escapeHtml(v.thumbnail)}" alt="" onerror="this.style.display='none'">
      <div>
        <strong>${escapeHtml(v.title)}</strong>
        <span>${escapeHtml(v.id)} • ${escapeHtml(v.duration)} • ${escapeHtml(v.category)}</span><br>
        <div class="admin-remote-meta">
          <span class="adm-chip adm-chip-views"><i class="fa-solid fa-eye"></i> ${formatNumber(v.views || 0)}</span>
          <span class="adm-chip adm-chip-likes"><i class="fa-solid fa-heart"></i> ${formatNumber(v.likes || 0)}</span>
          ${isRemote
            ? `<span class="adm-chip adm-chip-firestore">Firestore</span>`
            : `<span class="adm-chip adm-chip-local">Lokal</span>`}
        </div>
      </div>
      ${isRemote
        ? `<button class="danger-btn" onclick="handleAdminDeleteVideo('${escapeHtml(v.id)}')" title="Hapus">
             <i class="fa-solid fa-trash"></i>
           </button>`
        : `<span class="adm-local-lock" title="Video lokal bawaan"><i class="fa-solid fa-lock"></i></span>`}
    </div>
    `;
  }).join('') + `</div>`;
}
window.loadAdminVideoList = loadAdminVideoList;

function showAdminMsg(msg) {
  const el = document.getElementById('adminMsg');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
}

async function handleAdminAddVideo(event) {
  event.preventDefault();
  clearAdminMsg();

  const title = document.getElementById('admTitle').value.trim();
  const category = document.getElementById('admCategory').value.trim() || 'Lokal';
  const duration = document.getElementById('admDuration').value.trim();
  const embedUrl = document.getElementById('admEmbedUrl').value.trim();
  const thumbUrl = document.getElementById('admThumbUrl').value.trim();
  const views = parseInt(document.getElementById('admViews').value, 10) || 0;
  const likes = parseInt(document.getElementById('admLikes').value, 10) || 0;
  const description = document.getElementById('admDesc').value.trim();

  if (!title || !duration || !embedUrl || !thumbUrl) {
    showAdminMsg('Judul, durasi, Embed URL, dan Thumbnail URL wajib diisi.');
    return;
  }

  const btn = document.getElementById('admSubmitBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    const newId = `vid-${Date.now()}`;
    const videoObj = {
      id: newId,
      title,
      thumbnail: thumbUrl,
      duration,
      views,
      likes,
      category,
      description,
      embedUrl
    };

    await window.KDB.addVideo(videoObj);
    videos.unshift(videoObj);

    if (getAdminSetting(ADMIN_SETTINGS.ghToken)) {
      triggerShareWorkflow().catch(err => console.warn('Auto trigger share gagal:', err));
    }

    showToast('Video berhasil disimpan!');
    setTimeout(() => {
      window.location.href = `?page=watch&id=${newId}`;
    }, 700);
  } catch (e) {
    console.error(e);
    showAdminMsg('Gagal menyimpan: ' + (e?.message || 'coba lagi'));
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-upload"></i> Simpan Video';
  }
}

async function handleAdminDeleteVideo(videoId) {
  if (!confirm(`Hapus video ${videoId}?`)) return;
  try {
    await window.KDB.deleteVideo(videoId);
    videos = videos.filter(v => v.id !== videoId);
    showToast('Video dihapus.');
    loadAdminVideoList();

    if (getAdminSetting(ADMIN_SETTINGS.ghToken)) {
      triggerShareWorkflow().catch(err => console.warn('Auto trigger share gagal:', err));
    }
  } catch (e) {
    alert('Gagal hapus: ' + (e?.message || 'coba lagi'));
  }
}

window.handleAdminAddVideo = handleAdminAddVideo;
window.handleAdminDeleteVideo = handleAdminDeleteVideo;

// ==========================================
// FITUR: POPUP VERIFIKASI USIA 18+
// ==========================================
function initAgeGate() {
  const gate = document.getElementById('ageGate');
  if (!gate) return;

  const KEY = 'kuchayy_age_verified';
  let verified = false;
  try {
    verified = localStorage.getItem(KEY) === 'true';
  } catch (e) {
    verified = false;
  }

  if (verified) {
    gate.classList.remove('show');
    return;
  }

  gate.classList.add('show');
  document.body.style.overflow = 'hidden';

  const confirmBtn = document.getElementById('ageConfirmBtn');
  const denyBtn = document.getElementById('ageDenyBtn');

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      try { localStorage.setItem(KEY, 'true'); } catch (e) {}
      gate.classList.remove('show');
      document.body.style.overflow = '';
    });
  }

  if (denyBtn) {
    denyBtn.addEventListener('click', () => {
      window.location.href = 'https://www.google.com';
    });
  }
}

// ==========================================
// BIND AUTH + INISIALISASI
// ==========================================
function bindAuthToApp() {
  if (!window.KAuth) {
    setTimeout(bindAuthToApp, 150);
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const page = params.get('page');

  window.KAuth.onChange((user) => {
    renderUserMenu(user);
    if (page === 'profile') renderProfilePage(user);
    if (page === 'admin') renderAdminPage(user);
  });

  if (page === 'login') renderLoginPage();
  if (page === 'register') renderRegisterPage();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initAgeGate();
    initApp();
    bindAuthToApp();
  });
} else {
  initAgeGate();
  initApp();
  bindAuthToApp();
}

// ==========================================
// KONTROL IKLAN WYNG UNTUK ADMIN
// ==========================================
window.setAdsDisabled = function(disabled) {
  try {
    if (disabled) localStorage.setItem('kuchayy_disable_ads', '1');
    else localStorage.removeItem('kuchayy_disable_ads');
  } catch (e) {}
  window.location.reload();
};

(function initAdminAdControlBox() {
  const params = new URLSearchParams(window.location.search);
  const page = (params.get('page') || '').toLowerCase();
  if (page !== 'admin') return;

  const TITLE_TEXT = 'Kontrol Iklan di Browser Ini (Admin)';
  let observerStarted = false;

  function findBoxes(root) {
    const list = [];
    root.querySelectorAll('div').forEach(div => {
      if (
        div.children.length >= 2 &&
        div.textContent.includes(TITLE_TEXT) &&
        div.querySelector('button')
      ) {
        if (!div.querySelector('form')) list.push(div);
      }
    });
    return list;
  }

  const cleanAndInject = () => {
    const appEl = document.getElementById('app');
    if (!appEl) return;

    const panels = appEl.querySelectorAll('.auth-panel');
    if (!panels.length) return;

    let targetPanel = null;
    panels.forEach(p => {
      if (p.textContent.includes('Tambah Video Baru')) targetPanel = p;
    });
    if (!targetPanel) return;

    const existing = findBoxes(targetPanel);

    if (existing.length > 1) {
      for (let i = 1; i < existing.length; i++) {
        existing[i].remove();
      }
    }

    if (existing.length >= 1) return;

    let disabled = false;
    try {
      disabled = localStorage.getItem('kuchayy_disable_ads') === '1';
    } catch (e) {}

    const box = document.createElement('div');
    box.className = 'adm-ads-control-box';
    box.innerHTML = `
      <div style="font-weight:600; font-size:13px; margin-bottom:6px">
        <i class="fa-solid fa-bullhorn"></i> ${TITLE_TEXT}
      </div>
      <div style="font-size:12px; color:var(--muted); margin-bottom:10px">
        Status: <strong>${disabled ? 'IKLAN DIMATIKAN' : 'IKLAN AKTIF'}</strong>.
        Halaman Admin/Login/Profil selalu bebas iklan. Klik tombol di bawah jika ingin mematikan iklan juga saat membuka Beranda / halaman nonton di browser ini.
      </div>
      ${
        disabled
          ? `<button type="button" class="secondary-btn" onclick="setAdsDisabled(false)">
               <i class="fa-solid fa-toggle-off"></i> Aktifkan Iklan Lagi di Browser Ini
             </button>`
          : `<button type="button" class="secondary-btn" onclick="setAdsDisabled(true)">
               <i class="fa-solid fa-ban"></i> Matikan Iklan di Browser Ini
             </button>`
      }
    `;

    const h1 = targetPanel.querySelector('h1');
    if (h1) h1.after(box);
    else targetPanel.prepend(box);
  };

  cleanAndInject();

  const appEl = document.getElementById('app');
  if (appEl && !observerStarted) {
    observerStarted = true;
    const obs = new MutationObserver(() => cleanAndInject());
    obs.observe(appEl, { childList: true, subtree: true });
  }
  setTimeout(cleanAndInject, 500);
  setTimeout(cleanAndInject, 1500);
})();

// ==========================================
// ENHANCER ADMIN PANEL
// ==========================================
(function initAdminUIEnhancer() {
  const params = new URLSearchParams(window.location.search);
  const page = (params.get('page') || '').toLowerCase();
  if (page !== 'admin') return;

  const LABEL_ICONS = [
    { match: /judul/i,          cls: 'adm-ico-title', icon: 'fa-solid fa-film' },
    { match: /kategori/i,       cls: 'adm-ico-cat',   icon: 'fa-solid fa-folder-open' },
    { match: /durasi/i,         cls: 'adm-ico-dur',   icon: 'fa-solid fa-clock' },
    { match: /embed/i,          cls: 'adm-ico-embed', icon: 'fa-solid fa-link' },
    { match: /thumbnail/i,      cls: 'adm-ico-thumb', icon: 'fa-solid fa-image' },
    { match: /tayangan|views/i, cls: 'adm-ico-views', icon: 'fa-solid fa-eye' },
    { match: /suka|likes/i,     cls: 'adm-ico-likes', icon: 'fa-solid fa-heart' },
    { match: /deskripsi|tag/i,  cls: 'adm-ico-desc',  icon: 'fa-solid fa-tags' }
  ];

  function enhanceLabels() {
    document.querySelectorAll('#adminVideoForm .auth-field label').forEach(label => {
      if (label.querySelector('.adm-label-ico')) return;
      const found = LABEL_ICONS.find(x => x.match.test(label.textContent || ''));
      if (!found) return;
      const span = document.createElement('span');
      span.className = 'adm-label-ico ' + found.cls;
      span.innerHTML = `<i class="${found.icon}"></i>`;
      label.prepend(span);
    });
  }

  function enhanceButtons() {
    document.querySelectorAll('button[onclick*="handleUploadThumb"]').forEach(b => b.classList.add('adm-btn-upload'));
    document.querySelectorAll('button[onclick*="handleRandomMetrics"]').forEach(b => b.classList.add('adm-btn-random'));
    document.querySelectorAll('button[onclick*="handleTriggerShare"]').forEach(b => b.classList.add('adm-btn-share'));
  }

  function enhanceAdBox() {
    document.querySelectorAll('.adm-ads-control-box').forEach(box => {
      const statusEl = box.querySelector('strong');
      if (statusEl && !statusEl.classList.contains('adm-ads-status-badge')) {
        statusEl.classList.add('adm-ads-status-badge');
        statusEl.classList.add(/DIMATIKAN/i.test(statusEl.textContent) ? 'adm-ads-status-off' : 'adm-ads-status-on');
      }
    });
  }

  function runAll() {
    enhanceLabels();
    enhanceButtons();
    enhanceAdBox();
  }

  runAll();
  const appEl = document.getElementById('app');
  if (appEl) {
    new MutationObserver(() => runAll()).observe(appEl, { childList: true, subtree: true });
  }
  setTimeout(runAll, 500);
  setTimeout(runAll, 1500);
})();

// ==========================================
// ADMIN: CLICK SOUND
// ==========================================
(function initAdminParticlesAndSound() {
  const params = new URLSearchParams(window.location.search);
  const page = (params.get('page') || '').toLowerCase();
  if (page !== 'admin') return;

  document.body.classList.add('admin-page');

  const SOUND_KEY = 'kuchayy_admin_sound';
  let soundEnabled = true;
  try { soundEnabled = localStorage.getItem(SOUND_KEY) !== '0'; } catch (e) {}

  let audioCtx = null;
  function ensureAudioCtx() {
    if (!audioCtx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      } catch (e) { return null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(type) {
    if (!soundEnabled) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const osc2 = ac.createOscillator();
      const gain2 = ac.createGain();
      osc.connect(gain); gain.connect(ac.destination);
      osc2.connect(gain2); gain2.connect(ac.destination);

      let f1, f2, dur, wtype;
      switch (type) {
        case 'submit':    f1 = 523.25; f2 = 783.99; dur = 0.12; wtype = 'triangle'; break;
        case 'danger':    f1 = 220;    f2 = 165;    dur = 0.15; wtype = 'sawtooth'; break;
        case 'random':    f1 = 1200;   f2 = 900;    dur = 0.05; wtype = 'square';   break;
        case 'primary':   f1 = 740;    f2 = 550;    dur = 0.08; wtype = 'triangle'; break;
        case 'secondary': f1 = 620;    f2 = 480;    dur = 0.07; wtype = 'sine';     break;
        default:          f1 = 880;    f2 = 660;    dur = 0.06; wtype = 'sine';
      }

      osc.type = wtype;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.start(now); osc.stop(now + dur + 0.03);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(f1 * 2, now);
      osc2.frequency.exponentialRampToValueAtTime(f2 * 2, now + dur);
      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.exponentialRampToValueAtTime(0.025, now + 0.005);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc2.start(now); osc2.stop(now + dur + 0.03);
    } catch (e) {}
  }

  function classifyButton(btn) {
    if (btn.id === 'admSubmitBtn') return 'submit';
    if (btn.classList.contains('danger-btn')) return 'danger';
    if (btn.classList.contains('adm-btn-random')) return 'random';
    if (btn.classList.contains('adm-btn-meta') ||
        btn.classList.contains('adm-btn-upload') ||
        btn.classList.contains('adm-btn-share')) return 'primary';
    if (btn.classList.contains('primary-btn')) return 'primary';
    if (btn.classList.contains('secondary-btn')) return 'secondary';
    return 'default';
  }

  function attachSounds() {
    document.querySelectorAll('button').forEach(btn => {
      if (btn.dataset.sndAttached) return;
      btn.dataset.sndAttached = '1';
      btn.addEventListener('click', () => playTone(classifyButton(btn)), true);
    });
  }
  attachSounds();
  new MutationObserver(attachSounds).observe(document.body, { childList: true, subtree: true });

  const toggle = document.createElement('button');
  toggle.id = 'adminSoundToggle';
  toggle.type = 'button';
  toggle.title = soundEnabled ? 'Matikan suara klik' : 'Nyalakan suara klik';
  toggle.innerHTML = soundEnabled
    ? '<i class="fa-solid fa-volume-high"></i>'
    : '<i class="fa-solid fa-volume-xmark"></i>';
  if (!soundEnabled) toggle.classList.add('muted');

  toggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0'); } catch (e) {}
    toggle.innerHTML = soundEnabled
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';
    toggle.classList.toggle('muted', !soundEnabled);
    toggle.title = soundEnabled ? 'Matikan suara klik' : 'Nyalakan suara klik';
    if (soundEnabled) playTone('default');
  });

  document.body.appendChild(toggle);
})();

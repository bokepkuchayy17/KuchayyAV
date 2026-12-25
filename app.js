// ==========================================
// KONFIGURASI
// ==========================================
const AD_LINK = "https://uplcm.com/4/12475694";
const AD_LINK_2 = "https://uplcm.com/4/12475706"; 
const BANNER_IMG_URL = "https://ik.imagekit.io/7cynulshf/ID_ID_C1_EXT_C2_T1_PROMO_RISK_T2_PERFORMANCE_D-3-3_STATIC_1200x627.jpg?updatedAt=1793724154994"; 
const BANNER_AD_LINK = "https://one.toexness.com/a/2sjqpm8yx0"; 
const TUTORIAL_URL = "https://drive.google.com/file/d/1tGCWGwKOU17woCy6a_i0dwQv8eIkWHn4/view?usp=drivesdk"; 

// ==========================================
// DATA VIDEO
// ==========================================
const videos = [
 {
    id: "vid-2", title: "Delia Tiktoker Blunder ngewe sama pacar",
    thumbnail: "https://ik.imagekit.io/7cynulshf/Thumbnail%20KuchayyAV/M3ZyL2tzTFUrOG1iNmVEOXdOeGtzTjZjYkxFMTBKUnRJVUZWUzZCbTB0OHh6djA5TGFoeU5WVk5wM0M5OFVpMDo6Ex3m4zpaPp0zxyeZab3X+Q==.jpeg", 
    duration: "4:65", views: 9754, likes: 764,
    category: "Lokal", description: "abg, skandal, terbaru, viral, bocil, tocil, hyper, keenakan, pacar, mulus, meki pink, cantik, tobrut, ngentod pacar, ngewe pacar, tocil hyper, keenakan bngett, sange parah, cewek colmek, coolmex. KESUSAHAN MENONTON VIDEO? KLIK KOLOM TUTORIAL NONTON DIBAWAH!! ",
    embedUrl: "https://tv1.indoav.app/e/exFSHcNkDijG"
  },        
  {
    id: "vid-1", title: "Jenny Ngewe di rekam sama Suaminya",
    thumbnail: "https://ik.imagekit.io/7cynulshf/Thumbnail%20KuchayyAV/aHNCbHZKS0R1QkIvcXU1V0xtY2ZNQmxLZ0tEWDNkcldoTzVIUGpVWkE0YXhvUWlBK241TVNxOHJKNnhYRzVGWDo6Ex3m4zpaPp0zxyeZab3X+Q==.jpeg", 
    duration: "22:34", views: 145, likes: 30,
    category: "Lokal", description: "abg, skandal, terbaru, viral, bocil, tocil, hyper, keenakan, pacar, mulus, meki pink, cantik, tobrut, ngentod pacar, ngewe pacar, tocil hyper, keenakan bngett, sange parah, cewek colmek, coolmex. KESUSAHAN MENONTON VIDEO? KLIK KOLOM TUTORIAL NONTON DIBAWAH!! ",
    embedUrl: "https://tv1.indoav.app/e/KWkaJMlftROw"
  }
];
// Pastikan Anda menempelkan semua data video Anda di atas. 
// Jika Anda lupa, silakan copy ulang array videos dari file app.js Anda yang lama.

// ==========================================
// STATE & INISIALISASI
// ==========================================
const ITEMS_PER_PAGE = 12;
const appContainer = document.getElementById('app');
let currentSearch = '';
let currentSort = 'trending';
let currentCategory = '';
let hasClickedAdHome = false; 
let viewMode = localStorage.getItem('viewMode') || 'grid'; // 🆕 Simpan pilihan tampilan

// ==========================================
// FUNGSI BANTUAN DASAR
// ==========================================
function formatNumber(num) { return new Intl.NumberFormat('id-ID').format(num); }
function parseDurationToSeconds(duration) {
  const parts = duration.split(':').map(Number);
  return parts.length === 2 ? parts[0] * 60 + parts[1] : (parts[0] || 0) * 60;
}
function getUniqueCategories() { return [...new Set(videos.map(v => v.category).filter(Boolean))]; }
// 🆕 FUNGSI UNTUK MEMBUAT TAG PENCARIAN DARI DESKRIPSI
function generateTags(description) {
    if (!description) return 'Tidak ada deskripsi.';
    
    // Pisahkan berdasarkan koma
    let tags = description.split(',').map(t => t.trim());
    
    // Filter: buang teks yang terlalu panjang (seperti kalimat "KESUSAHAN MENONTON...") dan pastikan tidak kosong
    tags = tags.filter(t => t.length > 0 && t.length < 25);
    
    let html = '<div class="video-tags">';
    tags.forEach(tag => {
        html += `<a href="?q=${encodeURIComponent(tag)}" class="video-tag">#${tag}</a>`;
    });
    html += '</div>';
    return html;
}

// ==========================================
// 🆕 FITUR 1: RIWAYAT TONTONAN (WATCH HISTORY)
// ==========================================
function saveToHistory(videoId) {
  try {
    let history = JSON.parse(localStorage.getItem('watchHistory') || '[]');
    history = history.filter(id => id !== videoId); // Hapus jika sudah ada
    history.unshift(videoId); // Taruh di paling depan
    history = history.slice(0, 10); // Batasi maksimal 10 video
    localStorage.setItem('watchHistory', JSON.stringify(history));
  } catch (e) { console.error(e); }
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
        html += `<a href="?page=watch&id=${video.id}" class="history-item" onclick="handleVideoClick(event, '${video.id}')">
          <img src="${video.thumbnail}" alt="${video.title}">
          <span>${video.title}</span>
        </a>`;
      }
    });
    html += `</div></div>`;
    return html;
  } catch (e) { return ''; }
}

// ==========================================
// 🆕 FITUR 2: KOLOM KOMENTAR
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
    const initial = c.name.charAt(0).toUpperCase();
    const dateStr = new Date(c.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    return `
      <div class="comment-item">
        <div class="comment-avatar">${initial}</div>
        <div class="comment-content">
          <div class="comment-header">
            <span class="comment-name">${c.name}</span>
            <span class="comment-date">${dateStr}</span>
          </div>
          <p class="comment-text">${c.text}</p>
        </div>
      </div>
    `;
  }).join('');
}

function handleSubmitComment(event, videoId) {
  event.preventDefault();
  const nameInput = document.getElementById('commentName');
  const textInput = document.getElementById('commentText');
  
  const name = nameInput.value.trim() || 'Anonim';
  const text = textInput.value.trim();
  if (!text) return;

  const comments = getComments(videoId);
  comments.unshift({ name: name, text: text, date: new Date().toISOString() });
  localStorage.setItem('comments_' + videoId, JSON.stringify(comments));
  
  textInput.value = '';
  showToast('Komentar berhasil dikirim!');
  renderComments(videoId);
}

// ==========================================
// 🆕 FITUR 3: PENCARIAN REAL-TIME (AUTOCOMPLETE)
// ==========================================
function initAutocomplete() {
  const searchInput = document.getElementById('searchInput');
  const suggestionsBox = document.getElementById('searchSuggestions');
  if (!searchInput || !suggestionsBox) return;

  searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase().trim();
    suggestionsBox.innerHTML = '';
    
    if (query.length < 2) { suggestionsBox.classList.remove('active'); return; }
    
    const matches = videos.filter(v => v.title.toLowerCase().includes(query)).slice(0, 5);
    
    if (matches.length > 0) {
      matches.forEach(video => {
        const a = document.createElement('a');
        a.href = `?page=watch&id=${video.id}`;
        a.innerHTML = `<i class="fa-solid fa-magnifying-glass" style="font-size:10px;margin-right:8px"></i> ${video.title}`;
        a.onclick = (e) => { e.preventDefault(); window.location.href = a.href; };
        suggestionsBox.appendChild(a);
      });
      suggestionsBox.classList.add('active');
    } else {
      suggestionsBox.classList.remove('active');
    }
  });

  // Sembunyikan saat klik di luar
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
      suggestionsBox.classList.remove('active');
    }
  });
}

// ==========================================
// 🆕 FITUR 4: STICKY BOTTOM BANNER
// ==========================================
function initStickyBanner() {
  const banner = document.getElementById('stickyBottomAd');
  const closeBtn = document.getElementById('closeStickyAd');
  if (!banner || !closeBtn) return;

  if (sessionStorage.getItem('stickyAdClosed') === 'true') {
    banner.classList.add('hidden');
    return;
  }

  closeBtn.addEventListener('click', () => {
    banner.classList.add('hidden');
    sessionStorage.setItem('stickyAdClosed', 'true');
    // Sesuaikan tombol scroll to top
    const scrollBtn = document.getElementById('scrollTopBtn');
    if (scrollBtn) scrollBtn.style.bottom = '30px';
  });
}

// ==========================================
// FUNGSI LIKE & TEMA
// ==========================================
function getLikedVideos() { try { return JSON.parse(localStorage.getItem('likedVideos') || '[]'); } catch (e) { return []; } }
function isLiked(videoId) { return getLikedVideos().includes(videoId); }
function getDisplayLikes(video) { return video.likes + (isLiked(video.id) ? 1 : 0); }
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
  btn.classList.toggle('liked', nowLiked);
  btn.innerHTML = `<i class="${nowLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${nowLiked ? 'Disukai' : 'Suka'}`;
  const statLine = document.querySelector('.stat-line');
  if (statLine) statLine.innerHTML = `<i class="fa-regular fa-eye"></i> ${formatNumber(video.views)} tayangan &bull; <i class="fa-solid fa-heart" style="color:var(--muted)"></i> ${formatNumber(getDisplayLikes(video))} suka`;
}

// TOAST, SHARE, DLL
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#4ade80"></i> <span>${msg}</span>`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

async function handleShare(videoId) {
  const video = videos.find(v => v.id === videoId);
  if (!video) return;
  const shareUrl = `https://kuchayyav.web.id/${video.id}.html`; // Ubah ke domain baru
  if (navigator.share) {
    try { await navigator.share({ title: video.title, text: `Tonton "${video.title}" di Kuchayy AV`, url: shareUrl }); return; } catch (e) {}
  }
  try { await navigator.clipboard.writeText(shareUrl); showToast('Link berhasil disalin!'); } catch (e) { prompt('Salin link ini:', shareUrl); }
}

function handleDownloadClick() { window.open(AD_LINK_2 || AD_LINK, '_blank'); showToast('Mempersiapkan link download...'); }

function initScrollToTop() {
  const btn = document.getElementById('scrollTopBtn');
  if (!btn) return;
  window.addEventListener('scroll', () => { if (window.scrollY > 300) btn.classList.add('show'); else btn.classList.remove('show'); });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;
  if (localStorage.getItem('theme') === 'light') { document.body.classList.add('light'); themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>'; } 
  else { themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>'; }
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
  btn.addEventListener('click', () => links.classList.toggle('open'));
}

function initCategoryMenu() {
  const menu = document.getElementById('categoryMenu');
  if (!menu) return;
  const cats = getUniqueCategories();
  let html = `<a href="?sort=${currentSort}" ${!currentCategory ? 'style="font-weight:bold;color:var(--text)"' : ''}><i class="fa-solid fa-layer-group" style="margin-right:8px"></i> Semua Kategori</a>`;
  cats.forEach(cat => {
    const isActive = currentCategory === cat;
    html += `<a href="?sort=${currentSort}&cat=${encodeURIComponent(cat)}" ${isActive ? 'style="font-weight:bold;color:var(--text)"' : ''}><i class="fa-solid fa-folder" style="margin-right:8px"></i> ${cat}</a>`;
  });
  menu.innerHTML = html;
}

// LOGIKA IKLAN
function handleVideoClick(event, videoId) {
  event.preventDefault();
  if (!hasClickedAdHome) {
    hasClickedAdHome = true;
    window.open(AD_LINK, '_blank');
    alert("Terima kasih telah mendukung kami! Silakan klik video sekali lagi untuk mulai menonton.");
  } else { window.location.href = `?page=watch&id=${videoId}`; }
}

function handlePlayClick(videoId) {
  const hasPaidPlayAd = sessionStorage.getItem(`paid_play_ad_${videoId}`);
  if (!hasPaidPlayAd) {
    sessionStorage.setItem(`paid_play_ad_${videoId}`, 'true');
    window.open(AD_LINK, '_blank');
    alert("Terima kasih! Silakan klik tombol Putar sekali lagi untuk memutar video.");
  } else {
    const iframe = document.getElementById('videoIframe');
    iframe.src = iframe.getAttribute('data-src');
    document.getElementById('videoOverlay').style.display = 'none';
    const video = videos.find(v => v.id === videoId);
    if (video) {
      video.views += 1; // Sederhanakan increment
      saveToHistory(videoId); // 🆕 Simpan ke riwayat
    }
  }
}

function handleRelatedVideoClick(event, videoId) {
  event.preventDefault();
  let clickCount = parseInt(sessionStorage.getItem('relatedAdClicks') || '0');
  if (clickCount < 2) {
    clickCount++;
    sessionStorage.setItem('relatedAdClicks', clickCount);
    window.open(AD_LINK, '_blank');
    if (clickCount === 1) alert("Terima kasih! Silakan klik video terkait sekali lagi.");
    else alert("Satu langkah lagi! Silakan klik video terkait untuk langsung menonton.");
  } else { window.location.href = `?page=watch&id=${videoId}`; }
}

// ==========================================
// RENDER FUNCTIONS
// ==========================================
function getProcessedVideos() {
  let result = [...videos];
    if (currentSearch && currentSearch.trim()) {
    const q = currentSearch.toLowerCase().trim();
    // 🆕 Ditambahkan v.description.toLowerCase().includes(q)
    result = result.filter(v => v.title.toLowerCase().includes(q) || v.description.toLowerCase().includes(q)); 
  }
  if (currentCategory) result = result.filter(v => v.category === currentCategory);
    switch (currentSort) {
    case 'latest': 
      // 🆕 Mengurutkan berdasarkan ID angka dari terbesar ke terkecil (vid-80 -> vid-1)
      result.sort((a, b) => {
        const numA = parseInt(a.id.replace('vid-', ''));
        const numB = parseInt(b.id.replace('vid-', ''));
        return numB - numA;
      });
      break;
    case 'views': 
      result.sort((a, b) => b.views - a.views); 
      break;
    case 'likes': 
      result.sort((a, b) => getDisplayLikes(b) - getDisplayLikes(a)); 
      break;
    case 'duration': 
      result.sort((a, b) => parseDurationToSeconds(b.duration) - parseDurationToSeconds(a.duration)); 
      break;
    case 'random': 
      result.sort(() => Math.random() - 0.5); 
      break;
    case 'trending':
      // 🆕 Trending diurutkan berdasarkan jumlah views terbanyak
      result.sort((a, b) => b.views - a.views);
      break;
    default: 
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
  
  // 🆕 TAMPILKAN RIWAYAT TONTONAN DI HALAMAN UTAMA
  if (page === 1 && !currentSearch && !currentCategory) {
    gridHTML += renderHistory();
  }

  if (currentSearch || currentCategory) {
    let title = '';
    if (currentSearch) title += `Hasil untuk "<strong>${currentSearch}</strong>" `;
    if (currentCategory) title += `di Kategori "<strong>${currentCategory}</strong>" `;
    gridHTML += `<div class="section-heading" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><span>${title} — ${processedVideos.length} video</span><a href="?sort=${currentSort}" style="font-size:13px;color:var(--muted);text-decoration:underline">✕ Reset Filter</a></div>`;
  }
  
    // 🆕 TOMBOL TOGGLE TAMPILAN
  gridHTML += `
    <div class="view-toggle">
      <button class="view-btn ${viewMode === 'grid' ? 'active' : ''}" onclick="changeViewMode('grid')" title="Tampilan Grid">
        <i class="fa-solid fa-table-cells"></i>
      </button>
      <button class="view-btn ${viewMode === 'list' ? 'active' : ''}" onclick="changeViewMode('list')" title="Tampilan List">
        <i class="fa-solid fa-list"></i>
      </button>
    </div>
  `;

  // 🆕 TAMBAHKAN H1 UNTUK SEO
  gridHTML += `<h1 class="page-main-title">Streaming Bokep Viral Gratis Terbaru - KuchayyAV</h1>`;

  gridHTML += `<div class="video-grid ${viewMode === 'list' ? 'list-view' : ''}">`;
  currentVideos.forEach(video => {
    const liked = isLiked(video.id);
    gridHTML += `
      <article class="video-card">
        <a href="?page=watch&id=${video.id}" class="thumb-link" onclick="handleVideoClick(event, '${video.id}')">
          <img src="${video.thumbnail}" alt="${video.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x225?text=No+Thumbnail'">
          <span class="duration-pill">${video.duration}</span>
        </a>
        <div class="card-body">
          <a href="?page=watch&id=${video.id}" class="video-title" onclick="handleVideoClick(event, '${video.id}')">${video.title}</a>
          <div class="card-meta">
            <div class="meta-left">
              <span><i class="fa-regular fa-eye"></i> ${formatNumber(video.views)}</span>
              <button class="like-inline ${liked ? 'liked' : ''}" onclick="handleLikeClick(event, '${video.id}')">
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
    const prevAction = page > 1 ? `window.open(AD_LINK_2 || AD_LINK, '_blank'); changePage(${page - 1})` : '';
    paginationHTML += `<button class="page-btn" ${page === 1 ? 'disabled' : ''} onclick="${prevAction}"><i class="fa-solid fa-chevron-left"></i></button>`;
    for (let i = 1; i <= totalPages; i++) {
      const clickAction = i !== page ? `window.open(AD_LINK_2 || AD_LINK, '_blank'); changePage(${i})` : `changePage(${i})`;
      paginationHTML += `<button class="page-btn ${i === page ? 'active' : ''}" onclick="${clickAction}">${i}</button>`;
    }
    const nextAction = page < totalPages ? `window.open(AD_LINK_2 || AD_LINK, '_blank'); changePage(${page + 1})` : '';
    paginationHTML += `<button class="page-btn" ${page === totalPages ? 'disabled' : ''} onclick="${nextAction}"><i class="fa-solid fa-chevron-right"></i></button>`;
    paginationHTML += `</div>`;
  }

  let bannerHTML = `
    <div class="banner-ad-container">
      <span class="ad-label">Iklan</span>
      <a href="${BANNER_AD_LINK}" target="_blank" rel="noopener noreferrer">
        <img src="${BANNER_IMG_URL}" alt="Sponsor Banner" loading="lazy">
      </a>
    </div>`;

  appContainer.innerHTML = gridHTML + paginationHTML + bannerHTML;
}

function renderWatchPage(videoId) {
  const video = videos.find(v => v.id === videoId);
  if (!video) { appContainer.innerHTML = `<div class="empty-state">Video tidak ditemukan.</div>`; return; }
  const liked = isLiked(video.id);
  let related = videos.filter(v => v.id !== videoId);
  if (video.category) related.sort((a, b) => (b.category === video.category ? 1 : 0) - (a.category === video.category ? 1 : 0));
  related = related.slice(0, 12);

  appContainer.innerHTML = `
    <div class="page-shell">
      <div class="detail-layout">
        <div>
          <div style="position: relative; width: 100%; aspect-ratio: 16/9; border-radius: 9px; overflow: hidden; background: #000;">
            <iframe id="videoIframe" class="player" data-src="${video.embedUrl}" title="${video.title}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe>
            <div id="videoOverlay" onclick="handlePlayClick('${video.id}')" style="position: absolute; inset: 0; background: url('${video.thumbnail}') center/cover; display: grid; place-items: center; cursor: pointer; z-index: 10;">
              <div style="background: rgba(0,0,0,0.7); padding: 12px 24px; border-radius: 8px; font-weight: bold; color: #fff; display: flex; align-items: center; gap: 10px; font-size: 16px;"><i class="fa-solid fa-circle-play" style="font-size: 28px;"></i> Putar Video</div>
            </div>
          </div>
          <div class="video-error-notice"><i class="fa-solid fa-triangle-exclamation"></i> <span>Jika video tidak bisa terputar, silakan ikuti petunjuknya <a href="${TUTORIAL_URL}" target="_blank">di sini</a>.</span></div>
          <h1 class="detail-title">${video.title}</h1>
          <div>${video.category ? `<span class="badge"><i class="fa-solid fa-folder" style="margin-right:4px"></i> ${video.category}</span>` : ''}</div>
          <!-- 🆕 MENGGUNAKAN FUNGSI GENERATE TAGS -->
          ${generateTags(video.description)}
          <div class="stat-line"><i class="fa-regular fa-eye"></i> ${formatNumber(video.views)} tayangan &bull; <i class="fa-solid fa-heart" style="color:var(--muted)"></i> ${formatNumber(getDisplayLikes(video))} suka</div>
          
          <div class="detail-actions">
            <button class="primary-btn ${liked ? 'liked' : ''}" id="likeBtn" onclick="handleWatchLike('${video.id}')"><i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${liked ? 'Disukai' : 'Suka'}</button>
            <button class="secondary-btn" onclick="handleShare('${video.id}')"><i class="fa-solid fa-share-nodes"></i> Bagikan</button>
            <button class="secondary-btn" style="background:#1e1e1e;border-color:#333;color:#fff" onclick="handleDownloadClick()"><i class="fa-solid fa-download"></i> Download</button>
            <a href="${TUTORIAL_URL}" target="_blank" class="secondary-btn" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center;"><i class="fa-solid fa-circle-question"></i> Tutorial Nonton</a>
            <a href="index.html" class="secondary-btn" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center; flex: 1 1 100%; margin-top: 10px;"><i class="fa-solid fa-house"></i> Kembali ke Beranda</a>
          </div>

          <!-- 🆕 KOLOM KOMENTAR -->
          <div class="comments-section">
            <h3 class="section-heading" style="margin-top:0"><i class="fa-regular fa-comments"></i> Komentar (<span id="commentCount">0</span>)</h3>
            <form class="comment-form" onsubmit="handleSubmitComment(event, '${video.id}')">
              <input type="text" id="commentName" placeholder="Nama Anda (opsional)" maxlength="30">
              <textarea id="commentText" placeholder="Tulis komentar Anda di sini..." required maxlength="500"></textarea>
              <button type="submit" class="primary-btn"><i class="fa-solid fa-paper-plane"></i> Kirim</button>
            </form>
            <div id="commentList" class="comment-list"></div>
          </div>
          <!-- AKHIR KOLOM KOMENTAR -->
          
        </div>
        <div class="related-grid">
          <h3 class="section-heading" style="margin-top:0">Video Terkait</h3>
          ${related.map(rel => `
            <a href="?page=watch&id=${rel.id}" class="related-item" onclick="handleRelatedVideoClick(event, '${rel.id}')">
              <img src="${rel.thumbnail}" alt="${rel.title}" onerror="this.src='https://via.placeholder.com/115x65?text=No+Img'">
              <div><div style="font-size:13px; font-weight:500; line-height:1.3; margin-bottom:4px">${rel.title}</div><div style="font-size:11px; color:var(--muted)"><i class="fa-regular fa-eye"></i> ${formatNumber(rel.views)} tayangan</div></div>
            </a>
          `).join('')}
        </div>
      </div>
    </div>`;
    
    renderComments(video.id); // Render komentar setelah HTML selesai
}

// RENDER HALAMAN STATIS
function renderStaticPage(pageName) {
  const page = staticPages[pageName];
  if (!page) {
    appContainer.innerHTML = `<div class="page-shell"><div class="text-panel" style="text-align:center;padding:60px 20px"><h1 style="font-size:60px;margin:0;color:var(--muted)"><i class="fa-solid fa-ghost"></i> 404</h1><h2 class="page-title" style="margin:10px 0 20px">Halaman Tidak Ditemukan</h2><p class="muted">Maaf, halaman yang Anda cari tidak tersedia.</p><p style="margin-top:25px"><a href="?sort=trending" class="primary-btn" style="display:inline-block;text-decoration:none;padding:11px 24px"><i class="fa-solid fa-house"></i> Kembali ke Beranda</a></p></div></div>`;
    return;
  }
  appContainer.innerHTML = `<div class="page-shell"><div class="text-panel"><h1 class="page-title">${page.title}</h1><div style="line-height:1.8;color:var(--text)">${page.content}</div><p style="margin-top:30px;padding-top:20px;border-top:1px solid var(--line)"><a href="?sort=trending" style="color:var(--muted);text-decoration:underline"><i class="fa-solid fa-arrow-left"></i> Kembali ke Beranda</a></p></div></div>`;
}

// ==========================================
// ROUTER & INISIALISASI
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
  initAutocomplete();   // 🆕 Panggil Autocomplete
  initStickyBanner();   // 🆕 Panggil Sticky Banner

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
  
  // 🆕 Tambahkan setTimeout untuk memberi waktu Skeleton terlihat
  setTimeout(() => {
    if (pageParam === 'watch' && idParam) {
      renderWatchPage(idParam);
      if (subnav) subnav.style.display = 'none';
    } else if (pageParam === 'login' || pageParam === 'register' || pageParam === 'profile' || pageParam === 'upload') {
      renderComingSoon(pageParam);
      if (subnav) subnav.style.display = 'none';
    } else if (pageParam) {
      renderStaticPage(pageParam);
      if (subnav) subnav.style.display = 'none';
    } else {
      renderHome(1);
    }
  }, 500); // Jeda 500ms (setengah detik)
}

window.changePage = function(page) {
  renderHome(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 🆕 Fungsi untuk mengubah mode tampilan
window.changeViewMode = function(mode) {
  viewMode = mode;
  localStorage.setItem('viewMode', mode); // Simpan pilihan
  renderHome(1); // Render ulang halaman
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

document.addEventListener('DOMContentLoaded', initApp);

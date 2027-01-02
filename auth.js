// auth.js — Auth + Firestore KuchayyAV (tanpa Storage) + Statistik + Komentar Global + Views/Likes + Edit Video
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithPopup, signInWithRedirect,
  GoogleAuthProvider, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, updateProfile, signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore, collection, doc, setDoc, getDocs, getDoc,
  deleteDoc, query, orderBy, serverTimestamp, increment, limit,
  runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAwiYbBWDDHEOwVSwVMVsDxm65VlxUghs0",
  authDomain: "kuchayyav.firebaseapp.com",
  projectId: "kuchayyav",
  storageBucket: "kuchayyav.firebasestorage.app",
  messagingSenderId: "65705049774",
  appId: "1:65705049774:web:971964867738275f9d373f",
  measurementId: "G-ZSXHDFBM1E"
};

const ADMIN_EMAILS = [
  "fadhilhidayat171717@gmail.com",
  "gamingpro88888@gmail.com"
];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

let currentUser = null;
const listeners = new Set();

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  listeners.forEach(fn => {
    try { fn(user); } catch (e) {}
  });
});

function onChange(fn) {
  listeners.add(fn);
  fn(currentUser);
  return () => listeners.delete(fn);
}

async function loginGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (e) {
    if (
      e?.code === 'auth/popup-blocked' ||
      e?.code === 'auth/operation-not-supported-in-this-environment' ||
      e?.code === 'auth/cancelled-popup-request'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw e;
  }
}

async function loginEmail(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

async function registerEmail(email, password, displayName) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) await updateProfile(result.user, { displayName });
  return result.user;
}

async function logout() {
  await signOut(auth);
}

function getUser() {
  return currentUser;
}

function isAdmin(user = currentUser) {
  if (!user || !user.email) return false;
  return ADMIN_EMAILS.map(e => e.toLowerCase()).includes(user.email.toLowerCase());
}

// ==========================================
// DETEKSI KUOTA FIRESTORE HABIS
// ==========================================
function isFirestoreQuotaError(e) {
  if (!e) return false;
  const code = String(e.code || '').toLowerCase();
  const msg = String(e.message || '').toLowerCase();
  const status = e.status || e.statusCode;
  return (
    code === 'resource-exhausted' ||
    code === '8' ||
    status === 429 ||
    msg.includes('quota') ||
    msg.includes('resource exhausted') ||
    msg.includes('resource-exhausted') ||
    msg.includes('too many requests')
  );
}

function markQuotaExceeded(e) {
  if (!isFirestoreQuotaError(e)) return;
  try {
    window.__KDB_QUOTA_EXHAUSTED__ = true;
    window.dispatchEvent(new CustomEvent('k-db-quota-exceeded', {
      detail: { message: e?.message || 'Kuota Firestore habis' }
    }));
  } catch (err) {}
}

// ===== FIRESTORE: VIDEO =====
async function loadVideos() {
  try {
    const q = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    const snap = await Promise.race([
      getDocs(q),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 6000))
    ]);
    const list = [];
    snap.forEach(docSnap => {
      const data = docSnap.data();
      list.push({
        id: docSnap.id,
        title: data.title || "Tanpa Judul",
        thumbnail: data.thumbnail || "",
        duration: data.duration || "0:00",
        views: data.views || 0,
        likes: data.likes || 0,
        commentsCount: data.commentsCount || 0,
        category: data.category || "Lokal",
        description: data.description || "",
        embedUrl: data.embedUrl || "",
        createdAt: data.createdAt || null
      });
    });
    return list;
  } catch (e) {
    console.warn("Gagal load videos:", e);
    markQuotaExceeded(e);
    return [];
  }
}

async function addVideo(data) {
  try {
    const id = data.id || `vid-${Date.now()}`;
    await setDoc(doc(db, "videos", id), {
      ...data,
      id,
      commentsCount: 0,
      createdAt: serverTimestamp()
    });
    return id;
  } catch (e) {
    markQuotaExceeded(e);
    throw e;
  }
}

async function updateVideo(videoId, data) {
  try {
    if (!videoId) throw new Error('Video ID wajib diisi.');
    const clean = {};
    const allowed = ['title','thumbnail','duration','category','description','embedUrl','views','likes','commentsCount'];
    allowed.forEach(k => {
      if (data[k] !== undefined) clean[k] = data[k];
    });
    clean.updatedAt = serverTimestamp();
    await setDoc(doc(db, 'videos', videoId), clean, { merge: true });
    return { id: videoId, ...clean };
  } catch (e) {
    markQuotaExceeded(e);
    throw e;
  }
}

async function deleteVideo(videoId) {
  try {
    await deleteDoc(doc(db, "videos", videoId));
  } catch (e) {
    markQuotaExceeded(e);
    throw e;
  }
}

// ===== KOMENTAR GLOBAL (FIRESTORE) =====
async function loadComments(videoId) {
  try {
    const q = query(
      collection(db, "videos", videoId, "comments"),
      orderBy("createdAt", "desc"),
      limit(50)
    );
    const snap = await getDocs(q);
    const list = [];
    snap.forEach(docSnap => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        uid: d.uid || "",
        name: d.name || "Pengguna",
        photoURL: d.photoURL || "",
        text: d.text || "",
        date: d.date || new Date().toISOString()
      });
    });
    return list;
  } catch (e) {
    console.warn("Gagal load komentar:", e);
    markQuotaExceeded(e);
    return [];
  }
}

async function addComment(videoId, text) {
  if (!currentUser) throw new Error("Silakan masuk terlebih dahulu.");
  const cleanText = String(text || "").trim();
  if (!cleanText) throw new Error("Komentar tidak boleh kosong.");
  if (cleanText.length > 500) throw new Error("Komentar maksimal 500 karakter.");

  const displayName = currentUser.displayName || (currentUser.email ? currentUser.email.split("@")[0] : "Pengguna");
  const commentRef = doc(collection(db, "videos", videoId, "comments"));

  const payload = {
    uid: currentUser.uid,
    name: displayName,
    photoURL: currentUser.photoURL || "",
    text: cleanText,
    date: new Date().toISOString(),
    createdAt: serverTimestamp()
  };

  try {
    await setDoc(commentRef, payload);
  } catch (e) {
    markQuotaExceeded(e);
    throw e;
  }

  try {
    await setDoc(doc(db, "videos", videoId), {
      commentsCount: increment(1)
    }, { merge: true });
  } catch (e) {
    markQuotaExceeded(e);
  }

  return { id: commentRef.id, ...payload };
}

async function deleteComment(videoId, commentId) {
  try {
    await deleteDoc(doc(db, "videos", videoId, "comments", commentId));
  } catch (e) {
    markQuotaExceeded(e);
    throw e;
  }
  try {
    await setDoc(doc(db, "videos", videoId), {
      commentsCount: increment(-1)
    }, { merge: true });
  } catch (e) {
    markQuotaExceeded(e);
  }
}

// ===== STATISTIK PENGUNJUNG =====
function getTodayKey() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
  } catch (e) {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}

function detectDevice() {
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 'mobile';
  return 'desktop';
}

async function trackVisit(opts = {}) {
  try {
    const today = getTodayKey();
    const device = detectDevice();
    const pageType = opts.pageType || 'home';
    const isWatch = pageType === 'watch';
    const isHome = pageType === 'home';

    let visitorId = '';
    let isNewVisitor = false;
    try {
      visitorId = localStorage.getItem('kav_visitor_id') || '';
      if (!visitorId) {
        visitorId = 'v_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        localStorage.setItem('kav_visitor_id', visitorId);
        isNewVisitor = true;
      }
    } catch (e) {}

    let isNewToday = false;
    try {
      const dayFlag = 'kav_seen_' + today;
      if (!localStorage.getItem(dayFlag)) {
        localStorage.setItem(dayFlag, '1');
        isNewToday = true;
      }
    } catch (e) {}

    let countryCode = '';
    try {
      const geoRes = await fetch('https://ipapi.co/json/', { cache: 'no-store' });
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        countryCode = (geoData.country_code || '').toUpperCase();
      }
    } catch (e) {}

    const dailyRef = doc(db, 'stats_daily', today);
    const dailyData = {
      date: today,
      views: increment(1),
      updatedAt: serverTimestamp()
    };
    if (isNewToday) dailyData.uniques = increment(1);
    if (isHome) dailyData.homeViews = increment(1);
    if (isWatch) dailyData.watchViews = increment(1);
    dailyData[device] = increment(1);
    await setDoc(dailyRef, dailyData, { merge: true });

    const totalRef = doc(db, 'stats_total', 'global');
    const totalData = {
      views: increment(1),
      updatedAt: serverTimestamp()
    };
    if (isNewVisitor) totalData.uniques = increment(1);
    if (isHome) totalData.homeViews = increment(1);
    if (isWatch) totalData.watchViews = increment(1);
    totalData[device] = increment(1);
    await setDoc(totalRef, totalData, { merge: true });

    if (countryCode) {
      const countryRef = doc(db, 'stats_countries', countryCode);
      const countryData = {
        countryCode,
        views: increment(1),
        updatedAt: serverTimestamp()
      };
      if (isNewVisitor) countryData.uniques = increment(1);
      await setDoc(countryRef, countryData, { merge: true });
    }
  } catch (e) {
    console.warn('trackVisit gagal:', e);
    markQuotaExceeded(e);
  }
}

async function loadStats() {
  try {
    let total = { views: 0, uniques: 0, homeViews: 0, watchViews: 0, mobile: 0, desktop: 0, tablet: 0 };
    try {
      const snap = await getDoc(doc(db, 'stats_total', 'global'));
      if (snap.exists()) {
        const d = snap.data();
        total = {
          views: d.views || 0,
          uniques: d.uniques || 0,
          homeViews: d.homeViews || 0,
          watchViews: d.watchViews || 0,
          mobile: d.mobile || 0,
          desktop: d.desktop || 0,
          tablet: d.tablet || 0
        };
      }
    } catch (e) { markQuotaExceeded(e); }

    let daily = [];
    try {
      const q = query(collection(db, 'stats_daily'), orderBy('date', 'desc'), limit(14));
      const snap = await getDocs(q);
      snap.forEach(ds => {
        const d = ds.data();
        daily.push({
          date: d.date || ds.id,
          views: d.views || 0,
          uniques: d.uniques || 0,
          homeViews: d.homeViews || 0,
          watchViews: d.watchViews || 0,
          mobile: d.mobile || 0,
          desktop: d.desktop || 0,
          tablet: d.tablet || 0
        });
      });
      daily.sort((a, b) => a.date.localeCompare(b.date));
    } catch (e) { markQuotaExceeded(e); }

    const todayKey = getTodayKey();
    const todayDoc = daily.find(x => x.date === todayKey) || { views: 0, uniques: 0 };

    const last7 = daily.slice(-7);
    const views7d = last7.reduce((s, x) => s + x.views, 0);
    const uniques7d = last7.reduce((s, x) => s + x.uniques, 0);

    let countries = [];
    try {
      const q = query(collection(db, 'stats_countries'), orderBy('views', 'desc'), limit(20));
      const snap = await getDocs(q);
      snap.forEach(docSnap => {
        const d = docSnap.data();
        countries.push({
          countryCode: d.countryCode || docSnap.id,
          views: d.views || 0,
          uniques: d.uniques || 0
        });
      });
    } catch (e) { markQuotaExceeded(e); }

    return {
      total,
      today: todayDoc,
      daily,
      views7d,
      uniques7d,
      countries
    };
  } catch (e) {
    console.warn('loadStats gagal:', e);
    markQuotaExceeded(e);
    return {
      total: { views: 0, uniques: 0, homeViews: 0, watchViews: 0, mobile: 0, desktop: 0, tablet: 0 },
      today: { views: 0, uniques: 0 },
      daily: [],
      views7d: 0,
      uniques7d: 0,
      countries: []
    };
  }
}

// ===== PERSISTENSI VIEWS & LIKES =====
async function incrementVideoViews(videoId, videoData = {}) {
  if (!videoId) return;
  const ref = doc(db, 'videos', videoId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (snap.exists()) {
        const cur = snap.data();
        const newViews = (Number(cur.views) || 0) + 1;
        tx.set(ref, { views: newViews, updatedAt: serverTimestamp() }, { merge: true });
      } else {
        const baseViews = Number(videoData.views) || 0;
        tx.set(ref, {
          id: videoId,
          title: videoData.title || 'Tanpa Judul',
          thumbnail: videoData.thumbnail || '',
          duration: videoData.duration || '0:00',
          category: videoData.category || 'Lokal',
          description: videoData.description || '',
          embedUrl: videoData.embedUrl || '',
          views: baseViews + 1,
          likes: Number(videoData.likes) || 0,
          commentsCount: Number(videoData.commentsCount) || 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    });
  } catch (e) {
    console.warn('incrementVideoViews gagal:', e);
    markQuotaExceeded(e);
  }
}

async function toggleVideoLike(videoId, videoData = {}, nowLiked = true) {
  const user = auth.currentUser;
  if (!user) throw new Error('Harus login untuk menyimpan suka.');
  const uid = user.uid;

  const videoRef = doc(db, 'videos', videoId);
  const likeRef = doc(db, 'videos', videoId, 'likes', uid);
  const userLikeRef = doc(db, 'users', uid, 'likedVideos', videoId);

  let finalLikes = Number(videoData.likes) || 0;
  const targetLiked = !!nowLiked;

  try {
    await runTransaction(db, async (tx) => {
      const vSnap = await tx.get(videoRef);
      const likeSnap = await tx.get(likeRef);
      const currentlyLiked = likeSnap.exists();

      if (vSnap.exists()) {
        const curLikes = Number(vSnap.data().likes) || 0;
        let changed = false;

        if (targetLiked && !currentlyLiked) {
          finalLikes = curLikes + 1;
          changed = true;
        } else if (!targetLiked && currentlyLiked) {
          finalLikes = Math.max(0, curLikes - 1);
          changed = true;
        } else {
          finalLikes = curLikes;
        }

        if (changed) {
          tx.set(videoRef, { likes: finalLikes, updatedAt: serverTimestamp() }, { merge: true });
        }
      } else {
        const baseLikes = Number(videoData.likes) || 0;
        if (targetLiked && !currentlyLiked) finalLikes = baseLikes + 1;
        else if (!targetLiked && currentlyLiked) finalLikes = Math.max(0, baseLikes - 1);
        else finalLikes = baseLikes;

        tx.set(videoRef, {
          id: videoId,
          title: videoData.title || 'Tanpa Judul',
          thumbnail: videoData.thumbnail || '',
          duration: videoData.duration || '0:00',
          category: videoData.category || 'Lokal',
          description: videoData.description || '',
          embedUrl: videoData.embedUrl || '',
          views: Number(videoData.views) || 0,
          likes: finalLikes,
          commentsCount: Number(videoData.commentsCount) || 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      if (targetLiked && !currentlyLiked) {
        tx.set(likeRef, { uid, createdAt: serverTimestamp() });
        tx.set(userLikeRef, { videoId, createdAt: serverTimestamp() });
      } else if (!targetLiked && currentlyLiked) {
        tx.delete(likeRef);
        tx.delete(userLikeRef);
      }
    });
  } catch (e) {
    markQuotaExceeded(e);
    throw e;
  }

  return { ok: true, nowLiked: targetLiked, likes: finalLikes };
}

async function loadUserLikes(uid) {
  if (!uid) return [];
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'likedVideos'));
    const ids = [];
    snap.forEach(d => ids.push(d.id));
    return ids;
  } catch (e) {
    console.warn('loadUserLikes gagal:', e);
    markQuotaExceeded(e);
    return [];
  }
}

window.KAuth = {
  onChange, loginGoogle, loginEmail, registerEmail, logout, getUser, isAdmin
};

window.KDB = {
  loadVideos, addVideo, updateVideo, deleteVideo,
  loadComments, addComment, deleteComment,
  trackVisit, loadStats,
  incrementVideoViews, toggleVideoLike, loadUserLikes
};

window.dispatchEvent(new Event('k-auth-ready'));

// auth.js — Auth + Firestore KuchayyAV (tanpa Storage)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithPopup, signInWithRedirect,
  GoogleAuthProvider, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, updateProfile, signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore, collection, doc, setDoc, getDocs,
  deleteDoc, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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

// ===== FIRESTORE: VIDEO =====
async function loadVideos() {
  try {
    const q = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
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
        category: data.category || "Lokal",
        description: data.description || "",
        embedUrl: data.embedUrl || ""
      });
    });
    return list;
  } catch (e) {
    console.warn("Gagal load videos:", e);
    return [];
  }
}

async function addVideo(data) {
  const id = data.id || `vid-${Date.now()}`;
  await setDoc(doc(db, "videos", id), {
    ...data,
    id,
    createdAt: serverTimestamp()
  });
  return id;
}

async function deleteVideo(videoId) {
  await deleteDoc(doc(db, "videos", videoId));
}

window.KAuth = {
  onChange, loginGoogle, loginEmail, registerEmail, logout, getUser, isAdmin
};

window.KDB = {
  loadVideos, addVideo, deleteVideo
};

window.dispatchEvent(new Event('k-auth-ready'));

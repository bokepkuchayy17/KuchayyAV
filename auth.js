// auth.js — Login Firebase untuk KuchayyAV
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithPopup, signInWithRedirect,
  GoogleAuthProvider, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, updateProfile, signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// ⬇️ GANTI BAGIAN INI DENGAN HASIL COPY DARI FIREBASE TADI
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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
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

window.KAuth = {
  onChange, loginGoogle, loginEmail, registerEmail, logout, getUser
};

window.dispatchEvent(new Event('k-auth-ready'));

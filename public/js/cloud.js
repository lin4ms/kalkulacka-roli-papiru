// === Cloudová záloha (Firebase Auth + Firestore) ===
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDgnsbgD0fSH82kAYchv3RR1FnEsIEPF6g',
  authDomain: 'kalkulacka-roli.firebaseapp.com',
  projectId: 'kalkulacka-roli',
  storageBucket: 'kalkulacka-roli.firebasestorage.app',
  messagingSenderId: '654469800630',
  appId: '1:654469800630:web:f2523741663fd10d113c17'
};

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

let currentUser = null;

getRedirectResult(auth).catch((err) => {
  console.warn('Redirect sign-in check:', err?.code || err);
});

export function getCloudUser() {
  return currentUser;
}

export function onCloudAuthChange(cb) {
  return onAuthStateChanged(auth, (user) => {
    currentUser = user || null;
    cb(currentUser);
  });
}

export async function signInCloud() {
  try {
    const result = await signInWithPopup(auth, provider);
    currentUser = result.user;
    return currentUser;
  } catch (err) {
    if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function signOutCloud() {
  await signOut(auth);
  currentUser = null;
}

function sanitizeForFirestore(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && !(typeof v === 'number' && !Number.isFinite(v))) {
      out[k] = v;
    }
  }
  return out;
}

export async function saveLogEntryToCloud(entry) {
  if (!currentUser || !entry || !entry.id) return false;
  const ref = doc(db, 'users', currentUser.uid, 'logs', String(entry.id));
  await setDoc(ref, sanitizeForFirestore(entry));
  return true;
}

export async function deleteLogEntriesFromCloud(entryIds) {
  if (!currentUser || !Array.isArray(entryIds) || entryIds.length === 0) return false;
  const CHUNK = 400;
  for (let i = 0; i < entryIds.length; i += CHUNK) {
    const slice = entryIds.slice(i, i + CHUNK);
    if (slice.length === 1) {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'logs', String(slice[0])));
    } else {
      const batch = writeBatch(db);
      for (const id of slice) {
        batch.delete(doc(db, 'users', currentUser.uid, 'logs', String(id)));
      }
      await batch.commit();
    }
  }
  return true;
}

export async function saveMetaToCloud({ recordSession, customPapers }) {
  if (!currentUser) return false;
  const ref = doc(db, 'users', currentUser.uid, 'meta', 'state');
  await setDoc(ref, {
    recordSession: recordSession || { active: false, start: null, end: null },
    customPapers: Array.isArray(customPapers) ? customPapers : [],
    updatedAt: new Date().toISOString()
  }, { merge: true });
  return true;
}

export async function syncWithCloud(localLogs, localCustomPapers, localSession) {
  if (!currentUser) return null;
  const uid = currentUser.uid;

  // 1. Pull all cloud logs
  const snap = await getDocs(collection(db, 'users', uid, 'logs'));
  const cloudMap = new Map();
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    if (data && data.id && data.timestamp) {
      cloudMap.set(String(data.id), data);
    }
  });

  // 2. Find local-only logs to upload
  const toUpload = [];
  for (const item of localLogs) {
    if (!item || !item.id || !item.timestamp) continue;
    const key = String(item.id);
    if (!cloudMap.has(key)) {
      toUpload.push(item);
      cloudMap.set(key, item);
    }
  }

  // 3. Upload local-only logs in batches
  const CHUNK = 400;
  for (let i = 0; i < toUpload.length; i += CHUNK) {
    const batch = writeBatch(db);
    for (const item of toUpload.slice(i, i + CHUNK)) {
      const ref = doc(db, 'users', uid, 'logs', String(item.id));
      batch.set(ref, sanitizeForFirestore(item));
    }
    await batch.commit();
  }

  // 4. Pull & merge meta (customPapers + recordSession)
  const metaRef = doc(db, 'users', uid, 'meta', 'state');
  const metaSnap = await getDoc(metaRef);
  const cloudMeta = metaSnap.exists() ? metaSnap.data() : {};

  const paperMap = new Map();
  for (const cp of (cloudMeta.customPapers || [])) {
    if (cp && cp.id) paperMap.set(cp.id, cp);
  }
  for (const cp of (localCustomPapers || [])) {
    if (cp && cp.id && !paperMap.has(cp.id)) paperMap.set(cp.id, cp);
  }
  const mergedCustomPapers = Array.from(paperMap.values());

  const mergedSession = (localSession && localSession.active)
    ? localSession
    : (cloudMeta.recordSession && cloudMeta.recordSession.start ? cloudMeta.recordSession : localSession);

  await setDoc(metaRef, {
    recordSession: mergedSession || { active: false, start: null, end: null },
    customPapers: mergedCustomPapers,
    updatedAt: new Date().toISOString()
  }, { merge: true });

  const mergedLogs = Array.from(cloudMap.values()).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return {
    mergedLogs,
    mergedCustomPapers,
    mergedSession,
    uploadedCount: toUpload.length,
    downloadedCount: snap.size
  };
}

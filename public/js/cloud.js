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
  collectionGroup,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const ADMIN_EMAIL = 'lin4ms@gmail.com';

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

export function isCloudAdmin() {
  return Boolean(
    currentUser
    && currentUser.email
    && currentUser.email.toLowerCase() === ADMIN_EMAIL
    && currentUser.emailVerified
  );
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

function withOwnerMetadata(entry) {
  if (!currentUser) return entry;
  return {
    ...entry,
    ownerUid: entry.ownerUid || currentUser.uid,
    ownerEmail: entry.ownerEmail || currentUser.email || '',
    ownerName: entry.ownerName || currentUser.displayName || ''
  };
}

export async function saveLogEntryToCloud(entry) {
  if (!currentUser || !entry || !entry.id) return false;
  const ref = doc(db, 'users', currentUser.uid, 'logs', String(entry.id));
  await setDoc(ref, sanitizeForFirestore(withOwnerMetadata(entry)));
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

export async function deleteCloudEntriesByOwners(items) {
  if (!currentUser || !Array.isArray(items) || items.length === 0) return false;
  const CHUNK = 400;
  for (let i = 0; i < items.length; i += CHUNK) {
    const slice = items.slice(i, i + CHUNK);
    const batch = writeBatch(db);
    for (const item of slice) {
      const uid = item.ownerUid || currentUser.uid;
      batch.delete(doc(db, 'users', uid, 'logs', String(item.id)));
    }
    await batch.commit();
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

  // 0. Register/update user profile so admin can see account email/name
  await setDoc(doc(db, 'users', uid), {
    uid,
    email: currentUser.email || '',
    displayName: currentUser.displayName || '',
    lastSeenAt: new Date().toISOString()
  }, { merge: true });

  // 1. Pull all cloud logs for current user
  const snap = await getDocs(collection(db, 'users', uid, 'logs'));
  const cloudMap = new Map();
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    if (data && data.id && data.timestamp) {
      cloudMap.set(String(data.id), withOwnerMetadata(data));
    }
  });

  // 2. Find local-only logs to upload
  const toUpload = [];
  for (const item of localLogs) {
    if (!item || !item.id || !item.timestamp) continue;
    const key = String(item.id);
    if (!cloudMap.has(key)) {
      const enriched = withOwnerMetadata(item);
      toUpload.push(enriched);
      cloudMap.set(key, enriched);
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

export async function fetchAllAccountsLogs() {
  if (!isCloudAdmin()) return null;

  const userProfiles = new Map();
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    usersSnap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d) {
        userProfiles.set(docSnap.id, {
          uid: docSnap.id,
          email: d.email || '',
          displayName: d.displayName || ''
        });
      }
    });
  } catch (err) {
    console.warn('Users list fetch warning:', err);
  }

  const logsSnap = await getDocs(collectionGroup(db, 'logs'));
  const allLogs = [];
  logsSnap.forEach((docSnap) => {
    const data = docSnap.data();
    if (!data || !data.id || !data.timestamp) return;
    const ownerUid = data.ownerUid || docSnap.ref.parent.parent?.id || 'unknown';
    const profile = userProfiles.get(ownerUid);
    const ownerEmail = data.ownerEmail || profile?.email || ownerUid;
    const ownerName = data.ownerName || profile?.displayName || '';
    allLogs.push({
      ...data,
      ownerUid,
      ownerEmail,
      ownerName
    });
  });

  allLogs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  return {
    allLogs,
    accounts: Array.from(userProfiles.values())
  };
}

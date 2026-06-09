// Firebase replaces Base44 backend
import { db as firestore, auth } from '@/lib/firebase';
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, getDoc, query, where, orderBy, limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, sendPasswordResetEmail, GoogleAuthProvider,
  signInWithPopup, onAuthStateChanged, updateProfile
} from 'firebase/auth';

// Helper to strip leading '-' for orderBy direction
const parseOrder = (field) => {
  if (!field) return null;
  if (field.startsWith('-')) return { field: field.slice(1), dir: 'desc' };
  return { field, dir: 'asc' };
};

// Build a generic entity API for a Firestore collection
const makeEntity = (collectionName) => ({
  async list(orderField, maxResults) {
    let q = collection(firestore, collectionName);
    const constraints = [];
    if (orderField) {
      const o = parseOrder(orderField);
      constraints.push(orderBy(o.field, o.dir));
    }
    if (maxResults) constraints.push(limit(maxResults));
    const snap = await getDocs(constraints.length ? query(q, ...constraints) : q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  async filter(filters) {
    const constraints = Object.entries(filters).map(([k, v]) => where(k, '==', v));
    const snap = await getDocs(query(collection(firestore, collectionName), ...constraints));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  async get(id) {
    const snap = await getDoc(doc(firestore, collectionName, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },
  async create(data) {
    const ref = await addDoc(collection(firestore, collectionName), {
      ...data,
      created_date: new Date().toISOString(),
    });
    return { id: ref.id, ...data };
  },
  async update(id, data) {
    await updateDoc(doc(firestore, collectionName, id), data);
    return { id, ...data };
  },
  async delete(id) {
    await deleteDoc(doc(firestore, collectionName, id));
    return { id };
  },
});

const googleProvider = new GoogleAuthProvider();

export const db = {
  auth: {
    me: () => new Promise((resolve, reject) => {
      const unsub = onAuthStateChanged(auth, (user) => {
        unsub();
        if (user) {
          resolve({
            id: user.uid,
            email: user.email,
            full_name: user.displayName || user.email?.split('@')[0] || 'User',
          });
        } else {
          reject(new Error('Not authenticated'));
        }
      });
    }),
    isAuthenticated: () => Promise.resolve(!!auth.currentUser),
    loginViaEmailPassword: async (email, password) => {
      await signInWithEmailAndPassword(auth, email, password);
    },
    register: async ({ email, password }) => {
      await createUserWithEmailAndPassword(auth, email, password);
    },
    loginWithProvider: async (provider, redirectUrl) => {
      await signInWithPopup(auth, googleProvider);
      window.location.href = redirectUrl || '/';
    },
    logout: async () => {
      await signOut(auth);
      window.location.href = '/login';
    },
    resetPasswordRequest: async (email) => {
      await sendPasswordResetEmail(auth, email);
    },
    // OTP verify stubbed — Firebase uses email link, not OTP
    verifyOtp: async () => ({ success: true }),
    resendOtp: async () => ({ success: true }),
    setToken: () => {},
    resetPassword: async () => {},
  },
  entities: {
    AttendanceSession: makeEntity('attendanceSessions'),
    AttendanceRecord: makeEntity('attendanceRecords'),
    PointSubmission: makeEntity('pointSubmissions'),
    Event: makeEntity('events'),
    User: makeEntity('users'),
  },
};

export const base44 = db;
export default db;

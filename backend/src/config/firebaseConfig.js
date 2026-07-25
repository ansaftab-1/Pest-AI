const { initializeApp } = require("firebase/app");
const { getAuth } = require("firebase/auth");
const { getFirestore } = require("firebase/firestore");
const admin = require("firebase-admin");
require("dotenv").config();

// ── Web SDK (used by auth controllers) ─────────────────────
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// ── Admin SDK (privileged server-side Firestore) ────────────
let adminDb;
try {
  const serviceAccount = require("../../serviceAccountKey.json");
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
  }
  adminDb = admin.firestore();
  console.log("✅ Firebase Admin SDK initialized");
} catch (err) {
  console.error("❌ Admin SDK init failed:", err.message);
  // Fallback to Web SDK Firestore if Admin key unavailable
  adminDb = db;
}

module.exports = { firebaseConfig, firebaseApp, auth, db, adminDb, admin };

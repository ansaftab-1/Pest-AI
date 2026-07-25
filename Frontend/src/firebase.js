import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDhH3AVUbJhaUwHEFQkvxLe55XzaKq_sNM",
    authDomain: "pestai-web-dashboard.firebaseapp.com",
    projectId: "pestai-web-dashboard",
    storageBucket: "pestai-web-dashboard.firebasestorage.app",
    messagingSenderId: "567619173827",
    appId: "1:567619173827:web:21d7dac82b804f24771176",
    measurementId: "G-MEMWFKKTCT"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
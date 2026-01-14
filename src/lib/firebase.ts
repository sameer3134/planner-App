
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBnb2D6cT9eNBtiNIJDGC3PCbFPs0VnZZs",
    authDomain: "planner-app-aa207.firebaseapp.com",
    projectId: "planner-app-aa207",
    storageBucket: "planner-app-aa207.firebasestorage.app",
    messagingSenderId: "27886598530",
    appId: "1:27886598530:web:d90c59627e40f11efbb79b",
    measurementId: "G-1319TGTTL3"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
// Use initializeFirestore to configure settings to avoid network hangs
const db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
});
const googleProvider = new GoogleAuthProvider();

export { auth, db, googleProvider };

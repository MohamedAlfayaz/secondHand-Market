import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

/* 🔥 CORRECT WEB CONFIG */
const firebaseConfig = {
  apiKey: "AIzaSyAEAWZxCKNZNO0hQR3rwtopwTFMfCWj3CE",
  authDomain: "secondhandmarket-cacfc.firebaseapp.com",
  projectId: "secondhandmarket-cacfc",
  storageBucket: "secondhandmarket-cacfc.appspot.com", // ✅ FIXED
  messagingSenderId: "634972863815",
  appId: "1:634972863815:web:0ab27a7e7740031f576062",
};

/* 🔥 INITIALIZE */
const app = initializeApp(firebaseConfig);

/* 🔥 AUTH (THIS WAS MISSING) */
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

/* ❌ DO NOT EXPORT ANALYTICS */

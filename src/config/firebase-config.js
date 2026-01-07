import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAU5pZlMY3idlxKkQZDD_qDPwk9fESPR_0",
  authDomain: "expense-tracker-6f194.firebaseapp.com",
  projectId: "expense-tracker-6f194",
  storageBucket: "expense-tracker-6f194.firebasestorage.app",
  messagingSenderId: "1040097972810",
  appId: "1:1040097972810:web:daa915c2d16a108d420cb3",
  measurementId: "G-6HKM9LPG3Y"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);

// firebase login
// firebase init
// firebase deploy


// https://expense-tracker-6f194.web.app
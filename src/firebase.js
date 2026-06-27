import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA8O-Uwp7CL8TT1Efkw0ig62EtFY3kkqpQ",
  authDomain: "rls-exercitii.firebaseapp.com",
  projectId: "rls-exercitii",
  storageBucket: "rls-exercitii.firebasestorage.app",
  messagingSenderId: "363757440294",
  appId: "1:363757440294:web:850d2274881674037685e7",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

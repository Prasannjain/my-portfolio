import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyALRlQ_EQMovmhrNq6e51IViCoafN8n1JU",
  authDomain: "prasann-portfolio.firebaseapp.com",
  projectId: "prasann-portfolio",
  storageBucket: "prasann-portfolio.firebasestorage.app",
  messagingSenderId: "117558787092",
  appId: "1:117558787092:web:d8df697d3f708d47dc3b01",
  measurementId: "G-WG5SFCDEWV"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCBGyR1ErYXDnNyR24UHIyJu49lagcZsyo",
  authDomain: "my-portfolio-auth-ba165.firebaseapp.com",
  projectId: "my-portfolio-auth-ba165",
  storageBucket: "my-portfolio-auth-ba165.appspot.com", 
  messagingSenderId: "822612691615",
  appId: "1:822612691615:web:e3caca44fd31527d36b0aa"
};

// ✅ Initialize Firebase once
const app = initializeApp(firebaseConfig);

// ✅ Export auth & db after app is initialized
export const auth = getAuth(app);
export const db = getFirestore(app);

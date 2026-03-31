import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDAk2oxDMK51KMc5m0XAvi90YMR59gunpI",
    authDomain: "expense-tracker-9c38e.firebaseapp.com",
    projectId: "expense-tracker-9c38e",
    storageBucket: "expense-tracker-9c38e.firebasestorage.app",
    messagingSenderId: "965175182446",
    appId: "1:965175182446:web:51586d0a068c544701127f",
    measurementId: "G-0F9M833F8T"
  };
  const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);
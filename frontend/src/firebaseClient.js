import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAYjSpS07_vnZY_rY3mG_OxWMt8vzzB06Y",
  authDomain: "finances-f173d.firebaseapp.com",
  projectId: "finances-f173d",
  storageBucket: "finances-f173d.firebasestorage.app",
  messagingSenderId: "758427100060",
  appId: "1:758427100060:web:6ee981eaa894b6f96ede59",
  measurementId: "G-J3LYB4FS20"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

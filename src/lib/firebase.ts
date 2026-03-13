import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBcZ3XxkLuGnFf7BVI7gL7IlllAuifStFM",
  authDomain: "app10-489810.firebaseapp.com",
  projectId: "app10-489810",
  storageBucket: "app10-489810.firebasestorage.app",
  messagingSenderId: "318163955130",
  appId: "1:318163955130:web:68a9785bc4fd435b260183"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Simulated user database mapping
export const USER_CONFIGS: Record<string, { folderId: string }> = {
  "hon@gmail.com": {
    folderId: "1KeVAXhbl5Cv4f5v0bvFhGHsvrOuDZ7zq"
  }
};

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAZGTJyLRnbilQb6nZhCuCZyxzOOvKDYrM",
  authDomain: "library-b82db.firebaseapp.com",
  projectId: "library-b82db",
  storageBucket: "library-b82db.firebasestorage.app",
  messagingSenderId: "112248278845",
  appId: "1:112248278845:web:d368237fe904256041ff54"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

setPersistence(auth, browserLocalPersistence)
  .catch((error) => {
    console.error("Error setting auth persistence:", error);
  });

export { app, auth, db, storage };
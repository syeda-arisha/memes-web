/* ============================================================
   FIREBASE + CLOUDINARY CONFIGURATION
   ------------------------------------------------------------
   1. Go to https://console.firebase.google.com
      - Create a project
      - Enable "Authentication" -> Sign-in method -> Email/Password
      - Enable "Firestore Database" -> Start in production mode
      - Project settings -> General -> "Your apps" -> Add a Web App
      - Copy the config object it gives you and paste it below.

   2. Go to https://cloudinary.com
      - Create a free account
      - Dashboard -> copy your "Cloud name"
      - Settings -> Upload -> "Upload presets" -> Add upload preset
        -> Set "Signing Mode" to "Unsigned" -> Save
      - Paste the cloud name and preset name below.
   ============================================================ */

const firebaseConfig = {
 apiKey: "AIzaSyAdUbiOqUbaPXXZNzcfXZi2A0O9fHsbiBM",
  authDomain: "meme-web-2ff6b.firebaseapp.com",
  projectId: "meme-web-2ff6b",
  storageBucket: "meme-web-2ff6b.firebasestorage.app",
  messagingSenderId: "770282559662",
  appId: "1:770282559662:web:66f7f49f79aae29190753f",
  measurementId: "G-MNPFN87R30"
};

// Cloudinary settings (unsigned upload)
const CLOUDINARY_CLOUD_NAME = "n6truql1";
const CLOUDINARY_UPLOAD_PRESET = "memes-web";

// Initialize Firebase (compat SDK, loaded via <script> tags in HTML)
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

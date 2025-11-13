// auth-navbar.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBFynS9-iYS7GxTeCzq-QPi9HRJr4qIRzY",
  authDomain: "ptech-warranty-website.firebaseapp.com",
  projectId: "ptech-warranty-website"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Admin link element
const adminLink = document.getElementById("admin-link");

// Check user authentication and role
onAuthStateChanged(auth, async (user) => {
  if (user) {
    try {
      const token = await user.getIdTokenResult(); // Get ID token with claims
      if (token.claims.admin) {
        adminLink.style.display = "inline"; // Show admin link
      } else {
        adminLink.style.display = "none"; // Hide for non-admins
      }
    } catch (error) {
      console.error("Error fetching user token:", error);
      adminLink.style.display = "none";
    }
  } else {
    adminLink.style.display = "none"; // Hide if not logged in
  }
});

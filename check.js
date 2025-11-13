// Firebase config and initialization
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBFynS9-iYS7GxTeCzq-QPi9HRJr4qIRzY",
  authDomain: "ptech-warranty-website.firebaseapp.com",
  projectId: "ptech-warranty-website",
  storageBucket: "ptech-warranty-website.appspot.com",
  messagingSenderId: "335295749830",
  appId: "1:335295749830:web:2ba5d66219eb6f04d6c1c7"
};

// Safe initialization
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0]; // reuse existing app
}

const db = getFirestore(app);

// DOM Elements
const form = document.getElementById("warrantyCheckForm");
const resultDiv = document.getElementById("warrantyResult");

// Form submit handler
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!resultDiv) {
    console.error("No element with id 'warrantyResult' found.");
    return;
  }

  resultDiv.classList.remove("show");
  resultDiv.innerHTML = `
    <div style="text-align:center; padding:20px;">
      <div class="spinner-border text-danger" role="status"></div>
      <p style="margin-top:10px; font-weight:bold;">Checking your warranty...</p>
    </div>
  `;
  resultDiv.classList.add("show");

  const phone = form.phoneNumber.value.trim();
  const id = form.idNumber.value.trim();

  if (!phone && !id) {
    resultDiv.innerHTML = ` 
      <div style="color:red; font-weight:bold; padding:15px;">❌ Please enter Phone Number or Student ID.</div>
    `;
    return;
  }

  try {
    const ref = collection(db, "warranty_claims");
    let snap;
    let searchType = "";

    if (phone) {
      searchType = "phone";
      const q = query(ref, where("phone", "==", phone));
      snap = await getDocs(q);
    }

    if ((!snap || snap.empty) && id) {
      searchType = "studentId";
      const q = query(ref, where("studentId", "==", id));
      snap = await getDocs(q);
    }

    if (!snap || snap.empty) {
      resultDiv.innerHTML = `
        <div style="color:red; padding:15px; border:1px solid #ffcccc; background:#fff0f0; border-radius:6px;">
          ❌ No matching warranty record found using ${searchType === "phone" ? "phone number" : "student ID"}.
        </div>
      `;
      return;
    }

    snap.forEach((doc) => {
      const data = doc.data();

      const createdAt = data.timestamp?.toDate
        ? data.timestamp.toDate().toLocaleString()
        : "N/A";

      const expiry = data.expiryDate?.toDate
        ? data.expiryDate.toDate()
        : null;

      const expiryDate = expiry
        ? expiry.toLocaleDateString()
        : "Not set";

      const today = new Date();
      const isActive = expiry ? expiry > today : false;

      const activeLabel = isActive
        ? `<span style="display:inline-block; padding:4px 10px; color:white; font-weight:bold; background:#28a745; border-radius:6px; font-size:14px;">ACTIVE</span>`
        : `<span style="display:inline-block; padding:4px 10px; color:white; font-weight:bold; background:#dc3545; border-radius:6px; font-size:14px;">EXPIRED</span>`;

      const terminationReminder = data.status === "Terminated"
        ? `<div style="margin-top:15px; padding:10px; background:#f8d7da; border:1px solid rgb(220, 53, 69); border-radius:5px; color:#721c24;">
            ⚠️ Your warranty has been terminated due to: <strong>${data.terminationReason || "Screen or Battery Replacement"}</strong> .
        </div>`
        : "";

      const renewalReminder = !isActive
        ? `<div style="margin-top:15px; padding:10px; background:#fff3cd; border:1px solid rgb(235, 8, 76); border-radius:5px; color:#856404;">
            ⚠️ Your warranty has expired. <a href="warranty.html" style="font-weight:bold; color:#FF0000;">Click here to renew</a>.
          </div>`
        : "";

      const claimStatus = data.status || "Pending";
      const claimStatusColor = {
        "Pending": "#6c757d",
        "Approved": "#28a745",
        "Rejected": "#dc3545",
        "Repaired": "#007bff"
      }[claimStatus] || "#6c757d";

      const claimStatusLabel = `
        <span style="display:inline-block; padding:4px 10px; color:white; font-weight:bold; background:${claimStatusColor}; border-radius:6px; font-size:14px;">
          ${claimStatus}
        </span>`;

      resultDiv.innerHTML = `
        <div class="result-container">
          <div class="result-header">
            <h3>Warranty Details</h3>
            <button class="close-btn">×</button>
          </div>
          <div class="result-body">
            <div class="result-row"><strong>Name:</strong> ${data.name}</div>
            <div class="result-row"><strong>Device Model:</strong> ${data.model}</div>
            <div class="result-row"><strong>Registered On:</strong> ${createdAt}</div>
            <div class="result-row"><strong>Warranty Expiry:</strong> ${expiryDate}</div>
            <div class="result-row"><strong>Status:</strong> ${activeLabel}</div>
            ${terminationReminder}
            ${renewalReminder}
          </div>
        </div>
      `;

      const closeBtn = document.querySelector('.close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          resultDiv.classList.remove('show');
        });
      }
    });
  } catch (error) {
    console.error("Error checking warranty:", error);
    resultDiv.innerHTML = `
      <div style="color:red; padding:15px; border:1px solid #ffcccc; background:#fff0f0; border-radius:6px;">
        ❌ Error searching warranty: ${error.message}
      </div>
    `;
  }
});

// ===============================
// Firebase & EmailJS Initialization
// ===============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { 
  getFirestore, collection, addDoc, serverTimestamp, getDocs, doc, updateDoc, deleteDoc 
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-storage.js";

// ✅ Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyBFynS9-iYS7GxTeCzq-QPi9HRJr4qIRzY",
  authDomain: "ptech-warranty-website.firebaseapp.com",
  projectId: "ptech-warranty-website",
  storageBucket: "ptech-warranty-website.appspot.com",
  messagingSenderId: "335295749830",
  appId: "1:335295749830:web:2ba5d66219eb6f04d6c1c7",
  measurementId: "G-NFKHFN19LZ"
};

// ✅ Init Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// ✅ Init EmailJS
emailjs.init("fbVNsTIoBvJGuvFnZ");

// ===============================
// 🔹 Shop Partner Form Submission
// ===============================
const form = document.getElementById("shopPartnerForm");
if (form) {
  const submitBtn = document.getElementById("submitBtn");
  const submitText = document.getElementById("submitText");
  const submitSpinner = document.getElementById("submitSpinner");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    // UI
    submitBtn.disabled = true;
    submitSpinner.classList.remove("d-none");
    submitText.textContent = "Submitting...";

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    const referenceNumber = "PT-" + Date.now();
    let paymentProofURL = "";

    try {
      // Upload payment proof
      const file = formData.get("paymentProof");
      if (file && file.size > 0) {
        if (file.size > 2 * 1024 * 1024) {
          alert("Payment proof is too large (max 2MB).");
          resetSubmitButton();
          return;
        }
        try {
          console.log("Uploading proof...");
          const storageRef = ref(storage, `shop_sales_receipts/${Date.now()}_${file.name}`);
          const snapshot = await uploadBytes(storageRef, file);
          paymentProofURL = await getDownloadURL(snapshot.ref);
          console.log("✅ Upload complete:", paymentProofURL);
        } catch (uploadError) {
          console.error("❌ Upload failed:", uploadError.message || uploadError);
          alert("Failed to upload payment proof.");
          resetSubmitButton();
          return;
        }
      }

      // Commission
      const amount = Number(data.amount);
      const commission = (amount * 0.30).toFixed(2);

      // Save to Firestore
      const saleEntry = {
        referenceNumber,
        shopName: data.shopName,
        sellerName: data.sellerName,
        sellerPhone: data.sellerPhone,
        location: data.location,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        deviceModel: data.deviceModel,
        serialNumber: data.serialNumber,
        isStudent: data.isStudent,
        studentId: data.studentId || "",
        warrantyPlan: data.warrantyPlan,
        amount,
        referralCode: data.referralCode || "",
        paymentProofURL,
        status: "Active", // default
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "shop_sales"), saleEntry);
      console.log("Saved to Firestore:", referenceNumber);

      // EmailJS notification
      await emailjs.send("service_ptech", "warranty_notification", {
        reference_number: referenceNumber,
        shop_name: data.shopName,
        seller_name: data.sellerName,
        seller_phone: data.sellerPhone,
        customer_name: data.customerName,
        customer_phone: data.customerPhone,
        device_model: data.deviceModel,
        serial_number: data.serialNumber,
        is_student: data.isStudent,
        student_id: data.studentId || "N/A",
        warranty_plan: data.warrantyPlan,
        amount: data.amount,
        commission: commission,
        referral_code: data.referralCode || "",
        payment_proof: paymentProofURL || "No file uploaded",
      });
      console.log("Email notification sent.");

      // Done
      localStorage.setItem("shopWarrantyRef", referenceNumber);
      form.reset();
      document.getElementById("commissionAmount").value = "";
      document.getElementById("studentIdContainer").classList.add("d-none");
      window.location.href = "thanks.html";

    } catch (error) {
      console.error("Submission failed:", error);
      alert("Something went wrong. Try again.");
    } finally {
      resetSubmitButton();
    }
  });

  // Commission & Student Handling
  const amountInput = document.getElementById("amountPaid");
  const commissionField = document.getElementById("commissionAmount");
  const warrantySelect = document.getElementById("warrantyPlan");
  const isStudentSelect = document.querySelector('select[name="isStudent"]');
  const studentIdContainer = document.getElementById("studentIdContainer");

  amountInput.addEventListener("input", updateCommission);

  warrantySelect.addEventListener("change", () => {
    const selected = warrantySelect.options[warrantySelect.selectedIndex];
    const price = selected.getAttribute("data-price");
    if (price) {
      amountInput.value = price;
      updateCommission();
    }
  });

  function updateCommission() {
    const value = parseFloat(amountInput.value);
    const commission = !isNaN(value) ? (value * 0.30).toFixed(2) : "";
    commissionField.value = commission ? `KES ${commission}` : "";
  }

  isStudentSelect.addEventListener("change", () => {
    if (isStudentSelect.value === "Yes") {
      studentIdContainer.classList.remove("d-none");
      studentIdContainer.querySelector("input").required = true;
    } else {
      studentIdContainer.classList.add("d-none");
      studentIdContainer.querySelector("input").required = false;
    }
  });

  function resetSubmitButton() {
    submitBtn.disabled = false;
    submitSpinner.classList.add("d-none");
    submitText.textContent = "Submit & Register Warranty";
  }
}

// ===============================
// 🔹 Admin Dashboard Management
// ===============================
async function fetchShopSales() {
  const salesTable = document.getElementById("shopSalesTableBody");
  if (!salesTable) return;
  salesTable.innerHTML = "";

  try {
    const querySnapshot = await getDocs(collection(db, "shop_sales"));
    querySnapshot.forEach((docSnap) => {
      const sale = docSnap.data();
      const id = docSnap.id;

      const row = `
        <tr>
          <td>${sale.referenceNumber || "-"}</td>
          <td>${sale.shopName || "-"}</td>
          <td>${sale.sellerName || "-"}</td>
          <td>${sale.customerName || "-"}</td>
          <td>${sale.deviceModel || "-"}</td>
          <td>${sale.serialNumber || "-"}</td>
          <td>${sale.warrantyPlan || "-"}</td>
          <td>${sale.amount || "-"}</td>
          <td>${sale.status || "Active"}</td>
          <td>${sale.paymentProofURL ? `<a href="${sale.paymentProofURL}" target="_blank">View</a>` : "No file"}</td>
          <td>
            <button class="btn btn-warning btn-sm terminate-btn" data-id="${id}">Terminate</button>
            <button class="btn btn-danger btn-sm reject-btn" data-id="${id}">Reject</button>
            <button class="btn btn-outline-danger btn-sm delete-btn" data-id="${id}">Delete</button>
          </td>
        </tr>
      `;
      salesTable.innerHTML += row;
    });
  } catch (error) {
    console.error("Error fetching shop sales:", error);
  }
}

// Handle admin actions
document.addEventListener("click", async (e) => {
  const id = e.target.getAttribute("data-id");
  if (!id) return;

  if (e.target.classList.contains("terminate-btn")) {
    if (confirm("Terminate this warranty?")) {
      await updateDoc(doc(db, "shop_sales", id), { status: "Terminated" });
      alert("Warranty terminated.");
      fetchShopSales();
    }
  }

  if (e.target.classList.contains("reject-btn")) {
    if (confirm("Reject this warranty?")) {
      await updateDoc(doc(db, "shop_sales", id), { status: "Rejected" });
      alert("Warranty rejected.");
      fetchShopSales();
    }
  }

  if (e.target.classList.contains("delete-btn")) {
    if (confirm("⚠️ Permanently delete this warranty record?")) {
      await deleteDoc(doc(db, "shop_sales", id));
      alert("Warranty deleted.");
      fetchShopSales();
    }
  }
});

// Run fetch on dashboard page
document.addEventListener("DOMContentLoaded", () => {
  fetchShopSales();
});

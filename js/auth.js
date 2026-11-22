/* ============================================================
   AUTH HELPERS
   Shared across all pages via <script src="js/auth.js">
   ============================================================ */

// Show a small toast message
function showToast(message) {
  let toast = document.getElementById("globalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "globalToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// Updates navbar links depending on auth state.
// Expects a <ul id="navLinks"> element in the page.
function renderNavbar(user) {
  const nav = document.getElementById("navLinks");
  if (!nav) return;

  if (user) {
    nav.innerHTML = `
      <a href="create-post.html" class="btn btn-solid">+ Create Post</a>
      <button id="logoutBtn" class="btn btn-danger">Logout</button>
    `;
    document.getElementById("logoutBtn").addEventListener("click", async () => {
      await auth.signOut();
      showToast("Logged out successfully");
      window.location.href = "index.html";
    });
  } else {
    nav.innerHTML = `
      <a href="create-post.html" class="btn btn-outline">+ Create Post</a>
      <a href="login.html" class="btn btn-outline">Login</a>
      <a href="signup.html" class="btn btn-solid">Sign Up</a>
    `;
  }
}

// Keep navbar in sync on every page
auth.onAuthStateChanged((user) => {
  renderNavbar(user);
  window.currentUser = user;
  // Let pages react to auth state (e.g. create-post.html redirect)
  document.dispatchEvent(new CustomEvent("authReady", { detail: { user } }));
});

/* ------------------------------------------------------------
   SIGNUP FORM (signup.html)
   ------------------------------------------------------------ */
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const errorBox = document.getElementById("authError");
    const submitBtn = signupForm.querySelector(".auth-submit");

    errorBox.style.display = "none";
    submitBtn.textContent = "Creating account...";
    submitBtn.disabled = true;

    try {
      await auth.createUserWithEmailAndPassword(email, password);
      showToast("Account created! Welcome 🎉");
      window.location.href = "index.html";
    } catch (err) {
      errorBox.textContent = friendlyAuthError(err);
      errorBox.style.display = "block";
      submitBtn.textContent = "Sign Up";
      submitBtn.disabled = false;
    }
  });
}

/* ------------------------------------------------------------
   LOGIN FORM (login.html)
   ------------------------------------------------------------ */
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const errorBox = document.getElementById("authError");
    const submitBtn = loginForm.querySelector(".auth-submit");

    errorBox.style.display = "none";
    submitBtn.textContent = "Logging in...";
    submitBtn.disabled = true;

    try {
      await auth.signInWithEmailAndPassword(email, password);
      showToast("Welcome back!");
      window.location.href = "index.html";
    } catch (err) {
      errorBox.textContent = friendlyAuthError(err);
      errorBox.style.display = "block";
      submitBtn.textContent = "Login";
      submitBtn.disabled = false;
    }
  });
}

function friendlyAuthError(err) {
  const code = err.code || "";
  if (code.includes("email-already-in-use")) return "That email is already registered. Try logging in.";
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("weak-password")) return "Password should be at least 6 characters.";
  if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential"))
    return "Incorrect email or password.";
  return err.message || "Something went wrong. Please try again.";
}

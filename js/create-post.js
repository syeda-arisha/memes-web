/* ============================================================
   CREATE POST LOGIC (create-post.html)
   ============================================================ */

let authChecked = false;

document.addEventListener("authReady", (e) => {
  authChecked = true;
  if (!e.detail.user) {
    showToast("Please login or sign up to create a post");
    window.location.href = "login.html";
  }
});

const postForm = document.getElementById("postForm");
const fileInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const dropText = document.getElementById("dropText");
const progressBar = document.getElementById("uploadProgress");
const progressFill = progressBar ? progressBar.querySelector("div") : null;

let selectedFile = null;

if (fileInput) {
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;
    selectedFile = file;

    const reader = new FileReader();
    reader.onload = (ev) => {
      imagePreview.src = ev.target.result;
      imagePreview.style.display = "block";
      dropText.textContent = file.name;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  if (progressBar) progressBar.style.display = "block";

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && progressFill) {
        const percent = (event.loaded / event.total) * 100;
        progressFill.style.width = `${percent}%`;
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText);
        resolve(data.secure_url);
      } else {
        reject(new Error("Image upload failed. Check your Cloudinary settings."));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during image upload."));
    xhr.send(formData);
  });
}

if (postForm) {
  postForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!window.currentUser) {
      showToast("Please login to post");
      window.location.href = "login.html";
      return;
    }

    const text = document.getElementById("postText").value.trim();

    if (!text && !selectedFile) {
      showToast("Write something or add an image before posting");
      return;
    }

    const submitBtn = postForm.querySelector(".auth-submit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Posting...";

    try {
      let imageUrl = null;
      if (selectedFile) {
        imageUrl = await uploadToCloudinary(selectedFile);
      }

      await db.collection("posts").add({
        text: text || null,
        imageUrl: imageUrl,
        authorUid: window.currentUser.uid, // stored privately, never shown publicly
        likes: 0,
        dislikes: 0,
        likedBy: {},
        dislikedBy: {},
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      showToast("Posted successfully! 🎉");
      window.location.href = "index.html";
    } catch (err) {
      console.error(err);
      showToast(err.message || "Something went wrong while posting.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Post";
    }
  });
}

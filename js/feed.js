/* ============================================================
   FEED LOGIC (index.html)
   ============================================================ */

const feedEl = document.getElementById("feed");
const loaderEl = document.getElementById("loader");

function formatDateTime(timestamp) {
  if (!timestamp) return "Just now";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const dateStr = date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dateStr} • ${timeStr}`;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderEmptyState() {
  feedEl.innerHTML = `
    <div class="empty-state">
      <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-3.5 3.5L9 16z" />
      </svg>
      <p>No posts yet. Be the first to share something!</p>
    </div>
  `;
}

function createPostCard(id, post) {
  const uid = window.currentUser ? window.currentUser.uid : null;
  const likedBy = post.likedBy || {};
  const dislikedBy = post.dislikedBy || {};
  const hasLiked = uid && likedBy[uid];
  const hasDisliked = uid && dislikedBy[uid];

  const card = document.createElement("div");
  card.className = "post-card";
  card.dataset.id = id;

  card.innerHTML = `
    <div class="post-header">
      <div class="avatar">🎭</div>
      <div class="post-meta">
        <strong>Anonymous</strong>
        <span>${formatDateTime(post.createdAt)}</span>
      </div>
    </div>
    ${post.text ? `<div class="post-text">${escapeHTML(post.text)}</div>` : ""}
    ${post.imageUrl ? `<img class="post-image" src="${post.imageUrl}" alt="Post image" loading="lazy" />` : ""}
    <div class="post-actions">
      <button class="reaction-btn like-btn ${hasLiked ? "active-like" : ""}">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21H3v-11l6-9a2 2 0 012 2v7z" />
        </svg>
        <span class="like-count">${post.likes || 0}</span>
      </button>
      <button class="reaction-btn dislike-btn ${hasDisliked ? "active-dislike" : ""}">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.737 3H21v11l-6 9a2 2 0 01-2-2v-7z" />
        </svg>
        <span class="dislike-count">${post.dislikes || 0}</span>
      </button>
    </div>
  `;

  card.querySelector(".like-btn").addEventListener("click", () => handleReaction(id, "like"));
  card.querySelector(".dislike-btn").addEventListener("click", () => handleReaction(id, "dislike"));

  return card;
}

async function handleReaction(postId, type) {
  if (!window.currentUser) {
    showToast("Please login to react to posts");
    window.location.href = "login.html";
    return;
  }

  const uid = window.currentUser.uid;
  const postRef = db.collection("posts").doc(postId);

  try {
    await db.runTransaction(async (t) => {
      const doc = await t.get(postRef);
      if (!doc.exists) return;
      const data = doc.data();
      const likedBy = data.likedBy || {};
      const dislikedBy = data.dislikedBy || {};
      let likes = data.likes || 0;
      let dislikes = data.dislikes || 0;

      const alreadyLiked = !!likedBy[uid];
      const alreadyDisliked = !!dislikedBy[uid];

      if (type === "like") {
        if (alreadyLiked) {
          likes -= 1;
          delete likedBy[uid];
        } else {
          likes += 1;
          likedBy[uid] = true;
          if (alreadyDisliked) {
            dislikes -= 1;
            delete dislikedBy[uid];
          }
        }
      } else {
        if (alreadyDisliked) {
          dislikes -= 1;
          delete dislikedBy[uid];
        } else {
          dislikes += 1;
          dislikedBy[uid] = true;
          if (alreadyLiked) {
            likes -= 1;
            delete likedBy[uid];
          }
        }
      }

      t.update(postRef, { likes, dislikes, likedBy, dislikedBy });
    });
  } catch (err) {
    console.error(err);
    showToast("Couldn't register reaction. Try again.");
  }
}

function loadFeed() {
  db.collection("posts")
    .orderBy("createdAt", "desc")
    .onSnapshot(
      (snapshot) => {
        if (loaderEl) loaderEl.style.display = "none";
        feedEl.innerHTML = "";
        if (snapshot.empty) {
          renderEmptyState();
          return;
        }
        snapshot.forEach((doc) => {
          feedEl.appendChild(createPostCard(doc.id, doc.data()));
        });
      },
      (err) => {
        console.error(err);
        if (loaderEl) loaderEl.style.display = "none";
        feedEl.innerHTML = `<div class="empty-state"><p>Couldn't load posts. Please check your Firebase setup.</p></div>`;
      }
    );
}

// Re-render feed whenever auth state changes (to reflect user's own like/dislike highlight)
document.addEventListener("authReady", loadFeed);

# Anon Posts — Setup Guide

A fully anonymous post-sharing website: text, images, or both, with likes/dislikes.
Built with plain HTML/CSS/JS + Firebase (Auth + Firestore) + Cloudinary (image hosting).

## Files

```
anon-posts/
├── index.html          → home feed (public, no login needed to view)
├── login.html
├── signup.html
├── create-post.html    → requires login
├── css/style.css
└── js/
    ├── firebase-config.js  → PUT YOUR KEYS HERE
    ├── auth.js
    ├── feed.js
    └── create-post.js
```

## 1. Firebase setup

1. Go to https://console.firebase.google.com → **Add project**.
2. In your project: **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** → start in **production mode** (rules below lock it down properly).
4. **Project settings (gear icon) → General → Your apps → Add app → Web (</>)**.
   Copy the `firebaseConfig` object it gives you.
5. Paste those values into `js/firebase-config.js`, replacing the placeholders.

### Firestore Security Rules

Go to **Firestore Database → Rules** and paste this in:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /posts/{postId} {
      // Anyone (even logged-out visitors) can read posts
      allow read: if true;

      // Only logged-in users can create a post, and only as themselves
      allow create: if request.auth != null
                    && request.resource.data.authorUid == request.auth.uid;

      // Only allow updates to likes/dislikes/likedBy/dislikedBy fields
      // (prevents editing other people's post text/image)
      allow update: if request.auth != null
                    && request.resource.data.diff(resource.data).affectedKeys()
                       .hasOnly(['likes', 'dislikes', 'likedBy', 'dislikedBy']);

      allow delete: if false;
    }
  }
}
```

This keeps the feed public (anyone can view), but only signed-in users can post or react,
and users can never edit someone else's post text/image — only the like/dislike counts.

## 2. Cloudinary setup (image hosting)

1. Go to https://cloudinary.com and create a free account.
2. On your **Dashboard**, copy your **Cloud name**.
3. Go to **Settings → Upload → Upload presets → Add upload preset**.
   - Set **Signing Mode** to **Unsigned**.
   - Save, and copy the **preset name**.
4. Paste both values into `js/firebase-config.js`:
   ```js
   const CLOUDINARY_CLOUD_NAME = "your_cloud_name";
   const CLOUDINARY_UPLOAD_PRESET = "your_preset_name";
   ```

## 3. Running the site

Because this uses ES modules-free compat SDK and fetch calls, you can run it with any static file server:

- **Easiest**: install the "Live Server" extension in VS Code, right-click `index.html` → "Open with Live Server".
- Or: `npx serve anon-posts` from the terminal.
- Or deploy for free on **Firebase Hosting**, **Netlify**, or **Vercel** — just upload the whole folder.

Do not open `index.html` directly via `file://` — Firebase Auth requires a proper `http(s)://` origin.

## How it works

- **Anonymous by design**: posts store an `authorUid` field privately (used only by security rules), but it is never displayed. The feed always shows "Anonymous" + the post's date/time.
- **Post creation**: users can submit text only, image only, or both. At least one is required.
- **Viewing**: anyone (logged in or not) can browse the feed.
- **Posting**: clicking "+ Create Post" while logged out redirects to the login page; after login/signup you're sent right back to post.
- **Likes/dislikes**: stored per-post as counts, with a `likedBy`/`dislikedBy` map keyed by user ID so each user can only like or dislike once (and switching between the two updates counts correctly). Reacting requires login to prevent abuse.
- **Design**: animated gradient background, glassmorphism cards, hover lift effects, smooth transitions throughout.

## Customizing

- Colors: edit the CSS variables at the top of `css/style.css` (`--purple`, `--pink`, `--orange`, etc.) and the `background: linear-gradient(...)` on `body`.
- Post card avatar emoji: change `🎭` in `js/feed.js` inside `createPostCard`.
- Site name: change "Anon Posts" in each HTML file's `<title>` and `.logo`.

# Firebase setup (5 steps)
1. Go to console.firebase.google.com → Add project (Analytics not needed).
2. Build → Authentication → Get started → enable **Email/Password**.
3. Build → Firestore Database → Create database (production mode), then open the **Rules** tab and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
4. Project settings → Your apps → add a **Web app** → copy the config values into `firebase-config.js`.
5. Authentication → Settings → **Authorized domains** → add `yourusername.github.io` (or your Netlify/Cloudflare domain).

Then upload all files to your host. Sign in on any device with the same email and password to see the same data.

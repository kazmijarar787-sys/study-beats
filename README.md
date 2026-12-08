# Study Beats setup
```
src/ main.jsx  Student.jsx  Owner.jsx  Player.jsx  spotify.js  lib.js  index.css
.env.example  firestore.rules
```
1. Spotify: developer.spotify.com/dashboard, create an app (Web API + Web Playback SDK). Add redirect URI `http://127.0.0.1:5173/` (and later `https://your-domain/`). Add allowed users under User Management.
2. Firebase: create a project and web app. Enable Authentication > Anonymous and Email/Password. Add one owner user with a strong password. Create a Firestore database.
3. Paste `firestore.rules` into Firestore > Rules, replacing OWNER@EXAMPLE.COM with the owner email. Publish.
4. Copy `.env.example` to `.env`; paste the Spotify Client ID and Firebase keys. No client secret is needed.
5. `npm install`, then `npm run dev`. Open http://127.0.0.1:5173/ and /owner-admin (use a separate browser or profile from the student view).
6. Hosting: rewrite all paths to index.html.

Limits: the lock is enforced in the browser, so it does not block Spotify itself. Playlist embeds are not covered by the explicit filter. Signed-in visitors could inflate play counts.

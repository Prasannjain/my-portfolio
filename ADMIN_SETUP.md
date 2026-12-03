# Admin Portal setup

The public portfolio remains the existing Vite app. The private portal is available at `/editor`; the route is added in `src/main.tsx` without changing the portfolio `App` or its existing sections.

## Connect your Firebase project

1. In Firebase Console, use your existing project. Enable **Authentication → Email/Password**, create your administrator user there, and enable **Cloud Firestore** and **Storage**.
2. In **Project settings → General → Your apps**, copy the existing Firebase web app configuration. Do not create a service-account key.
3. Copy `.env.example` to `.env.local` and fill in the web app values plus the administrator account UID:

   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_APP_ID=...
   VITE_FIREBASE_ADMIN_UID=...
   ```

4. Replace `REPLACE_WITH_FIREBASE_ADMIN_UID` in **both** `firestore.rules` and `storage.rules` with that same UID. The editor checks the UID in the browser, while Firebase rules enforce it on every database and storage request.
5. Install packages and start the existing Vite app:

   ```powershell
   npm install
   npm run dev
   ```

   Open the local URL and visit `/editor`. There is no public registration flow; create/manage the admin login in Firebase Authentication.

## Content and security

- Collections: `profile`, `certificates`, `projects`, `album`, `achievements`, and `skills`.
- Uploaded files go under `admin/{collection}/{recordId}/` in Firebase Storage. The UI accepts JPG, PNG, WebP, and PDF files up to 10 MB.
- Only records with `published: true` can be read publicly. Admin list, create, edit, and delete operations require the configured UID in Firebase Authentication and the deployed rules.
- `firebase.json` adds a Hosting rewrite to `index.html` so `/editor` loads the Vite single-page app. Existing public routes continue to use the same entry point.
- Published project and certificate records are loaded by the public portfolio. Project records include a laptop category (`web`, `app`, `ai`, `iot`, or `geo`), technologies, key features, GitHub/live URLs, and an optional thumbnail. Published certificates appear in the certificate archive.
- Use the **Portfolio profile** section to publish the hero display name, role, introduction, and profile photo. Keep one published profile record; edit it as the portfolio changes.
- Use **Event album** to add, edit, publish, or remove event photos. Published album photos appear below the certificate archive and can be browsed with arrows, keyboard keys, or touch swipes.
- These live collections require the Firebase web app values and administrator UID in `.env.local`, plus the updated Firestore and Storage rules deployed to the same Firebase project. After publishing an edit, reload the public portfolio to fetch the latest content.

No Firebase project values were present in the supplied ZIP, so the editor remains in setup mode until you add `.env.local` and replace the UID placeholders. No deployment was performed.

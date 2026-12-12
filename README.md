# San Vibe On Frontend

React, TypeScript, Vite, and Capacitor frontend for the San Vibe On dance
studio manager. The API runs separately; configure `VITE_API_URL` to point to
the deployed backend.

## Local development

Requirements: Node.js 24+.

```bash
npm ci
cp .env.example .env
npm run dev
```

Only copy `.env.example` on first setup. Configure `.env`:

```env
VITE_API_URL=https://san-vibe-on-server.onrender.com/api
VITE_GOOGLE_CLIENT_ID=<Google Web Client ID>
```

The local Vite server runs at <http://localhost:5173>. For Google login, use
the same Web Client ID in the frontend and backend deployments.

## Build and deploy the website

```bash
npm run build
npm run preview
```

Deploy this repository's root as a Vercel project. Set `VITE_API_URL` and
`VITE_GOOGLE_CLIENT_ID` in Vercel's environment settings, then redeploy.

## Build and download an APK from GitHub

The workflow at `.github/workflows/build-apk.yml` builds a debug APK on pushes
and can also be started manually. It defaults to the Render API URL above; set
the `VITE_API_URL` Actions variable only if you need to override it.

[View APK builds and download the latest artifact on GitHub](https://github.com/sundaresanvenugopal95-cmd/san-vibe-on-cwa/actions/workflows/build-apk.yml).
Open the latest successful run and download `san-vibe-on-debug-apk` from its
**Artifacts** section.

1. Push this workflow and the frontend code to GitHub.
2. If using Google login in the APK, add `VITE_GOOGLE_CLIENT_ID` as an Actions
   variable in this frontend repository.
3. Go to **Actions > Build Android APK > Run workflow**.
4. Download `san-vibe-on-debug-apk` from the completed run's **Artifacts**.

The artifact is a debug APK for testing, retained for 14 days. The local APK
output is `android/app/build/outputs/apk/debug/app-debug.apk`.

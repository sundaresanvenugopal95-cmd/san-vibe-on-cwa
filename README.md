# San Vibe On Frontend

React + TypeScript + Vite frontend for the San Vibe On dance studio manager.
The Express API is deployed from a separate backend repository. Set the API
base URL through `VITE_API_URL`.

## Requirements

- Node.js 20+
- The backend running locally, or a deployed API URL
- Android Studio/SDK and JDK 21 to build an APK

## Setup and development

Run these commands from the frontend repository root:

```bash
npm ci
cp .env.example .env
npm run dev
```

Only copy `.env.example` the first time, so you do not overwrite existing
settings. Vite serves the frontend at <http://localhost:5173>.

Set these values in `.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API base URL; defaults to `http://localhost:4000/api` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |

The backend's `CLIENT_ORIGIN` must match the frontend origin. For Google login,
the same Web Client ID must also be set as `GOOGLE_CLIENT_ID` in the backend
repository's deployment environment.

## Build and preview

```bash
npm run build
npm run preview
npm run lint
```

The production files are written to `dist/`. To deploy the frontend, use the
repository root as the hosting root, run `npm ci` and
`npm run build`, and publish `dist/`. Set `VITE_API_URL` and
`VITE_GOOGLE_CLIENT_ID` in the hosting provider before building.

## Build an Android debug APK

The Android project is in `android/`. Install JDK 21 and the Android
SDK first. Install the SDK platform and build-tools versions listed in
`android/variables.gradle`, along with Android platform-tools. On macOS, the
APK build helper looks for JDK 21 and defaults to `~/Library/Android/sdk` for
the Android SDK.

From the frontend repository root, install dependencies and build/sync the web app:

```bash
npm ci
npm run build:android
npm run android:apk
```

`build:android` builds the frontend and copies it into the Android project.
Without an explicit `VITE_API_URL`, it uses the computer's detected LAN address
and port `4000`. Make sure the backend is running and reachable by the device.

Choose the API URL explicitly when needed:

```bash
# Android emulator talking to an API on the development computer
VITE_API_URL=http://10.0.2.2:4000/api npm run build:android

# Physical device: replace with the development computer's LAN IP
VITE_API_URL=http://192.168.1.20:4000/api npm run build:android

# APK for a deployed backend (use the real HTTPS API URL)
VITE_API_URL=https://api.example.com/api npm run build:android
```

Then compile and install the debug APK:

```bash
npm run android:apk
adb devices
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`. The generated
debug APK is for testing; publishing through Google Play requires a signed
release build. Google sign-in through an embedded WebView is not supported by
Google, so use the configured demo login for development or implement native
Google sign-in for a production APK.

## Build and download the APK from GitHub

The frontend repository includes a GitHub Actions workflow at
`.github/workflows/build-apk.yml`. It builds the debug APK on pushes and can
also be started manually.

1. Push the workflow and frontend code to the frontend GitHub repository.
2. In that repository, open **Settings > Secrets and variables > Actions >
   Variables** and add:
   - `VITE_API_URL`: your deployed backend URL ending in `/api`.
   - `VITE_GOOGLE_CLIENT_ID`: your Google Web Client ID (optional if Google
     login is not configured).
3. Open **Actions > Build Android APK > Run workflow** to start a build
   manually. Frontend changes also trigger a build automatically.
4. Open the completed workflow run and download
   `san-vibe-on-debug-apk` from the **Artifacts** section.

The artifact is a debug APK for testing, not a signed Google Play release.
GitHub keeps the workflow artifact for 14 days.

/**
 * Builds the web app and syncs it into the Android project.
 *
 * Usage:
 *   npm run build:android                 # auto-detects your LAN IP
 *   VITE_API_URL=http://10.0.2.2:4000/api npm run build:android
 *
 * The APK talks to the Express server over your local network, so the phone
 * and this computer must be on the same Wi-Fi.
 */
import { spawnSync } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function lanAddress() {
  for (const [name, addrs] of Object.entries(networkInterfaces())) {
    if (!/^en\d+$/.test(name)) continue
    for (const addr of addrs ?? []) {
      if (addr.family === 'IPv4' && !addr.internal) return addr.address
    }
  }
  return '127.0.0.1'
}

const apiUrl =
  process.env.VITE_API_URL || `http://${lanAddress()}:4000/api`

console.log(`[android] API URL: ${apiUrl}`)
console.log('[android] building web app...')

const run = (cmd, args, cwd = root) => {
  const result = spawnSync(cmd, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, VITE_API_URL: apiUrl },
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run('npm', ['run', 'build'])
run('npx', ['cap', 'sync', 'android'])

console.log('\n[android] web assets synced. Build the APK with:')
console.log(`  cd "${path.join(root, 'android')}" && ./gradlew assembleDebug`)
console.log(
  `  open "${path.join(root, 'android/app/build/outputs/apk/debug/app-debug.apk')}"\n`,
)

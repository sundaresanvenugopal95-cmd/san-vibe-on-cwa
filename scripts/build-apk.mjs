/**
 * Compiles the debug APK. Locates the Homebrew JDK 21 + Android SDK
 * automatically so it works without editing your shell profile.
 *
 * Usage: npm run android:apk
 */
import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const androidDir = path.join(root, 'android')

const javaCandidates = [
  process.env.JAVA_HOME,
  '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
  '/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home',
  '/opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home',
].filter(Boolean)

const javaHome = javaCandidates.find((p) =>
  existsSync(path.join(p, 'bin', 'java')),
)

if (!javaHome) {
  console.error(
    'JDK 21 not found. Install it with:\n  brew install openjdk@21\n' +
      'or set JAVA_HOME to your JDK 21 home.',
  )
  process.exit(1)
}

const androidHome =
  process.env.ANDROID_HOME || path.join(homedir(), 'Library', 'Android', 'sdk')

if (!existsSync(path.join(androidHome, 'platform-tools'))) {
  console.error(
    `Android SDK not found at ${androidHome}.\n` +
      'See README → Android APK → One-time toolchain setup.',
  )
  process.exit(1)
}

// Keep Gradle pointed at this machine's SDK.
writeFileSync(
  path.join(androidDir, 'local.properties'),
  `sdk.dir=${androidHome}\n`,
)

console.log(`[apk] JAVA_HOME=${javaHome}`)
console.log(`[apk] ANDROID_HOME=${androidHome}`)

const result = spawnSync('./gradlew', ['assembleDebug'], {
  cwd: androidDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    JAVA_HOME: javaHome,
    ANDROID_HOME: androidHome,
    PATH: `${path.join(javaHome, 'bin')}:${path.join(androidHome, 'platform-tools')}:${process.env.PATH ?? ''}`,
  },
})

if (result.status !== 0) process.exit(result.status ?? 1)

const apk = path.join(
  androidDir,
  'app',
  'build',
  'outputs',
  'apk',
  'debug',
  'app-debug.apk',
)

console.log(`\n[apk] built: ${apk}`)
console.log('[apk] install on a connected device:')
console.log(`  ${path.join(androidHome, 'platform-tools', 'adb')} install "${apk}"`)

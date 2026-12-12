import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.sanvibeon.app',
  appName: 'San Vibe On',
  webDir: 'dist',
  server: {
    // Allows the WebView to call a local http:// API during development.
    // Use HTTPS in production and set this to false.
    cleartext: true,
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: true,
  },
}

export default config

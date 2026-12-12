import type { Config } from 'tailwindcss'

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        vibeYellow: '#FFD700',
        vibeBlack: '#1A1A1A',
        vibeDark: '#0D0D0D',
        vibeLight: '#F5F5F5',
      },
    },
  },
} satisfies Config

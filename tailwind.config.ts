import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#D4A843',
          600: '#b8860b',
          700: '#92630a',
          800: '#78350f',
          900: '#451a03',
        },
        radar: {
          bg: '#0a0a0a',
          surface: '#111111',
          card: '#181818',
          border: '#2a2a2a',
          muted: '#3a3a3a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #D4A843 0%, #b8860b 100%)',
      }
    },
  },
  plugins: [],
}
export default config

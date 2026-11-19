/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: '#03040A',
        space: {
          black: '#070B12',
          navy: '#0B1220',
          dark: '#070B12',
          secondary: '#0B1220',
          card: 'rgba(17, 26, 40, 0.75)',
          surface: '#111A28',
          raised: '#192435',
          border: 'rgba(255, 255, 255, 0.09)',
        },
        solar: {
          orange: '#FF6A27',
          amber: '#FFB14A',
          glow: '#FFA347',
        },
        signal: {
          cyan: '#48D8FF',
          blue: '#48D8FF',
        },
        cosmic: {
          blue: '#48D8FF',
          cyan: '#48D8FF',
          violet: '#A78BFA',
          emerald: '#10B981',
          rose: '#F43F5E',
        },
        text: {
          primary: '#F4F7FB',
          secondary: '#95A3B8',
          muted: '#95A3B8',
          subtle: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 40s linear infinite',
        'spin-reverse': 'spinReverse 50s linear infinite',
        'radar-sweep': 'radarSweep 4s linear infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
      },
      keyframes: {
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        spinReverse: {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.9' },
        }
      }
    },
  },
  plugins: [],
}

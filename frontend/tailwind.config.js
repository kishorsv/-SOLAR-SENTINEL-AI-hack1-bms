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
        space: {
          dark: '#070B16',       // Main background
          secondary: '#0B1224',  // Secondary background
          card: 'rgba(17, 27, 48, 0.75)', // Card surface
          surface: '#111B30',
          border: 'rgba(148, 163, 184, 0.16)', // Border
        },
        solar: {
          orange: '#FF8A32',     // Primary accent
          amber: '#F59E0B',
          glow: '#FFA347',
        },
        cosmic: {
          blue: '#4DA3FF',       // Secondary accent
          cyan: '#38BDF8',
          violet: '#A78BFA',     // Highlight
          emerald: '#10B981',
          rose: '#F43F5E',
        },
        text: {
          main: '#F8FAFC',
          muted: '#94A3B8',
          subtle: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 30s linear infinite',
        'radar-sweep': 'radarSweep 4s linear infinite',
      },
      keyframes: {
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}

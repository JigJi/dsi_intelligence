/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          900: '#050a15',
          800: '#0a1224',
          700: '#111b34',
          600: '#18254a',
        },
        dsi: {
          navy: '#0a1e4a',
          gold: '#d4a017',
          red: '#e23c3c',
          amber: '#f59e0b',
          green: '#10b981',
          cyan: '#22d3ee',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', '"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(34, 211, 238, 0.25)',
        'glow-gold': '0 0 20px rgba(212, 160, 23, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}

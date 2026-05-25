/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0A0E1A',
          900: '#0D1117',
          800: '#111827',
          700: '#1a2234',
          600: '#1E2D45',
          500: '#243450',
        },
        cyan: {
          400: '#00D4FF',
          500: '#00BBE0',
          600: '#009FBF',
        },
        amber: {
          400: '#F59E0B',
          500: '#D97706',
        },
        emerald: {
          400: '#10B981',
          500: '#059669',
        },
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'shimmer': 'shimmer 1.5s infinite',
        'gauge': 'gauge 1.2s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        gauge: {
          from: { strokeDashoffset: '339' },
        }
      },
      boxShadow: {
        'cyan': '0 0 20px rgba(0, 212, 255, 0.15)',
        'cyan-lg': '0 0 40px rgba(0, 212, 255, 0.25)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
      }
    },
  },
  plugins: [],
}

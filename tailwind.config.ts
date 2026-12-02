/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope Variable', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Manrope Variable', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      screens: {
        xs: '420px',
        '3xl': '1680px',
      },
      opacity: {
        8: '0.08',
        12: '0.12',
        15: '0.15',
        16: '0.16',
        18: '0.18',
        22: '0.22',
        28: '0.28',
        32: '0.32',
        35: '0.35',
        38: '0.38',
        42: '0.42',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        68: '0.68',
        72: '0.72',
        78: '0.78',
        82: '0.82',
        85: '0.85',
        88: '0.88',
        92: '0.92',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        soft: '0 24px 70px -28px rgba(0, 0, 0, 0.45)',
        glow: '0 0 60px -12px rgba(99, 190, 255, 0.45)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -10px, 0)' },
        },
        drift: {
          '0%': { transform: 'translate3d(-4%, 0, 0)' },
          '50%': { transform: 'translate3d(4%, -2%, 0)' },
          '100%': { transform: 'translate3d(-4%, 0, 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
        'rain-drop': {
          '0%': { transform: 'translate3d(0, -40px, 0)', opacity: '0' },
          '15%': { opacity: '0.8' },
          '85%': { opacity: '0.55' },
          '100%': { transform: 'translate3d(-20px, 220px, 0)', opacity: '0' },
        },
        'snow-fall': {
          '0%': { transform: 'translate3d(0, -20px, 0) rotate(0deg)', opacity: '0' },
          '15%': { opacity: '0.9' },
          '100%': { transform: 'translate3d(22px, 220px, 0) rotate(180deg)', opacity: '0' },
        },
        lightning: {
          '0%, 92%, 96%, 100%': { opacity: '0' },
          '93%, 95%': { opacity: '0.5' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.15', transform: 'scale(0.85)' },
          '50%': { opacity: '0.85', transform: 'scale(1)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        drift: 'drift 24s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
        'spin-slow': 'spin-slow 28s linear infinite',
        'pulse-soft': 'pulse-soft 5s ease-in-out infinite',
        'rain-drop': 'rain-drop 1.5s linear infinite',
        'snow-fall': 'snow-fall 5s linear infinite',
        lightning: 'lightning 12s ease-in-out infinite',
        twinkle: 'twinkle 4s ease-in-out infinite',
        'fade-up': 'fade-up 0.45s ease-out both',
      },
    },
  },
  plugins: [],
}

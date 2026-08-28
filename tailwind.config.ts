import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
    },
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F6F2EA',
          50: '#FDFCFA',
          100: '#F6F2EA',
          200: '#EDE6D6',
        },
        charcoal: {
          DEFAULT: '#171310',
          50: '#F4F2F0',
          100: '#DCD6D0',
          400: '#7A716A',
          600: '#443C36',
          700: '#2E2925',
          800: '#211C19',
          900: '#171310',
          950: '#0F0C0A',
        },
        bronze: {
          DEFAULT: '#C79A5B',
          100: '#F2E4C9',
          200: '#E5CB9C',
          300: '#D8B378',
          400: '#C79A5B',
          500: '#AD7F44',
          600: '#8C6535',
        },
        brown: {
          DEFAULT: '#4A342A',
          400: '#6B4B3A',
          600: '#4A342A',
          800: '#301F18',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      /* Tailwind's default opacity scale is coarse; the design system leans on
         hairline borders and very low-alpha overlays, so the in-between steps
         used across the UI are registered here. */
      opacity: {
        4: '0.04',
        6: '0.06',
        8: '0.08',
        12: '0.12',
        15: '0.15',
        18: '0.18',
        35: '0.35',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        85: '0.85',
        97: '0.97',
      },
      letterSpacing: {
        widest2: '0.28em',
      },
      backgroundImage: {
        grain: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        premium: '0 30px 60px -20px rgba(23, 19, 16, 0.35)',
        glow: '0 0 0 1px rgba(199,154,91,0.35), 0 20px 40px -12px rgba(199,154,91,0.25)',
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'spin-slow': 'spin 18s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config

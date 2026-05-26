/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50:  '#FDFBF6',
          100: '#FBF8F3',
          200: '#F4EDE0',
          300: '#E9DEC8',
        },
        ink: {
          900: '#1A1A1A',
          700: '#3A352F',
          500: '#6B655B',
          400: '#8B847A',
        },
        flame: {
          400: '#FF8A5C',
          500: '#FF6B35',
          600: '#E85420',
        },
        honey: {
          400: '#F4C361',
          500: '#F4A261',
          600: '#D4823F',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        'mega': ['clamp(3rem, 9vw, 7rem)', { lineHeight: '0.95', letterSpacing: '-0.04em' }],
        'hero': ['clamp(2.25rem, 6vw, 4.5rem)', { lineHeight: '1.02', letterSpacing: '-0.03em' }],
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(26,26,26,0.04), 0 8px 24px -8px rgba(26,26,26,0.08)',
        'lift': '0 4px 12px -2px rgba(26,26,26,0.08), 0 16px 40px -8px rgba(255,107,53,0.12)',
        'inset-line': 'inset 0 -1px 0 0 rgba(26,26,26,0.06)',
      },
      animation: {
        'marquee': 'marquee 40s linear infinite',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
        'caret': 'caret 1s steps(1) infinite',
      },
      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
        },
        caret: {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}

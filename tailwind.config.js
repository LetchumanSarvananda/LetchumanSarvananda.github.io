/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#090F1D',
          900: '#0F172A', // Primary & Typography
          800: '#1E293B',
          700: '#334155',
          600: '#475569',
          500: '#64748B',
          400: '#94A3B8',
        },
        tealbio: {
          700: '#0F766E',
          600: '#0D9488', // Secondary & Brand Identity
          500: '#14B8A6',
          400: '#2DD4BF',
          100: '#CCFBF1',
          50: '#F0FDFA',
        },
        indigoacc: {
          700: '#4338CA',
          600: '#4F46E5', // Tech & Interactive Accent
          500: '#6366F1',
          400: '#818CF8',
          100: '#E0E7FF',
          50: '#EEF2FF',
        },
        ambercta: {
          700: '#B45309',
          600: '#D97706', // CTA & Highlights (sparingly)
          500: '#F59E0B',
          100: '#FEF3C7',
          50: '#FFFBEB',
        },
        ice: {
          50: '#F8FAFC', // 60% Main Background Canvas
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 26px -14px rgba(15, 23, 42, 0.12)',
        cardHover: '0 4px 10px rgba(15, 23, 42, 0.06), 0 20px 38px -16px rgba(15, 23, 42, 0.18)',
        navyGlow: '0 0 0 1px rgba(13, 148, 136, 0.35), 0 24px 56px -16px rgba(13, 148, 136, 0.3)',
        amberGlow: '0 10px 24px -8px rgba(217, 119, 6, 0.45)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light-blue design system (Spline-inspired)
        'bg-base':        '#E2F1FE',
        'bg-surface':     '#FFFFFF',
        'bg-surface-2':   '#F0F7FF',
        'border-surface': '#93C5FD',
        'border-light':   '#BFDBFE',
        'text-primary':   '#0F172A',
        'text-secondary': '#475569',
        'text-muted':     '#94A3B8',
        'accent-blue':    '#3B82F6',
        'accent-blue-hover': '#2563EB',
        'accent-blue-light': '#DBEAFE',
        // Role accent overrides (CSS var powered)
        'accent-primary':   'var(--accent-primary)',
        'accent-secondary': 'var(--accent-secondary)',
        'accent-hover':     'var(--accent-hover)',
        'border-tint':      'var(--border-tint)',
      },
      borderRadius: {
        'card':  '28px',
        'pill':  '9999px',
        'lg':    '16px',
        'md':    '10px',
        'sm':    '6px',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        heading: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(180deg, #E2F1FE 0%, #D5EAFF 100%)',
        'blue-gradient': 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(219,234,254,0.6) 100%)',
      },
      boxShadow: {
        'card':   '0 4px 32px rgba(59, 130, 246, 0.08), 0 1px 4px rgba(59, 130, 246, 0.06)',
        'card-hover': '0 12px 48px rgba(59, 130, 246, 0.14), 0 2px 8px rgba(59, 130, 246, 0.08)',
        'btn':    '0 4px 14px rgba(59, 130, 246, 0.35)',
        'btn-hover': '0 6px 20px rgba(37, 99, 235, 0.45)',
        'sidebar': '2px 0 20px rgba(59, 130, 246, 0.06)',
        'header':  '0 1px 20px rgba(59, 130, 246, 0.08)',
      },
      backdropBlur: {
        'xs': '4px',
      },
      animation: {
        'fade-in':   'fadeIn 0.5s ease-out',
        'slide-in':  'slideIn 0.3s ease-out',
        'float':     'float 6s ease-in-out infinite',
        'pulse-soft':'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to':   { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          'from': { transform: 'translateX(-100%)' },
          'to':   { transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
}

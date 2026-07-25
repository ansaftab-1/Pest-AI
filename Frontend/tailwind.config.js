/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bg-app': '#0E0A23',
        'bg-page': '#150F2E',
        'bg-surface': '#171230',
        'border-subtle': '#232045',
        'border-critical': '#E14B4B',

        'accent-primary': '#7B6CF6',
        'accent-primary-hover': '#8F82FF',
        'gradient-cta-start': '#AA95FE',
        'gradient-cta-end': '#6C63FF',

        'severity-critical': '#D9484F',
        'severity-critical-text': '#F0847E',
        'severity-warning': '#544BDA',
        'severity-info': '#59536D',
        'severity-resolved': '#8B87A0',

        'gradient-execute-start': '#FFC1B8',
        'gradient-execute-end': '#DA8883',
        'gradient-execute-text': '#2A1512',

        'text-primary': '#FFFFFF',
        'text-secondary': '#B5B0C9',
        'text-muted': '#726D8A',

        base: {
          950: '#0E0A23',
          900: '#150F2E',
          800: '#171230',
          700: '#232045',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 0 0 1px #232045',
        'outbreak-glow': '0 0 24px rgba(217,72,79,0.3)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}

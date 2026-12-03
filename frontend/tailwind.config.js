/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F8FAFC',
          light: '#FFFFFF',
          card: '#FFFFFF',
          dark: '#F1F5F9'
        },
        gluco: {
          black: '#0F172A',
          lime: '#ECFDF5',
          'lime-light': '#D1FAE5',
          blue: '#0F766E',
          'blue-light': '#CCFBF1',
          'blue-soft': '#F0FDFA',
          pink: '#E11D48',
          'pink-light': '#FFE4E6',
          yellow: '#FEF3C7',
          gray: '#E2E8F0',
          'gray-dark': '#64748B'
        }
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'brutal': '0 4px 16px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
        'brutal-lg': '0 12px 32px -4px rgba(15, 23, 42, 0.09), 0 4px 12px -2px rgba(15, 23, 42, 0.05)',
        'brutal-sm': '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
      },
      borderRadius: {
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      }
    },
  },
  plugins: [],
}

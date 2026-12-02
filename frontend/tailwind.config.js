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
          DEFAULT: '#F7F4EB',
          light: '#FAF8F2',
          card: '#FFFFFF',
          dark: '#EAE5D5'
        },
        gluco: {
          black: '#0F0F11',
          lime: '#D2F803',
          'lime-light': '#E8FF66',
          blue: '#2F54EB',
          'blue-light': '#D9E8F5',
          'blue-soft': '#CBE3FB',
          pink: '#FF5C7A',
          'pink-light': '#FFE2E8',
          yellow: '#FFE58F',
          gray: '#E3DFD4',
          'gray-dark': '#6B685E'
        }
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Anton', 'Oswald', 'sans-serif'],
        body: ['Inter', '"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        'brutal': '3px 3px 0px 0px #0F0F11',
        'brutal-lg': '5px 5px 0px 0px #0F0F11',
        'brutal-sm': '2px 2px 0px 0px #0F0F11',
      },
      borderRadius: {
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      }
    },
  },
  plugins: [],
}

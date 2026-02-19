/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f0ea',
          100: '#b3d1c0',
          200: '#80b397',
          300: '#4d946d',
          400: '#1a7544',
          500: '#1b663e', // Main primary color
          600: '#185a37',
          700: '#154f30',
          800: '#124429',
          900: '#0f3923',
        },
        secondary: {
          500: '#0c2d1c',
          600: '#092215',
          700: '#06170e',
          800: '#030b07',
          900: '#000000',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f0fe',
          100: '#d2e3fc',
          200: '#a8c7fa',
          300: '#74a7f5',
          400: '#4b87f0',
          500: '#2874f0',
          600: '#1a5fd4',
          700: '#1050b8',
          800: '#0a3d8f',
          900: '#062d6e',
        },
        flipkart: {
          blue: '#2874f0',
          yellow: '#ff9f00',
          green: '#26a541',
          red: '#ff6161',
          bg: '#f1f3f6',
          text: '#212121',
          subtext: '#878787',
          border: '#e0e0e0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 4px 0 rgba(0,0,0,.08)',
        'card-hover': '0 4px 16px 0 rgba(0,0,0,.16)',
        'navbar': '0 2px 4px rgba(0,0,0,.16)',
      }
    }
  },
  plugins: []
}

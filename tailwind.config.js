/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#211c18',
        paper: '#f7f1e7',
        gold: '#b08d57',
        wine: '#7d4b4b',
        mist: '#e7dfd2'
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'serif'],
        sans: ['"Manrope"', 'sans-serif']
      },
      boxShadow: {
        soft: '0 20px 60px rgba(33, 28, 24, 0.12)'
      }
    }
  },
  plugins: []
};
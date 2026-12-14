/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#073B45',
          light: '#0C5260',
          dark: '#04282F',
        },
        secondary: {
          DEFAULT: '#F7D8E6',
          soft: '#FDF2F7',
        },
        accent: {
          DEFAULT: '#E9DDFC',
          soft: '#F5F0FE',
        },
        mint: {
          DEFAULT: '#DDF3EA',
          soft: '#EFFAF5',
        },
        surface: '#F8FAFC',
        ink: '#172554',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(7, 59, 69, 0.06), 0 1px 4px -1px rgba(7, 59, 69, 0.04)',
        soft: '0 10px 30px -5px rgba(7, 59, 69, 0.08)',
      },
    },
  },
  plugins: [],
};

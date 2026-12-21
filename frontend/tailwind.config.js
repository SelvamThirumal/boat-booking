/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0C3659',
          900: '#145285',
          800: '#1A68A6',
          700: '#2080C0',
          600: '#50B0E0',
        },
        teal: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
        },
        sand: {
          50: '#FAF7F2',
          100: '#F5EFE6',
          200: '#EAE0D0',
          300: '#D8C6AB',
          400: '#C4A882',
        },
      },
      fontFamily: {
        display: ['"Poppins"', 'system-ui', 'sans-serif'],
        sans: ['"Poppins"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 20px 50px -12px rgba(10, 25, 47, 0.16)',
        card: '0 10px 30px -10px rgba(10, 25, 47, 0.08)',
      },
    },
  },
  plugins: [],
};

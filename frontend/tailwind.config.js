/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050E1D',
          900: '#0A192F',
          800: '#0F2942',
          700: '#173A5E',
          600: '#214E7A',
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

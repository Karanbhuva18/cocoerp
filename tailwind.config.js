/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cocoa: {
          50: '#FDF8F3',
          100: '#F7EDE2',
          200: '#ECD8C4',
          300: '#DFBC9B',
          400: '#CC9668',
          500: '#B57442',
          600: '#8F532A',
          700: '#6D3C1D',
          800: '#4A2814',
          900: '#2E180C',
          950: '#1D0E06',
        },
        caramel: {
          100: '#FFF3E0',
          300: '#F5C17A',
          400: '#E5A24C',
          500: '#D1862E',
          600: '#AD671B',
        },
        cream: {
          50: '#FFFDFB',
          100: '#FAF3EB',
          200: '#F2E5D7',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        cocoa: '0 4px 20px -4px rgba(46, 24, 12, 0.12)',
        'cocoa-lg': '0 12px 32px -6px rgba(46, 24, 12, 0.18)',
      },
    },
  },
  plugins: [],
};

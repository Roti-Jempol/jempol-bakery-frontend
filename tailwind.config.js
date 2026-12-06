/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/features/**/*.{js,jsx}',
    './src/pages/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        honey: {
          DEFAULT: '#F4B93A',
          hover: '#EAA924',
          deep: '#DF9B24',
          light: '#FFD97A',
          pale: '#FFF0C2',
        },
        brown: {
          dark: '#4B2A16',
          darker: '#371D0E',
          medium: '#7B4A2A',
        },
        cream: {
          DEFAULT: '#FFF7E6',
          dark: '#FBEBCB',
          card: '#FFFBF1',
          border: '#EAD3A8',
        },
        status: {
          error: '#B43C32',
          success: '#2D6B48',
        },
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        btn: '12px',
        input: '12px',
        card: '18px',
        modal: '20px',
      },
    },
  },
  plugins: [],
};

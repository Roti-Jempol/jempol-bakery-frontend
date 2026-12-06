import animatePlugin from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Token semantik shadcn/ui dipetakan ke palet hangat Jempol Bakery
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Palet brand Jempol Bakery
        honey: {
          DEFAULT: '#F4B93A',
          hover: '#EAA924',
          deep: '#DF9B24',
          border: '#D99B1C',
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
          'error-border': '#962E25',
          'error-bg': '#FDECEA',
          success: '#2D6B48',
          'success-bg': '#EAF6EE',
        },
      },
      fontFamily: {
        sans: [
          'Nunito',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
      },
      borderRadius: {
        xs: '8px',
        btn: '10px',
        input: '12px',
        card: '18px',
        modal: '20px',
      },
      boxShadow: {
        btn: '0 1px 3px rgba(55, 29, 14, 0.09)',
        'btn-hover': '0 6px 14px rgba(55, 29, 14, 0.13)',
        'btn-active': '0 1px 2px rgba(55, 29, 14, 0.1)',
        card: '0 2px 10px rgba(75, 42, 22, 0.06)',
        'card-sm': '0 2px 6px rgba(75, 42, 22, 0.05)',
        float: '0 14px 32px rgba(75, 42, 22, 0.16)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translate(16px, 14px)' },
          '50%': { transform: 'translate(16px, 4px)' },
        },
        'float-alt': {
          '0%, 100%': { transform: 'translateY(0) rotate(-3deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'product-enter': {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
        'float-alt': 'float-alt 4.8s ease-in-out infinite',
        shimmer: 'shimmer 1.6s ease-in-out infinite',
        'product-enter': 'product-enter 420ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [animatePlugin],
};

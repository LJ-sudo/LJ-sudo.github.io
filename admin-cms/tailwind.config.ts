import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          800: '#143970',
          900: '#0D2B58',
          950: '#071A38',
        },
        royal: '#2563EB',
        canvas: '#F8FAFC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(13, 43, 88, 0.06), 0 1px 2px -1px rgba(13, 43, 88, 0.04)',
        elevated: '0 10px 30px -5px rgba(13, 43, 88, 0.12), 0 4px 12px -4px rgba(13, 43, 88, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;

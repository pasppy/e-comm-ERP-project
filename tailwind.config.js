/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F7',
        surface: '#FFFFFF',
        subtle: '#F2F0EC',
        ink: {
          DEFAULT: '#121210',
          secondary: '#57544E',
          muted: '#757169',
        },
        line: {
          DEFAULT: '#E5E2DC',
          strong: '#121210',
        },
        accent: {
          DEFAULT: '#8C4A27',
          hover: '#733B1D',
          soft: '#F6EDE7',
        },
        status: {
          success: '#1F5E3B',
          'success-soft': '#EBF5EF',
          error: '#B3261E',
          'error-soft': '#FDECEC',
        },
      },
      fontFamily: {
        display: ['"Gilda Display"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.14em',
      },
    },
  },
  plugins: [],
};

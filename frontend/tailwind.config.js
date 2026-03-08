/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        amdocs: {
          blue: '#003366',
          teal: '#00838f',
          light: '#e0f7fa',
        },
      },
    },
  },
  plugins: [],
};

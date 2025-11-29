/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        oswald: ['Oswald', 'sans-serif'],
        chakra: ['"Chakra Petch"', 'sans-serif'],
        teko: ['Teko', 'sans-serif'],
      },
      colors: {
        background: "#050505",
        surface: "#0a0a0a",
        border: "rgba(255,255,255,0.1)",
      }
    },
  },
  plugins: [],
}

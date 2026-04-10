/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Pastel-but-vivid palette
        canteen: {
          orange:  '#FF7043',
          peach:   '#FFAB91',
          mint:    '#4DB6AC',
          sky:     '#42A5F5',
          violet:  '#7C4DFF',
          rose:    '#EC407A',
          lime:    '#9CCC65',
          amber:   '#FFA726',
          indigo:  '#5C6BC0',
          teal:    '#26A69A',
        },
      },
    },
  },
  plugins: [],
}

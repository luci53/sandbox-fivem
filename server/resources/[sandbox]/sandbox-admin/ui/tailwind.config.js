module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E5A502',
          light: '#E8A933',
          dark: '#FA5800',
        },
        secondary: {
          DEFAULT: '#141414',
          light: '#1c1c1c',
          dark: '#0f0f0f',
        },
        border: '#e0e0e008',
      },
    },
  },
  plugins: [],
  important: true,
  corePlugins: {
    preflight: false,
  },
}

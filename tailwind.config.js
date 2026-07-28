/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#1B212F",
        surface: "#232B3D",
        surfaceLight: "#2C3547",
        ink: "#F3E7E2",
        muted: "#9AA3B8",
        primary: "#EF938E",
        secondary: "#6B393E",
        tertiary: "#522228",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2C2C2C",   // dark neutral (SSG)
        accent: "#C49A6C",    // coffee‑gold (PRD)
        green: "#2B5D34",     // Makmur Jaya dark green
        orange: "#D9822B",    // Makmur Jaya accent orange
        background: "#F7F3EE",
        cream: "#F5E9D3"
      },
      borderRadius: {
        xl: "16px"
      }
    }
  },
  plugins: []
};


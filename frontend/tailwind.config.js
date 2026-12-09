/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ['"Inter Tight"', '"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          50: "#fffaf6", 100: "#fbf1ea", 200: "#efe2d8", 300: "#d9c7ba", 400: "#a8958a",
          500: "#7d6c62", 600: "#5f5048", 700: "#4a3d36", 800: "#332924", 900: "#231b17", 950: "#140f0c",
        },
        brand: {
          50: "#fff6ef", 100: "#ffead9", 200: "#fed0ad", 300: "#fcb37c", 400: "#f99c55",
          500: "#f58634", 600: "#e26b17", 700: "#bb5412", 800: "#944315", 900: "#783815", 950: "#411a08",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(120,56,21,.04), 0 1px 3px rgba(120,56,21,.06)",
        lift: "0 12px 32px -12px rgba(120,56,21,.18)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0, transform: "translateY(4px)" }, to: { opacity: 1, transform: "none" } },
      },
      animation: { "fade-in": "fade-in .25s ease-out both" },
    },
  },
  plugins: [],
};

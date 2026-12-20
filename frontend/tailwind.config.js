/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#0B294B",
          "navy-dark": "#071D36",
          "navy-light": "#EBF2FA",
          teal: "#01AB96",
          "teal-dark": "#018F7D",
          "teal-light": "#E6F8F5",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07070a",
          900: "#0b0b10",
          800: "#121218",
          700: "#1a1a22",
          600: "#24242e",
        },
        silver: {
          50: "#f7f7f8",
          100: "#e9e9ec",
          200: "#d3d3d9",
          300: "#b7b8c0",
          400: "#9a9ba6",
          500: "#7d7e8a",
          600: "#5c5d68",
        },
        gilt: {
          400: "#cfd3d8",
          500: "#aeb4bd",
          600: "#8b93a0",
        },
      },
      fontFamily: {
        body: ["Vazirmatn", "Tahoma", "sans-serif"],
        display: ["Vazirmatn", "Tahoma", "sans-serif"],
        vazir: ["Vazirmatn", "Tahoma", "sans-serif"],
      },
      backgroundImage: {
        "silver-sheen":
          "linear-gradient(115deg, #7d7e8a 0%, #e9e9ec 28%, #f7f7f8 45%, #b7b8c0 62%, #5c5d68 100%)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(233,233,236,0.10) 0%, rgba(7,7,10,0) 60%)",
      },
      boxShadow: {
        silver: "0 0 40px -12px rgba(233,233,236,0.35)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        shimmer: "shimmer 6s linear infinite",
        "fade-up": "fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fade-in 0.8s ease forwards",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

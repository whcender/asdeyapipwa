import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#eff6ff", 100: "#dbeafe", 500: "#1677ff", 600: "#0866e5", 700: "#0755bd" },
      },
      boxShadow: { card: "0 8px 30px rgba(15, 23, 42, 0.06)" },
    },
  },
  plugins: [],
} satisfies Config;

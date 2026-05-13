import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#C9956A",
        secondary: "#F5EDE3",
        accent: "#8B5E52",
        background: "#FDF8F5",
        foreground: "#3D2B1F",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "serif"],
        sans: ["var(--font-dm-sans)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px rgba(139, 94, 82, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design system pulled from the Miro "Medical context" board
        brand: {
          DEFAULT: "#2a9d8f", // primary action / teal-green
          dark: "#21847a",
          light: "#e6f4f2",
        },
        warn: {
          DEFAULT: "#e9a820", // soft warning / yellow
          light: "#fbf3df",
        },
        danger: {
          DEFAULT: "#e76f51", // hard warning / contraindication / allergy
          light: "#fdeae4",
        },
      },
    },
  },
  plugins: [],
};

export default config;

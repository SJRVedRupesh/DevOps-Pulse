import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#050b18",
          900: "#081022",
          800: "#0d1830",
        },
      },
    },
  },
  plugins: [],
};

export default config;

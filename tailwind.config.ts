import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        line: "#d8e0ee",
        mist: "#f5f7fb",
        teal: "#0f766e",
        berry: "#a21caf"
      },
      boxShadow: {
        soft: "0 12px 34px rgba(23, 32, 51, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

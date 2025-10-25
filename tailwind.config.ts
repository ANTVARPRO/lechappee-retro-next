import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: { primary:"#16502d", primary2:"#205b33", accent:"#769960", beige:"#f5ebd2" },
      borderRadius: { "2xl":"1.25rem" }
    }
  },
  plugins: []
};
export default config;

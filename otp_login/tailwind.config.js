/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}", // Remix app folder
    "./extensions/theme-extension/src/**/*.{jsx,js,ts,tsx}",
    "./extension-widget-src/src/**/*.{jsx,js,ts,tsx}",
    "./extensions/extension-dev-src/src/**/*.{jsx,js,ts,tsx,html,css}",
    "./styles/**/*.{css,scss}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

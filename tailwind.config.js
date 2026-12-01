/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./application.html",
    "./app.html",
    "./alternative-tricount.html",
    "./alternative-splitwise.html",
    "./comparatif-applications-partage-depenses.html",
    "./en/**/*.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#06B6D4',
        accent: '#F97316',
        success: '#10B981',
        error: '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

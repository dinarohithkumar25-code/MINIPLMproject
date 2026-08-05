/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        plm: {
          dark: '#0f172a',
          sidebar: '#1e293b',
          card: '#1e293b',
          accent: '#0284c7',
          accentHover: '#0369a1',
          border: '#334155',
          text: '#f8fafc',
          muted: '#94a3b8',
          success: '#10b981',
          warning: '#f59e0b',
          danger: '#ef4444',
          info: '#3b82f6'
        }
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 藍色系主題
        'dashboard-primary-50': '#eff6ff',
        'dashboard-primary-100': '#dbeafe',
        'dashboard-primary-200': '#bfdbfe',
        'dashboard-primary-300': '#93c5fd',
        'dashboard-primary-400': '#60a5fa',
        'dashboard-primary-500': '#3b82f6',
        'dashboard-primary-600': '#2563eb',
        'dashboard-primary-700': '#1d4ed8',
        'dashboard-primary-800': '#1e40af',
        'dashboard-primary-900': '#1e3a8a',
        'dashboard-primary-950': '#172554',
        'dashboard-secondary-50': '#f0f9ff',
        'dashboard-secondary-100': '#e0f2fe',
        'dashboard-secondary-200': '#bae6fd',
        'dashboard-secondary-300': '#7dd3fc',
        'dashboard-secondary-400': '#38bdf8',
        'dashboard-secondary-500': '#0ea5e9',
        'dashboard-secondary-600': '#0284c7',
        'dashboard-secondary-700': '#0369a1',
        'dashboard-secondary-800': '#075985',
        'dashboard-secondary-900': '#0c4a6e',
        'dashboard-secondary-950': '#082f49'
      },
      boxShadow: {
        'dashboard': '0 4px 20px rgba(59, 130, 246, 0.15)',
        'widget': '0 2px 12px rgba(59, 130, 246, 0.1)',
      }
    },
  },
}
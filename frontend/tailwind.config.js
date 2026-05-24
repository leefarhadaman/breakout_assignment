/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#6366F1',
        'primary-dark': '#4F46E5',
        surface: '#F8FAFC',
        card: '#FFFFFF',
        border: '#E2E8F0',
        muted: '#94A3B8',
        // Channel colours
        whatsapp: '#22C55E',
        email: '#3B82F6',
        call: '#F59E0B',
        // Status colours
        'status-new': '#3B82F6',
        'status-qualified': '#22C55E',
        'status-escalated': '#EF4444',
        'status-open': '#8B5CF6',
        'status-pending': '#94A3B8',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Merriweather', 'serif'],
            },
            colors: {
                bg: {
                    warm: '#FBF7F2',
                    card: '#FFFFFF',
                },
                cta: {
                    beige: '#E8DDD0',
                    hover: '#DCC5B0'
                },
                // Pastel Palette
                journal: {
                    task: '#BFDBFE', // blue-200ish
                    event: '#BBF7D0', // green-200ish
                    note: '#FEF08A', // yellow-200ish
                    completed: '#E5E7EB', // gray-200ish
                    migrated: '#FED7AA', // orange-200ish
                    priority: '#FECDD3',
                    important: '#FDE68A',
                    question: '#E0E7FF',
                    dot: '#F1F5F9',

                    // Vintage Notebook Theme
                    ink: '#2A2A2A',       // Almost black, soft charcoal
                    paper: '#FDFBF7',     // Warm cream notebook page
                    'paper-dark': '#F5EFE0', // Slightly darker for cards/tabs
                    'antique-border': '#E5E0D0', // Thin borders

                    // UI Structural (New)
                    primary: "#6366F1",   // indigo-500
                    bg: "#F8FAFC",        // page background
                    card: "#FFFFFF",      // card background
                    muted: "#94A3B8",     // muted text
                    accent: "#60A5FA",    // accent
                    danger: "#EF4444",    // danger
                    question: '#E0E7FF', // indigo-200ish
                    dot: '#F1F5F9', // slate-200ish
                }
            },
            borderRadius: {
                'xl-2': '12px',
                'xl-3': '16px'
            },
            boxShadow: {
                'soft-sm': '0 1px 2px rgba(2,6,23,0.04)',
                'soft-md': '0 6px 18px rgba(15,23,42,0.06)'
            },
        },
    },
    plugins: [
        // require("tailwindcss-animate")
    ],
}

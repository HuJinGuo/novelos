/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
        "./views/**/*.{vue,js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                primary: "#6366F1",
                "primary-glow": "#818cf8",
                "background-light": "#f6f6f8",
                "background-dark": "#0f0e17",
                "surface-dark": "#1a1926",
                "surface-highlight": "#2a283e",
                "text-secondary": "#9492a8",
                "text-body": "#c4c2e0",
                accent: "#06b6d4",
                warning: "#f59e0b",
                success: "#10b981",
                info: "#3b82f6"
            },
            fontFamily: {
                display: ["Inter", "Noto Sans SC", "sans-serif"],
                body: ["Inter", "Noto Sans SC", "sans-serif"],
                mono: ["JetBrains Mono", "monospace"],
                serif: ["Noto Serif SC", "serif"],
            },
            animation: {
                "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "cursor-blink": "blink 1s step-end infinite",
                "shimmer": "shimmer 2s infinite"
            },
            keyframes: {
                blink: {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0" },
                },
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' },
                }
            },
            boxShadow: {
                'glow': '0 0 15px rgba(99, 102, 241, 0.5)',
                'book': '0 20px 50px -12px rgba(0, 0, 0, 0.8)',
            }
        },
    },
    plugins: [],
}

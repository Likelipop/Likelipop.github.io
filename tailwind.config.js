/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: "#000000",
          green: "#00FF41",
          darkGreen: "#008F11",
          dimGreen: "#003B00",
          amber: "#FFB000",
          red: "#FF0000"
        },
        cyber: {
          bg: "#080a0f",
          card: "#0d111a",
          border: "#1e293b",
          cyan: "#06b6d4",
          green: "#10b981",
          purple: "#a855f7",
          amber: "#f59e0b",
          pink: "#ec4899",
        },
      },
      fontFamily: {
        mono: ["var(--font-mono)", "JetBrains Mono", "Fira Code", "Courier New", "monospace"],
        sans: ["var(--font-sans)", "Inter", "sans-serif"],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'blink': 'blink 1s step-end infinite',
        'scanlines': 'scanlines 8s linear infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(6, 182, 212, 0.4)' },
          '100%': { boxShadow: '0 0 20px rgba(6, 182, 212, 0.8), 0 0 30px rgba(168, 85, 247, 0.4)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        scanlines: {
          '0%': { backgroundPosition: '0 50%' },
          '100%': { backgroundPosition: '0 0' },
        }
      },
    },
  },
  plugins: [],
};

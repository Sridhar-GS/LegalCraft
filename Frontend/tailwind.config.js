/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Inter", "sans-serif"],
                display: ["Outfit", "sans-serif"],
            },
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                brand: {
                    50: "#F0F5FF", // Lightest blue for backgrounds
                    100: "#E0EBFF",
                    200: "#C7DFFF",
                    300: "#9EC4FF",
                    400: "#6DA0FF",
                    500: "#3B82F6", // Secondary Blue (Accents)
                    600: "#1F3A5F", // PRIMARY BLUE (Buttons, Links)
                    700: "#3B82F6", // SECONDARY BLUE (Hover State per instructions)
                    800: "#1F3A5F", // Primary (Darker usage)
                    900: "#1F3A5F", // Primary (Headers)
                    950: "#0F172A", // Text Primary
                },
            },
        },
    },
    plugins: [],
};

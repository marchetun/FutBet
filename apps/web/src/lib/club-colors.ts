const COLOR_MAP: Record<string, string> = {
    red: "#dc2626",
    white: "#ffffff",
    black: "#000000",
    blue: "#2563eb",
    green: "#16a34a",
    yellow: "#facc15",
    orange: "#f97316",
    purple: "#9333ea",
    gold: "#d4af37",
    navy: "#172554",
    "navy blue": "#172554",
    "sky blue": "#38bdf8",
    "light blue": "#38bdf8",
    maroon: "#800000",
    claret: "#800020",
    grey: "#6b7280",
    gray: "#6b7280",
    pink: "#ec4899",
};

export function getClubColors(clubColors: string | null) {

    const colors = (clubColors ?? "")
        .split("/")
        .map(color => color.trim().toLowerCase())
        .map(color => COLOR_MAP[color])
        .filter(Boolean);

    return {
        primary: colors[0] ?? "#ffffff",
        secondary: colors[1] ?? colors[0] ?? "#ffffff",
        tertiary: colors[2] ?? "#000000",
    };
}
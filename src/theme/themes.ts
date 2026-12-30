export type ThemeId = "obsidian" | "azure";
export type ThemeMode = "dark" | "light";

export interface ThemeOption {
  id: ThemeId;
  mode: ThemeMode;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  browserColor: string;
}

export const THEMES: ThemeOption[] = [
  {
    id: "obsidian",
    mode: "dark",
    name: "Obsidian",
    shortName: "Dark",
    tagline: "Dark theme",
    description: "Inky navy, champagne gold, and quiet confidence.",
    browserColor: "#070a12",
  },
  {
    id: "azure",
    mode: "light",
    name: "Azure",
    shortName: "Light",
    tagline: "Light theme",
    description: "Airy porcelain surfaces, crisp cobalt, and glassy depth.",
    browserColor: "#edf3fd",
  },
];

export const DEFAULT_THEME: ThemeId = "obsidian";
export const THEME_STORAGE_KEY = "rbc-theme";

export function isThemeId(value: unknown): value is ThemeId {
  return value === "obsidian" || value === "azure";
}

export function resolveInitialTheme(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME;

  const fromQuery = new URLSearchParams(window.location.search).get("theme");
  if (isThemeId(fromQuery)) return fromQuery;

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemeId(stored)) return stored;
  } catch {
    // Storage can be unavailable in private or restricted modes.
  }

  return DEFAULT_THEME;
}

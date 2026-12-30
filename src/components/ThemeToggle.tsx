import { Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

function ThemeToggle({ className = "" }: { className?: string }) {
  const { isDark, toggleTheme } = useTheme();

  const modeLabel = isDark ? "Dark" : "Light";
  const title = isDark
    ? "Obsidian dark theme — switch to light"
    : "Azure light theme — switch to dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!isDark}
      aria-label={
        isDark ? "Switch to light theme (Azure)" : "Switch to dark theme (Obsidian)"
      }
      title={title}
      onClick={toggleTheme}
      data-mode={isDark ? "dark" : "light"}
      className={`theme-toggle ${className}`}
    >
      <span className="theme-toggle-track" aria-hidden="true">
        <Sun className="theme-toggle-icon theme-toggle-icon-sun" />
        <span className="theme-toggle-thumb" />
        <Moon className="theme-toggle-icon theme-toggle-icon-moon" />
      </span>
      <span className="theme-toggle-label">{modeLabel}</span>
    </button>
  );
}

export default ThemeToggle;

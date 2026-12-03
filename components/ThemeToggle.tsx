"use client";

import { Moon, Sun } from "lucide-react";
import { COLOR_THEME_KEY, getColorTheme } from "@/lib/color-theme";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  function toggleTheme() {
    const theme = getColorTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(COLOR_THEME_KEY, theme);
    } catch {
      // The toggle still works for this page when storage is unavailable.
    }
  }

  return (
    <button type="button" className={`chirp-icon-button ${className}`} onClick={toggleTheme} title="Toggle color theme">
      <span className="chirp-theme-to-dark">
        <Moon size={19} aria-hidden="true" />
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="chirp-theme-to-light">
        <Sun size={19} aria-hidden="true" />
        <span className="sr-only">Switch to light mode</span>
      </span>
    </button>
  );
}

export const COLOR_THEME_KEY = "chirp-color-theme";

export function getColorTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function subscribeToColorTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export const initializeColorTheme = `
  try {
    if (localStorage.getItem(${JSON.stringify(COLOR_THEME_KEY)}) === "dark") {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {}
`;

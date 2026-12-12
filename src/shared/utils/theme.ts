export type Theme = "Light" | "Dark";

const getTheme = (): Theme => {
  if (typeof window === "undefined") return "Light";
  return (window.localStorage.getItem("Theme") as Theme) ?? "Light";
};

const saveTheme = (Theme: Theme): void => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("Theme", Theme);
};

const applyTheme = (Theme: Theme) => {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", Theme === "Dark");
};

export { getTheme, saveTheme, applyTheme };

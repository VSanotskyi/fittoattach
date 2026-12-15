export const themeKey = "fit-to-attach:theme";

export const themeLabels = {
  en: { label: "Theme", light: "Light", dark: "Dark", system: "System" },
  de: { label: "Farbschema", light: "Hell", dark: "Dunkel", system: "System" },
  fr: { label: "Thème", light: "Clair", dark: "Sombre", system: "Système" },
  it: { label: "Tema", light: "Chiaro", dark: "Scuro", system: "Sistema" },
  es: { label: "Tema", light: "Claro", dark: "Oscuro", system: "Sistema" },
  uk: { label: "Тема", light: "Світла", dark: "Темна", system: "Системна" },
};

export function preference(value: unknown) {
  return value === "dark" || value === "light" ? value : "system";
}

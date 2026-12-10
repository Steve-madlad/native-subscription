import { Appearance, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export type ThemeChoice = "system" | "light" | "dark";

const webThemeValues: Record<Exclude<ThemeChoice, "system">, Record<string, string>> = {
  light: {
    "--background": "#fff9e3",
    "--foreground": "#081126",
    "--card": "#fff8e7",
    "--muted": "#f6eecf",
    "--muted-foreground": "rgba(0, 0, 0, 0.6)",
    "--primary": "#081126",
    "--border": "rgba(0, 0, 0, 0.1)",
    "--accent-foreground": "#081126",
  },
  dark: {
    "--background": "#111827",
    "--foreground": "#f9fafb",
    "--card": "#1f2937",
    "--muted": "#374151",
    "--muted-foreground": "#c3cad5",
    "--primary": "#f9fafb",
    "--border": "rgba(255, 255, 255, 0.14)",
    "--accent-foreground": "#ffffff",
  },
};

export function applyTheme(choice: ThemeChoice): void {
  Appearance.setColorScheme(choice === "system" ? "auto" : choice);
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.colorScheme = choice === "system" ? "" : choice;
  const values = choice === "system" ? null : webThemeValues[choice];
  for (const key of Object.keys(webThemeValues.light)) {
    if (values) root.style.setProperty(key, values[key]);
    else root.style.removeProperty(key);
  }
}

export async function getPreference(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

export async function setPreference(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

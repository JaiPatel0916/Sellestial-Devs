import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { local } from "@/lib/storage";

const THEME_KEY = "sd_theme";
const THEME_COLORS = { light: "#F7F6F2", dark: "#0B0E12" };
const DARK_QUERY = "(prefers-color-scheme: dark)";

const ThemeContext = createContext(null);

const readPreference = () => {
  const saved = local.get(THEME_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
};

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(readPreference);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(DARK_QUERY).matches);
  const theme = preference === "system" ? (systemDark ? "dark" : "light") : preference;

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event) => setSystemDark(event.matches);
    query.addEventListener("change", onChange);
    // Keeps other open tabs in step.
    const onStorage = (event) => event.key === THEME_KEY && setPreference(readPreference());
    window.addEventListener("storage", onStorage);
    return () => {
      query.removeEventListener("change", onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  }, [theme]);

  const chooseTheme = useCallback((next) => {
    if (next === "system") {
      local.remove(THEME_KEY);
    } else {
      local.set(THEME_KEY, next);
    }
    setPreference(next);
  }, []);

  const value = useMemo(() => ({ theme, preference, chooseTheme }), [theme, preference, chooseTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);


import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => {
      const stored = localStorage.getItem(storageKey) as Theme;
      return stored === "system" ? "light" : (stored || defaultTheme);
    }
  );

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove all theme classes first
    root.classList.remove("light", "dark");
    
    // Force the theme (no system detection)
    const actualTheme = theme === "system" ? "light" : theme;
    root.classList.add(actualTheme);
    
    // Also set data attribute for better CSS targeting
    root.setAttribute('data-theme', actualTheme);
    
  }, [theme]);

  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      // Don't allow system theme, force light/dark only
      const actualTheme = newTheme === "system" ? "light" : newTheme;
      localStorage.setItem(storageKey, actualTheme);
      setTheme(actualTheme);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};

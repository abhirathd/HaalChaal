import { useEffect, useState } from "react";
import { useTheme } from "@/hooks/use-theme";

/** Reads the real colour values of CSS tokens such as "--neel", refreshed when the theme changes. */
export function useTokenColors(names: string[]): string[] {
  const { theme } = useTheme();
  const [colors, setColors] = useState<string[]>([]);
  const key = names.join(",");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const styles = getComputedStyle(document.documentElement);
      setColors(key.split(",").map((name) => styles.getPropertyValue(name).trim()));
    });
    return () => cancelAnimationFrame(frame);
  }, [key, theme]);

  return colors;
}

"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Locale } from "./locales";
import { themeKey, preference, themeLabels } from "./theme";

function apply(value: unknown) {
  const theme = preference(value);
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

function subscribe(notify: () => void) {
  function sync(event: StorageEvent) {
    if (event.key !== themeKey && event.key !== null) return;
    apply(event.newValue);
    notify();
  }
  window.addEventListener("storage", sync);
  window.addEventListener("themechange", notify);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener("themechange", notify);
  };
}

function change(value: string) {
  apply(value);
  window.dispatchEvent(new Event("themechange"));
  try {
    if (value === "system") localStorage.removeItem(themeKey);
    else localStorage.setItem(themeKey, value);
  } catch {
    // The document still reflects this choice when storage is unavailable.
  }
}

const options = [
  ["light", Sun],
  ["dark", Moon],
  ["system", Monitor],
] as const;
export function ThemePicker({ locale }: { locale: Locale }) {
  const t = themeLabels[locale];
  const theme = useSyncExternalStore(
    subscribe,
    () => preference(document.documentElement.dataset.theme),
    () => "system" as const,
  );
  return (
    <Select value={theme} onValueChange={change}>
      <SelectTrigger
        aria-label={t.label}
        title={t.label + " · " + t[theme]}
        className="w-11 shrink-0 justify-center p-0 [&>svg:last-child]:hidden [@media(scripting:none)]:hidden"
      >
        <SelectValue>
          <span className="sr-only">{t[theme]}</span>
          <Sun className="size-5 dark:hidden" aria-hidden />
          <Moon className="hidden size-5 dark:block" aria-hidden />
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectGroup>
          {options.map(([value, Icon]) => (
            <SelectItem key={value} value={value}>
              <Icon className="size-4" aria-hidden />
              {t[value]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

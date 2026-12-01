"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "system", label: "Sistema", icon: Monitor },
  { value: "dark", label: "Oscuro", icon: Moon },
] as const;

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={cn(
          "h-9 w-[108px] rounded-full border border-border bg-surface-2",
          className,
        )}
        aria-hidden
      />
    );
  }

  return (
    <div
      className={cn(
        "relative flex h-9 items-center gap-0.5 rounded-full border border-border bg-surface-2 p-1",
        className,
      )}
      role="group"
      aria-label="Tema de la interfaz"
    >
      {OPTIONS.map((option) => {
        const active = theme === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            aria-label={`Tema ${option.label.toLowerCase()}`}
            aria-pressed={active}
            title={option.label}
            className={cn(
              "relative flex h-7 w-8 items-center justify-center rounded-full transition-colors duration-150",
              active ? "text-accent" : "text-faint hover:text-muted",
            )}
          >
            {active ? (
              <motion.span
                layoutId="theme-thumb"
                className="absolute inset-0 rounded-full bg-surface shadow-soft"
                transition={{ type: "spring", bounce: 0, duration: 0.32 }}
              />
            ) : null}
            <Icon className="relative size-3.5" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

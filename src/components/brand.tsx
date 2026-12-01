import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-accent to-accent-hover text-on-accent shadow-soft ring-1 ring-inset ring-white/20",
        className,
      )}
      aria-hidden
    >
      <Check className="size-4.5" strokeWidth={2.6} />
    </span>
  );
}

export function Brand({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Tareas</span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-faint">
            Proyectos
          </span>
        </span>
      )}
    </span>
  );
}

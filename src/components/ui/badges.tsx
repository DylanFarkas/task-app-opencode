import { Bug, CheckSquare } from "lucide-react";
import {
  PRIORITY_META,
  STATUS_META,
  TYPE_META,
} from "@/lib/constants";
import type { TaskPriority, TaskStatus, TaskType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PriorityBadge({
  priority,
  className,
  withLabel = true,
}: {
  priority: TaskPriority;
  className?: string;
  withLabel?: boolean;
}) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium",
        meta.tone,
        className,
      )}
      title={`Prioridad ${meta.label.toLowerCase()}`}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {withLabel ? meta.label : null}
    </span>
  );
}

export function StatusPill({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
        meta.tone,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function TypeBadge({
  type,
  className,
}: {
  type: TaskType;
  className?: string;
}) {
  const Icon = type === "bug" ? Bug : CheckSquare;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
        type === "bug"
          ? "bg-rose-500/10 text-rose-600 dark:text-rose-300"
          : "bg-surface-2 text-muted",
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {TYPE_META[type].label}
    </span>
  );
}

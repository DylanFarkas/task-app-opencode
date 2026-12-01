import type { ProjectColor, TaskPriority, TaskStatus, TaskType } from "./types";

export const TASK_STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];

export const STATUS_META: Record<
  TaskStatus,
  { label: string; short: string; dot: string; tone: string; hint: string }
> = {
  todo: {
    label: "To-do",
    short: "To-do",
    dot: "bg-slate-400",
    tone: "bg-surface-2 text-muted",
    hint: "Pendiente de empezar",
  },
  in_progress: {
    label: "En curso",
    short: "En curso",
    dot: "bg-sky-500",
    tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    hint: "Trabajando en ello",
  },
  done: {
    label: "Terminado",
    short: "Hecho",
    dot: "bg-emerald-500",
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    hint: "Completado",
  },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; dot: string; tone: string; rank: number }
> = {
  low: {
    label: "Baja",
    dot: "bg-slate-400",
    tone: "text-muted",
    rank: 1,
  },
  medium: {
    label: "Media",
    dot: "bg-sky-500",
    tone: "text-sky-600 dark:text-sky-400",
    rank: 2,
  },
  high: {
    label: "Alta",
    dot: "bg-amber-500",
    tone: "text-amber-600 dark:text-amber-400",
    rank: 3,
  },
  urgent: {
    label: "Urgente",
    dot: "bg-rose-500",
    tone: "text-rose-600 dark:text-rose-400",
    rank: 4,
  },
};

export const TASK_TYPES: TaskType[] = ["task", "bug"];

export const TYPE_META: Record<TaskType, { label: string; plural: string }> = {
  task: { label: "Tarea", plural: "Tareas" },
  bug: { label: "Bug", plural: "Bugs" },
};

export const PROJECT_COLOR_CLASSES: Record<ProjectColor, string> = {
  blue: "bg-sky-500",
  violet: "bg-violet-500",
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

export const PROJECT_COLOR_SOFT: Record<ProjectColor, string> = {
  blue: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
  green: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
};

export const PROJECT_COLOR_LABELS: Record<ProjectColor, string> = {
  blue: "Azul",
  violet: "Violeta",
  green: "Verde",
  amber: "Ámbar",
  rose: "Rosa",
};

export function isProjectColor(value: string): value is ProjectColor {
  return value in PROJECT_COLOR_CLASSES;
}

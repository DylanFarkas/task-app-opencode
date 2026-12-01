import type { Database } from "@/types/database";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type Subtask = Database["public"]["Tables"]["subtasks"]["Row"];

export type TaskWithSubtasks = Task & { subtasks: Subtask[] };

export type TaskStatus = Database["public"]["Enums"]["task_status"];
export type TaskPriority = Database["public"]["Enums"]["task_priority"];
export type TaskType = Database["public"]["Enums"]["task_type"];

export const PROJECT_COLORS = ["blue", "violet", "green", "amber", "rose"] as const;
export type ProjectColor = (typeof PROJECT_COLORS)[number];

export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

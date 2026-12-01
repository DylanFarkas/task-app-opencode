"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  createSubtaskSchema,
  createTaskSchema,
  idSchema,
  moveTaskSchema,
  updateTaskSchema,
} from "@/lib/validation";
import { positionAfter } from "@/lib/position";
import type { ActionResult, TaskStatus } from "@/lib/types";
import { z } from "zod";

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisa los datos.";
}

async function nextTaskPosition(
  projectId: string,
  status: TaskStatus,
): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tasks")
    .select("position")
    .eq("project_id", projectId)
    .eq("status", status)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  return positionAfter(data?.position);
}

export async function createTask(input: unknown): Promise<ActionResult> {
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Tu sesión ha caducado." };

  const position = await nextTaskPosition(parsed.data.projectId, parsed.data.status);

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      project_id: parsed.data.projectId,
      created_by: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      type: parsed.data.type,
      priority: parsed.data.priority,
      status: parsed.data.status,
      position,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: "No se pudo crear la tarea." };

  revalidatePath(`/projects/${parsed.data.projectId}`);
  return { ok: true, id: data.id };
}

export async function updateTask(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) {
    return { ok: false, error: "Tarea no válida." };
  }

  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("tasks")
    .select("project_id, status")
    .eq("id", id)
    .maybeSingle();

  if (!current) return { ok: false, error: "La tarea no existe." };

  const statusChanged = current.status !== parsed.data.status;
  const position = statusChanged
    ? await nextTaskPosition(current.project_id, parsed.data.status)
    : undefined;

  const { error } = await supabase
    .from("tasks")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      type: parsed.data.type,
      priority: parsed.data.priority,
      status: parsed.data.status,
      ...(position != null ? { position } : {}),
    })
    .eq("id", id);

  if (error) return { ok: false, error: "No se pudo guardar la tarea." };

  revalidatePath(`/projects/${current.project_id}`);
  return { ok: true, id };
}

export async function moveTask(input: unknown): Promise<ActionResult> {
  const parsed = moveTaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Movimiento no válido." };

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("tasks")
    .select("project_id")
    .eq("id", parsed.data.taskId)
    .maybeSingle();

  if (!current) return { ok: false, error: "La tarea no existe." };

  const { error } = await supabase
    .from("tasks")
    .update({ status: parsed.data.status, position: parsed.data.position })
    .eq("id", parsed.data.taskId);

  if (error) return { ok: false, error: "No se pudo mover la tarea." };

  revalidatePath(`/projects/${current.project_id}`);
  return { ok: true, id: parsed.data.taskId };
}

export async function deleteTask(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) {
    return { ok: false, error: "Tarea no válida." };
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("tasks")
    .select("project_id")
    .eq("id", id)
    .maybeSingle();

  if (!current) return { ok: false, error: "La tarea no existe." };

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) return { ok: false, error: "No se pudo eliminar la tarea." };

  revalidatePath(`/projects/${current.project_id}`);
  return { ok: true };
}

async function nextSubtaskPosition(taskId: string): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subtasks")
    .select("position")
    .eq("task_id", taskId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  return positionAfter(data?.position);
}

export async function createSubtask(input: unknown): Promise<ActionResult> {
  const parsed = createSubtaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };

  const supabase = await createClient();
  const position = await nextSubtaskPosition(parsed.data.taskId);

  const { data, error } = await supabase
    .from("subtasks")
    .insert({
      task_id: parsed.data.taskId,
      title: parsed.data.title,
      position,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: "No se pudo crear la subtarea." };

  revalidatePath(`/projects/${parsed.data.projectId}`);
  return { ok: true, id: data.id };
}

export async function toggleSubtask(
  id: string,
  done: boolean,
  projectId: string,
): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success || !idSchema.safeParse(projectId).success) {
    return { ok: false, error: "Subtarea no válida." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("subtasks")
    .update({ done })
    .eq("id", id);

  if (error) return { ok: false, error: "No se pudo actualizar la subtarea." };

  revalidatePath(`/projects/${projectId}`);
  return { ok: true, id };
}

export async function deleteSubtask(
  id: string,
  projectId: string,
): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success || !idSchema.safeParse(projectId).success) {
    return { ok: false, error: "Subtarea no válida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("subtasks").delete().eq("id", id);

  if (error) return { ok: false, error: "No se pudo eliminar la subtarea." };

  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { idSchema, projectInputSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/types";

export async function createProject(input: unknown): Promise<ActionResult> {
  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Tu sesión ha caducado." };

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      name: parsed.data.name,
      description: parsed.data.description,
      color: parsed.data.color,
    })
    .select("id")
    .single();

  if (error) {
    return { ok: false, error: "No se pudo crear el proyecto." };
  }

  revalidatePath("/projects", "layout");
  return { ok: true, id: data.id };
}

export async function updateProject(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) {
    return { ok: false, error: "Proyecto no válido." };
  }

  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({
      name: parsed.data.name,
      description: parsed.data.description,
      color: parsed.data.color,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { ok: false, error: "No se pudo actualizar el proyecto." };
  }

  revalidatePath("/projects", "layout");
  revalidatePath(`/projects/${id}`);
  return { ok: true, id };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) {
    return { ok: false, error: "Proyecto no válido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return { ok: false, error: "No se pudo eliminar el proyecto." };
  }

  revalidatePath("/projects", "layout");
  return { ok: true };
}

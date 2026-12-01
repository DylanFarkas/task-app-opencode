"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validation";
import type { AuthFormState } from "@/lib/auth-state";

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      error:
        error.status === 400
          ? "Email o contraseña incorrectos."
          : "No se pudo iniciar sesión. Inténtalo de nuevo.",
    };
  }

  revalidatePath("/", "layout");
  redirect(safeRedirect(formData.get("next")));
}

function safeRedirect(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/projects";
  if (!value.startsWith("/") || value.startsWith("//")) return "/projects";
  return value;
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
    },
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (
      error.code === "user_already_exists" ||
      message.includes("already registered") ||
      message.includes("already exists")
    ) {
      return { error: "Ya existe una cuenta con ese email." };
    }
    return { error: "No se pudo crear la cuenta. Inténtalo de nuevo." };
  }

  if (!data.session) {
    return {
      error:
        "La cuenta se creó, pero el proyecto sigue pidiendo confirmación de email.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/projects");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

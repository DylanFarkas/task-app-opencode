import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, { data: projects }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, email")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("projects")
      .select("id, name, color")
      .eq("archived", false)
      .order("created_at", { ascending: true }),
  ]);

  const displayName =
    profile?.display_name ?? user.email?.split("@")[0] ?? "Usuario";

  return (
    <AppShell
      user={{ displayName, email: profile?.email ?? user.email ?? "" }}
      projects={projects ?? []}
    >
      {children}
    </AppShell>
  );
}

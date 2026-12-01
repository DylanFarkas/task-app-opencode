"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/lib/actions/auth";
import { PROJECT_COLOR_CLASSES, isProjectColor } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Brand, BrandMark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ProjectDialog } from "@/components/projects/project-dialog";

type SidebarProject = { id: string; name: string; color: string };

export function AppShell({
  user,
  projects,
  children,
}: {
  user: { displayName: string; email: string };
  projects: SidebarProject[];
  children: ReactNode;
}) {
  const pathname = usePathname();

  const projectLinks = projects.map((project) => {
    const active = pathname.startsWith(`/projects/${project.id}`);
    const color = isProjectColor(project.color) ? project.color : "blue";
    return (
      <Link
        key={project.id}
        href={`/projects/${project.id}`}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150",
          active
            ? "bg-surface shadow-soft text-text ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]"
            : "text-muted hover:bg-surface-2 hover:text-text",
        )}
      >
        <span
          className={cn(
            "size-2 shrink-0 rounded-full transition-transform duration-150 group-hover:scale-110",
            PROJECT_COLOR_CLASSES[color],
          )}
        />
        <span className="truncate">{project.name}</span>
      </Link>
    );
  });

  return (
    <div className="min-h-dvh bg-bg">
      <aside className="glass fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-border lg:flex">
        <div className="flex h-[68px] items-center justify-between gap-2 px-4">
          <Link href="/projects" aria-label="Ir a proyectos">
            <Brand />
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-3 pb-2">
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-faint">
              Proyectos
            </span>
            <ProjectDialog
              trigger={{
                label: "Nuevo proyecto",
                appearance: "icon",
                variant: "ghost",
                size: "icon-sm",
                className: "size-7 text-faint hover:text-text",
              }}
            />
          </div>

          {projects.length > 0 ? (
            <nav className="scrollbar-thin flex flex-col gap-0.5 overflow-y-auto pb-2">
              {projectLinks}
            </nav>
          ) : (
            <p className="px-2 py-3 text-[12px] leading-relaxed text-faint">
              Aún no hay proyectos. Crea el primero para empezar.
            </p>
          )}

          <div className="mt-auto rounded-xl border border-border bg-surface/60 p-3">
            <p className="text-[11px] font-medium text-muted">Consejo</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-faint">
              Arrastra las tarjetas entre columnas para cambiar su estado.
            </p>
          </div>
        </div>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-xl p-1.5">
            <Avatar name={user.displayName} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{user.displayName}</p>
              <p className="truncate text-[11px] text-faint">{user.email}</p>
            </div>
            <form action={signOutAction}>
              <Button
                type="submit"
                variant="ghost"
                size="icon-sm"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="text-faint hover:text-danger"
              >
                <LogOut className="size-4" />
              </Button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col lg:pl-[272px]">
        <header className="glass sticky top-0 z-20 border-b border-border lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/projects" aria-label="Ir a proyectos" className="flex items-center gap-2">
              <BrandMark className="size-7 rounded-lg" />
              <span className="text-[14px] font-semibold tracking-[-0.02em]">Tareas</span>
            </Link>
            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <Avatar name={user.displayName} size="sm" />
              <form action={signOutAction}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="text-faint hover:text-danger"
                >
                  <LogOut className="size-4" />
                </Button>
              </form>
            </div>
          </div>

          <div className="scrollbar-thin flex items-center gap-2 overflow-x-auto px-4 pb-3">
            <ProjectDialog
              trigger={{
                label: "Nuevo",
                appearance: "chip",
              }}
            />
            {projects.map((project) => {
              const active = pathname.startsWith(`/projects/${project.id}`);
              const color = isProjectColor(project.color) ? project.color : "blue";
              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className={cn(
                    "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors",
                    active
                      ? "bg-text text-bg"
                      : "bg-surface-2 text-muted hover:text-text",
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", PROJECT_COLOR_CLASSES[color])} />
                  <span className="max-w-32 truncate">{project.name}</span>
                </Link>
              );
            })}
          </div>
        </header>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

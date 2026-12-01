import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bug, FolderKanban } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  PROJECT_COLOR_CLASSES,
  PROJECT_COLOR_SOFT,
  isProjectColor,
} from "@/lib/constants";
import type { Project } from "@/lib/types";
import { ProjectDialog } from "@/components/projects/project-dialog";

export const metadata: Metadata = { title: "Proyectos" };

type Stats = Record<string, { total: number; done: number; bugs: number }>;

function ProjectCard({
  project,
  stats,
}: {
  project: Project;
  stats?: { total: number; done: number; bugs: number };
}) {
  const color = isProjectColor(project.color) ? project.color : "blue";
  const total = stats?.total ?? 0;
  const done = stats?.done ?? 0;
  const bugs = stats?.bugs ?? 0;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-soft transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lifted active:translate-y-0"
    >
      <div
        className={`pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.12] ${PROJECT_COLOR_CLASSES[color]}`}
        aria-hidden
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex size-9 items-center justify-center rounded-[10px] ${PROJECT_COLOR_SOFT[color]}`}
          >
            <FolderKanban className="size-4.5" aria-hidden />
          </span>
          <ArrowUpRight className="size-4 text-faint transition-[transform,color] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text" />
        </div>

        <h3 className="mt-4 truncate text-[15px] font-semibold tracking-[-0.015em]">
          {project.name}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-9 text-[12.5px] leading-relaxed text-muted">
          {project.description || "Sin descripción. Añade una para dar contexto."}
        </p>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-[11px] font-medium text-faint">
          <span>
            {done} de {total} {total === 1 ? "tarea" : "tareas"}
          </span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ease-out ${PROJECT_COLOR_CLASSES[color]}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex items-center gap-3 text-[11px] text-faint">
          {bugs > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Bug className="size-3" aria-hidden /> {bugs}
            </span>
          ) : null}
          <span className="ml-auto">Abrir tablero</span>
        </div>
      </div>
    </Link>
  );
}

export default async function ProjectsPage() {
  const supabase = await createClient();

  const [{ data: projects }, { data: tasks }] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("archived", false)
      .order("created_at", { ascending: false }),
    supabase.from("tasks").select("project_id, status, type"),
  ]);

  const stats: Stats = {};
  for (const task of tasks ?? []) {
    const entry = (stats[task.project_id] ??= { total: 0, done: 0, bugs: 0 });
    entry.total += 1;
    if (task.status === "done") entry.done += 1;
    if (task.type === "bug") entry.bugs += 1;
  }

  const projectList = projects ?? [];

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 lg:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            Tu espacio
          </p>
          <h1 className="mt-2 text-[30px] font-semibold leading-tight tracking-[-0.035em]">
            Proyectos
          </h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            {projectList.length === 0
              ? "Crea tu primer proyecto y empieza a mover cosas."
              : `${projectList.length} ${projectList.length === 1 ? "proyecto activo" : "proyectos activos"} · todo en un sitio.`}
          </p>
        </div>

        <ProjectDialog
          trigger={{
            label: "Nuevo proyecto",
            icon: "plus",
            variant: "primary",
          }}
        />
      </header>

      {projectList.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface/50 px-6 py-20 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <FolderKanban className="size-6" aria-hidden />
          </span>
          <h2 className="mt-5 text-[17px] font-semibold tracking-[-0.02em]">
            Tu primera página en blanco
          </h2>
          <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
            Los proyectos agrupan tareas y bugs. Crea uno para ver el tablero
            Kanban en acción.
          </p>
          <ProjectDialog
            trigger={{
              label: "Crear proyecto",
              icon: "plus",
              variant: "primary",
              className: "mt-5",
            }}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projectList.map((project) => (
            <ProjectCard key={project.id} project={project} stats={stats[project.id]} />
          ))}

          <ProjectDialog
            trigger={{
              label: "Añadir proyecto",
              appearance: "tile",
            }}
          />
        </div>
      )}
    </div>
  );
}

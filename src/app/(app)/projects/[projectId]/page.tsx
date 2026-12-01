import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Bug,
  CheckCircle2,
  Columns3,
  FolderOpen,
  LoaderCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  PROJECT_COLOR_CLASSES,
  isProjectColor,
} from "@/lib/constants";
import type { Subtask, TaskWithSubtasks } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Board } from "@/components/board/board";
import { ProjectActions } from "@/components/projects/project-actions";

function StatChip({
  icon: Icon,
  label,
  className,
}: {
  icon: typeof Bug;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-muted",
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  );
}

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ task?: string | string[] }>;
}) {
  const { projectId } = await params;
  const query = await searchParams;
  const initialTaskId = Array.isArray(query.task) ? query.task[0] : query.task;

  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (!project) notFound();

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("project_id", projectId)
    .order("position", { ascending: true });

  const taskList = tasks ?? [];
  let subtaskList: Subtask[] = [];

  if (taskList.length > 0) {
    const { data: subtasks } = await supabase
      .from("subtasks")
      .select("*")
      .in(
        "task_id",
        taskList.map((task) => task.id),
      )
      .order("position", { ascending: true });
    subtaskList = subtasks ?? [];
  }

  const initialTasks: TaskWithSubtasks[] = taskList.map((task) => ({
    ...task,
    subtasks: subtaskList.filter((subtask) => subtask.task_id === task.id),
  }));

  const total = taskList.length;
  const done = taskList.filter((task) => task.status === "done").length;
  const inProgress = taskList.filter((task) => task.status === "in_progress").length;
  const bugs = taskList.filter((task) => task.type === "bug").length;
  const color = isProjectColor(project.color) ? project.color : "blue";

  return (
    <div className="mx-auto w-full max-w-[1500px] px-5 py-6 sm:px-8 lg:py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-faint transition-colors hover:text-text"
          >
            <FolderOpen className="size-3" aria-hidden />
            Proyectos
          </Link>

          <div className="mt-2 flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                "size-2.5 shrink-0 rounded-full",
                PROJECT_COLOR_CLASSES[color],
              )}
              aria-hidden
            />
            <h1 className="truncate text-[26px] font-semibold leading-tight tracking-[-0.035em] sm:text-[30px]">
              {project.name}
            </h1>
          </div>

          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">
            {project.description ||
              "Sin descripción todavía. Usa el botón editar para añadir contexto."}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatChip
              icon={Columns3}
              label={`${total} ${total === 1 ? "tarjeta" : "tarjetas"}`}
            />
            <StatChip
              icon={LoaderCircle}
              label={`${inProgress} en curso`}
              className="text-sky-600 dark:text-sky-300"
            />
            <StatChip
              icon={CheckCircle2}
              label={`${done} terminadas`}
              className="text-emerald-600 dark:text-emerald-300"
            />
            {bugs > 0 ? (
              <StatChip
                icon={Bug}
                label={`${bugs} ${bugs === 1 ? "bug" : "bugs"}`}
                className="text-rose-600 dark:text-rose-300"
              />
            ) : null}
          </div>
        </div>

        <ProjectActions project={project} />
      </div>

      <Board
        projectId={project.id}
        initialTasks={initialTasks}
        initialTaskId={initialTaskId}
      />
    </div>
  );
}

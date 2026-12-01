"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bug,
  Check,
  CheckSquare,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  createSubtask,
  deleteSubtask,
  deleteTask,
  toggleSubtask,
  updateTask,
} from "@/lib/actions/tasks";
import {
  PRIORITY_META,
  STATUS_META,
  TASK_STATUSES,
} from "@/lib/constants";
import type {
  Subtask,
  TaskPriority,
  TaskStatus,
  TaskType,
  TaskWithSubtasks,
} from "@/lib/types";
import { cn, formatShortDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { PriorityBadge, StatusPill, TypeBadge } from "@/components/ui/badges";

export function TaskSheet({
  task,
  projectId,
  onClose,
}: {
  task: TaskWithSubtasks;
  projectId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [type, setType] = useState<TaskType>(task.type);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks);
  const [newSubtask, setNewSubtask] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [subtaskPending, startSubtaskTransition] = useTransition();

  const done = subtasks.filter((subtask) => subtask.done).length;
  const total = subtasks.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await updateTask(task.id, {
        title,
        description,
        type,
        priority,
        status,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      toast.success("Tarea guardada");
      router.refresh();
    });
  }

  function handleAddSubtask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = newSubtask.trim();
    if (!value) return;

    startSubtaskTransition(async () => {
      const result = await createSubtask({
        taskId: task.id,
        projectId,
        title: value,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setSubtasks((prev) => [
        ...prev,
        {
          id: result.id!,
          task_id: task.id,
          title: value,
          done: false,
          position: Number.MAX_SAFE_INTEGER,
          created_at: new Date().toISOString(),
        },
      ]);
      setNewSubtask("");
      router.refresh();
    });
  }

  function handleToggleSubtask(subtask: Subtask) {
    const nextDone = !subtask.done;
    setSubtasks((prev) =>
      prev.map((item) =>
        item.id === subtask.id ? { ...item, done: nextDone } : item,
      ),
    );

    startSubtaskTransition(async () => {
      const result = await toggleSubtask(subtask.id, nextDone, projectId);
      if (!result.ok) {
        setSubtasks((prev) =>
          prev.map((item) =>
            item.id === subtask.id ? { ...item, done: !nextDone } : item,
          ),
        );
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  function handleDeleteSubtask(subtask: Subtask) {
    const previous = subtasks;
    setSubtasks((prev) => prev.filter((item) => item.id !== subtask.id));

    startSubtaskTransition(async () => {
      const result = await deleteSubtask(subtask.id, projectId);
      if (!result.ok) {
        setSubtasks(previous);
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  function handleDeleteTask() {
    startTransition(async () => {
      const result = await deleteTask(task.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Tarea eliminada");
      setDeleteOpen(false);
      onClose();
      router.refresh();
    });
  }

  return (
    <>
      <Dialog
        open
        onClose={onClose}
        variant="sheet"
        title="Detalle de la tarea"
        description={`Creada el ${formatShortDate(task.created_at)}`}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setDeleteOpen(true)}
              className="text-danger hover:bg-danger-soft"
              disabled={pending}
            >
              <Trash2 className="size-4" aria-hidden />
              Eliminar
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={onClose} disabled={pending}>
                Cerrar
              </Button>
              <Button
                type="submit"
                form="task-edit-form"
                variant="primary"
                disabled={pending}
              >
                {pending ? <Loader2 className="size-4 animate-spin" /> : null}
                Guardar
              </Button>
            </div>
          </>
        }
      >
        <form id="task-edit-form" onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={type} />
            <StatusPill status={status} />
            <PriorityBadge priority={priority} />
          </div>

          <div>
            <Label htmlFor="sheet-title" className="sr-only">
              Título
            </Label>
            <input
              id="sheet-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={200}
              className="w-full rounded-lg border-0 bg-transparent p-0 text-[22px] font-semibold leading-tight tracking-[-0.03em] text-text placeholder:text-faint focus:outline-none focus:ring-0"
              placeholder="Título de la tarea"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-muted">
              Tipo
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(["task", "bug"] as const).map((option) => {
                const Icon = option === "bug" ? Bug : CheckSquare;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setType(option)}
                    aria-pressed={type === option}
                    className={cn(
                      "flex h-9 items-center justify-center gap-2 rounded-[10px] border text-[13px] font-medium transition-colors",
                      type === option
                        ? option === "bug"
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                          : "border-accent/30 bg-accent-soft text-accent"
                        : "border-border bg-surface text-muted hover:bg-surface-2",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {option === "bug" ? "Bug" : "Tarea"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="sheet-status">Estado</Label>
              <Select
                id="sheet-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as TaskStatus)}
              >
                {TASK_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_META[value].label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="sheet-priority">Prioridad</Label>
              <Select
                id="sheet-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TaskPriority)
                }
              >
                {Object.entries(PRIORITY_META).map(([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="sheet-description">Descripción</Label>
            <Textarea
              id="sheet-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Añade contexto, pasos para reproducir o criterios de aceptación."
              rows={7}
              maxLength={8000}
              className="min-h-40"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] text-danger"
            >
              {error}
            </p>
          ) : null}
        </form>

        <div className="mt-6 rounded-xl border border-border bg-surface-2/40 p-4">
          <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[13px] font-semibold">Subtareas</h3>
                <p className="mt-0.5 text-[11.5px] text-faint">
                  {done} de {total} completadas
                </p>
              </div>
              <span className="text-[11px] font-medium tabular-nums text-muted">
                {progress}%
              </span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-success transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <ul className="mt-3 space-y-1">
              {subtasks.map((subtask) => (
                <li key={subtask.id} className="group flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleSubtask(subtask)}
                    aria-pressed={subtask.done}
                    aria-label={
                      subtask.done
                        ? `Marcar «${subtask.title}» como pendiente`
                        : `Completar «${subtask.title}»`
                    }
                    className={cn(
                      "flex size-4.5 shrink-0 items-center justify-center rounded-[5px] border transition-colors duration-150",
                      subtask.done
                        ? "border-success bg-success text-white"
                        : "border-border-strong bg-surface hover:border-accent",
                    )}
                  >
                    {subtask.done ? (
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    ) : null}
                  </button>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-[13px]",
                      subtask.done && "text-faint line-through",
                    )}
                  >
                    {subtask.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubtask(subtask)}
                    aria-label={`Eliminar subtarea «${subtask.title}»`}
                    className="rounded p-1 text-faint opacity-0 transition-opacity hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}

              {subtasks.length === 0 ? (
                <li className="py-2 text-[12px] text-faint">
                  Aún no hay subtareas. Divide la tarea en pasos pequeños.
                </li>
              ) : null}
            </ul>

            <form onSubmit={handleAddSubtask} className="mt-3 flex items-center gap-2">
              <Input
                value={newSubtask}
                onChange={(event) => setNewSubtask(event.target.value)}
                placeholder="Añadir subtarea…"
                maxLength={200}
                className="h-8 bg-surface text-[13px]"
                aria-label="Nueva subtarea"
              />
              <Button
                type="submit"
                variant="secondary"
                size="icon-sm"
                disabled={subtaskPending || !newSubtask.trim()}
                aria-label="Añadir subtarea"
              >
                {subtaskPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Plus className="size-3.5" />
                )}
              </Button>
            </form>
        </div>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteTask}
        pending={pending}
        title="Eliminar tarea"
        description={`«${task.title}» y sus subtareas se borrarán para siempre.`}
      />
    </>
  );
}

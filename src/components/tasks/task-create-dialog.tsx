"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bug, CheckSquare, Loader2 } from "lucide-react";
import { createTask } from "@/lib/actions/tasks";
import {
  PRIORITY_META,
  STATUS_META,
  TASK_STATUSES,
  TASK_TYPES,
} from "@/lib/constants";
import type { TaskPriority, TaskStatus, TaskType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

export function TaskCreateDialog({
  open,
  onClose,
  projectId,
  defaultStatus,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  defaultStatus: TaskStatus;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TaskType>("task");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await createTask({
        projectId,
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

      toast.success("Tarea creada");
      onClose();
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nueva tarea"
      description="Describe el resultado que quieres conseguir."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="task-create-form"
            variant="primary"
            disabled={pending}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Crear tarea
          </Button>
        </>
      }
    >
      <form id="task-create-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="task-title">Título</Label>
          <Input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Revisar el flujo de registro"
            required
            maxLength={200}
            autoFocus
          />
        </div>

        <div>
          <Label htmlFor="task-description">Descripción</Label>
          <Textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Contexto, criterios de aceptación, enlaces…"
            rows={3}
            maxLength={8000}
          />
        </div>

        <div>
          <span className="mb-1.5 block text-[13px] font-medium text-muted">
            Tipo
          </span>
          <div className="grid grid-cols-2 gap-2">
            {TASK_TYPES.map((option) => {
              const Icon = option === "bug" ? Bug : CheckSquare;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setType(option)}
                  aria-pressed={type === option}
                  className={cn(
                    "flex h-10 items-center justify-center gap-2 rounded-[10px] border text-[13px] font-medium transition-colors",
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
            <Label htmlFor="task-priority">Prioridad</Label>
            <Select
              id="task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
            >
              {Object.entries(PRIORITY_META).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="task-status">Estado</Label>
            <Select
              id="task-status"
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
    </Dialog>
  );
}

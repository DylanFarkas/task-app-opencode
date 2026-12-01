"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2, Pencil, Plus } from "lucide-react";
import { createProject, updateProject } from "@/lib/actions/projects";
import {
  PROJECT_COLORS,
  type Project,
  type ProjectColor,
} from "@/lib/types";
import {
  PROJECT_COLOR_CLASSES,
  PROJECT_COLOR_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/field";

export type ProjectDialogTrigger = {
  label: string;
  appearance?: "button" | "icon" | "chip" | "tile";
  variant?: "primary" | "secondary" | "ghost" | "subtle";
  size?: "sm" | "md" | "icon-sm";
  icon?: "plus" | "pencil";
  className?: string;
  ariaLabel?: string;
};

function TriggerIcon({ icon }: { icon?: "plus" | "pencil" }) {
  if (icon === "plus") return <Plus className="size-4" aria-hidden />;
  if (icon === "pencil") return <Pencil className="size-3.5" aria-hidden />;
  return null;
}

export function ProjectDialog({
  project,
  trigger,
}: {
  project?: Project;
  trigger: ProjectDialogTrigger;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<ProjectColor>("blue");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const appearance = trigger.appearance ?? "button";
  const label = trigger.label;

  function handleOpen() {
    setName(project?.name ?? "");
    setDescription(project?.description ?? "");
    setColor((project?.color as ProjectColor) ?? "blue");
    setError(null);
    setOpen(true);
  }

  function renderTrigger() {
    if (appearance === "tile") {
      return (
        <button
          type="button"
          onClick={handleOpen}
          className={cn(
            "group flex min-h-[224px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong bg-transparent text-muted transition-colors duration-150 hover:border-accent/40 hover:bg-surface/60 hover:text-text",
            trigger.className,
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-surface-2 transition-transform duration-200 group-hover:scale-105">
            <Plus className="size-4" aria-hidden />
          </span>
          <span className="text-[13px] font-medium">{label}</span>
        </button>
      );
    }

    if (appearance === "chip") {
      return (
        <button
          type="button"
          onClick={handleOpen}
          className={cn(
            "inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-dashed border-border-strong px-2.5 text-[11px] font-medium text-muted transition-colors hover:border-accent/40 hover:text-text",
            trigger.className,
          )}
        >
          <Plus className="size-3" aria-hidden />
          {label}
        </button>
      );
    }

    if (appearance === "icon") {
      return (
        <Button
          variant={trigger.variant ?? "ghost"}
          size={trigger.size ?? "icon-sm"}
          onClick={handleOpen}
          aria-label={trigger.ariaLabel ?? label}
          title={trigger.ariaLabel ?? label}
          className={trigger.className}
        >
          <TriggerIcon icon={trigger.icon ?? "plus"} />
        </Button>
      );
    }

    return (
      <Button
        variant={trigger.variant ?? "secondary"}
        size={trigger.size === "icon-sm" ? "sm" : trigger.size}
        onClick={handleOpen}
        className={trigger.className}
      >
        <TriggerIcon icon={trigger.icon} />
        {label}
      </Button>
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const payload = { name, description, color };
      const result = project
        ? await updateProject(project.id, payload)
        : await createProject(payload);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      toast.success(project ? "Proyecto actualizado" : "Proyecto creado");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      {renderTrigger()}
      {open ? (
        <Dialog
          open
          onClose={() => setOpen(false)}
          title={project ? "Editar proyecto" : "Nuevo proyecto"}
        description={
          project
            ? "Cambia el nombre, la descripción o el color."
            : "Agrupa tareas y bugs bajo un mismo objetivo."
        }
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              form="project-form"
              variant="primary"
              disabled={pending}
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              {project ? "Guardar cambios" : "Crear proyecto"}
            </Button>
          </>
        }
      >
        <form id="project-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="project-name">Nombre</Label>
            <Input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Lanzamiento web"
              required
              maxLength={80}
              autoFocus
            />
          </div>

          <div>
            <Label htmlFor="project-description">Descripción</Label>
            <Textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Qué quieres conseguir con este proyecto."
              maxLength={500}
              rows={3}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-muted">
              Color
            </span>
            <div className="flex items-center gap-2">
              {PROJECT_COLORS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setColor(option)}
                  aria-label={PROJECT_COLOR_LABELS[option]}
                  aria-pressed={color === option}
                  title={PROJECT_COLOR_LABELS[option]}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full ring-offset-2 ring-offset-surface transition-[box-shadow,transform] duration-150 active:scale-95",
                    PROJECT_COLOR_CLASSES[option],
                    color === option
                      ? "ring-2 ring-text/60"
                      : "ring-0 hover:ring-2 hover:ring-border-strong",
                  )}
                >
                  {color === option ? (
                    <Check className="size-4 text-white" strokeWidth={3} />
                  ) : null}
                </button>
              ))}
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
      ) : null}
    </>
  );
}

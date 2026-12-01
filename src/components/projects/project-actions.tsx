"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { deleteProject } from "@/lib/actions/projects";
import type { Project } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProjectDialog } from "./project-dialog";

export function ProjectActions({ project }: { project: Project }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteProject(project.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Proyecto eliminado");
      setConfirmOpen(false);
      router.push("/projects");
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-1">
      <ProjectDialog
        project={project}
        trigger={{
          label: "Editar",
          icon: "pencil",
          size: "sm",
        }}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setConfirmOpen(true)}
        aria-label="Eliminar proyecto"
        title="Eliminar proyecto"
        className="text-faint hover:bg-danger-soft hover:text-danger"
      >
        <Trash2 className="size-4" />
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        pending={pending}
        title={`Eliminar «${project.name}»`}
        description="Se borrarán también todas sus tareas, subtareas y bugs."
      />
    </div>
  );
}

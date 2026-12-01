import Link from "next/link";
import { FolderX } from "lucide-react";

export default function ProjectNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-6 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-surface-2 text-faint">
        <FolderX className="size-6" aria-hidden />
      </span>
      <h1 className="mt-5 text-[22px] font-semibold tracking-[-0.03em]">
        Este proyecto no existe
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Puede que lo hayas eliminado o que el enlace esté mal. Vuelve a tus
        proyectos para seguir trabajando.
      </p>
      <Link
        href="/projects"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-[10px] bg-accent px-4 text-sm font-medium text-on-accent shadow-soft transition-colors hover:bg-accent-hover"
      >
        Volver a proyectos
      </Link>
    </div>
  );
}

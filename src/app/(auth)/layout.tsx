import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";

function PreviewColumn({
  title,
  count,
  accent,
  children,
}: {
  title: string;
  count: number;
  accent: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.055] p-2.5">
      <div className="flex items-center gap-2 px-1">
        <span className={`size-1.5 rounded-full ${accent}`} />
        <span className="text-[10px] font-medium text-white/70">{title}</span>
        <span className="ml-auto text-[10px] tabular-nums text-white/35">{count}</span>
      </div>
      {children}
    </div>
  );
}

function PreviewCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-white/10 bg-white/[0.09] p-2.5 shadow-[0_1px_0_rgba(255,255,255,0.08)_inset] ${className}`}
    >
      {children}
    </div>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-bg">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(900px 500px at 8% -10%, color-mix(in oklab, var(--accent) 16%, transparent), transparent 65%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto grid min-h-dvh w-full max-w-[1240px] lg:grid-cols-[1.04fr_1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
          <div className="relative z-10 flex items-center justify-between">
            <Brand />
            <span className="rounded-full border border-border bg-surface/60 px-3 py-1 text-[11px] font-medium text-muted backdrop-blur">
              Hecho para enfocarte
            </span>
          </div>

          <div className="relative z-10 my-12 max-w-[480px]">
            <h1 className="text-balance text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-[1.03] tracking-[-0.04em]">
              Menos ruido.
              <br />
              <span className="text-accent">Más cosas hechas.</span>
            </h1>
            <p className="mt-5 max-w-[390px] text-[15px] leading-relaxed text-muted">
              Proyectos, tareas y bugs en un tablero que responde al instante. Arrastra,
              ordena y termina.
            </p>

            <div className="mt-9 rounded-2xl border border-border bg-[#101319] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10">
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[#ff5f57]" />
                  <span className="size-2 rounded-full bg-[#febc2e]" />
                  <span className="size-2 rounded-full bg-[#28c840]" />
                </div>
                <span className="text-[10px] font-medium text-white/35">
                  Lanzamiento · Kanban
                </span>
              </div>
              <div className="flex gap-2">
                <PreviewColumn title="To-do" count={3} accent="bg-slate-400">
                  <PreviewCard>
                    <span className="mb-1.5 flex items-center gap-1.5 text-[9px] font-medium text-amber-300">
                      <span className="size-1 rounded-full bg-amber-400" /> Alta
                    </span>
                    <p className="text-[11px] font-medium leading-snug text-white/85">
                      Revisar onboarding en móvil
                    </p>
                  </PreviewCard>
                  <PreviewCard className="opacity-70">
                    <p className="text-[11px] font-medium leading-snug text-white/70">
                      Copys de la landing
                    </p>
                  </PreviewCard>
                </PreviewColumn>
                <PreviewColumn title="En curso" count={1} accent="bg-sky-400">
                  <PreviewCard className="border-sky-400/25 bg-sky-400/[0.09]">
                    <span className="mb-1.5 flex items-center gap-1.5 text-[9px] font-medium text-sky-300">
                      <span className="size-1 rounded-full bg-sky-400" /> Bug
                    </span>
                    <p className="text-[11px] font-medium leading-snug text-white/90">
                      El drag se corta en Safari
                    </p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-2/3 rounded-full bg-sky-400" />
                    </div>
                  </PreviewCard>
                </PreviewColumn>
                <PreviewColumn title="Hecho" count={4} accent="bg-emerald-400">
                  <PreviewCard className="opacity-60">
                    <p className="text-[11px] font-medium leading-snug text-white/70 line-through">
                      Login con email
                    </p>
                  </PreviewCard>
                  <PreviewCard className="opacity-40">
                    <p className="text-[11px] font-medium leading-snug text-white/60">
                      Modo oscuro
                    </p>
                  </PreviewCard>
                </PreviewColumn>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-4 text-[11px] text-faint">
            <span>Velocidad nativa</span>
            <span className="size-1 rounded-full bg-border-strong" />
            <span>Atajos y teclado</span>
            <span className="size-1 rounded-full bg-border-strong" />
            <span>Sin distracciones</span>
          </div>
        </aside>

        <main className="flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[380px]">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Brand />
              <Link
                href="/login"
                className="text-[13px] font-medium text-muted transition-colors hover:text-text"
              >
                Acceder
              </Link>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

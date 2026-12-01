"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: "center" | "sheet";
  className?: string;
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = "center",
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }

    if (!open && dialog.open) {
      dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cn(
        "p-0",
        variant === "center"
          ? "m-auto w-[min(92vw,520px)] rounded-2xl border border-border bg-transparent text-text shadow-lifted"
          : "sheet-dialog text-text",
        className,
      )}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      {variant === "center" ? (
        <div className="dialog-panel overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex items-start gap-4 px-5 pt-5">
            <div className="min-w-0 flex-1">
              {title ? (
                <h2 id={titleId} className="text-[17px] font-semibold tracking-[-0.01em]">
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p id={descriptionId} className="mt-1 text-[13px] leading-relaxed text-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              aria-label="Cerrar"
              className="-mr-1 -mt-1 shrink-0"
            >
              <X className="size-4" />
            </Button>
          </div>
          <div className="px-5 py-5">{children}</div>
          {footer ? (
            <div className="flex items-center justify-end gap-2 border-t border-border bg-surface-2/60 px-5 py-3">
              {footer}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="sheet-panel flex h-full flex-col overflow-hidden border-border bg-surface shadow-lifted sm:rounded-l-2xl sm:border-l">
          <div className="flex items-start gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0 flex-1">
              {title ? (
                <h2 id={titleId} className="text-[17px] font-semibold tracking-[-0.01em]">
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p id={descriptionId} className="mt-0.5 text-[13px] text-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              aria-label="Cerrar"
              className="-mr-1 shrink-0"
            >
              <X className="size-4" />
            </Button>
          </div>
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {children}
          </div>
          {footer ? (
            <div className="glass-strong flex items-center justify-between gap-2 border-t border-border px-5 py-3">
              {footer}
            </div>
          ) : null}
        </div>
      )}
    </dialog>
  );
}

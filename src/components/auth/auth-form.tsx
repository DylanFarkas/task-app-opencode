"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { loginAction, registerAction } from "@/lib/actions/auth";
import type { AuthFormState } from "@/lib/auth-state";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next?: string;
}) {
  const isLogin = mode === "login";
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    isLogin ? loginAction : registerAction,
    null,
  );
  const [clientError, setClientError] = useState<string | null>(null);
  const error = clientError ?? state?.error;

  return (
    <div>
      <div className="mb-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
          {isLogin ? "Bienvenido de nuevo" : "Empieza ahora"}
        </p>
        <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.035em]">
          {isLogin ? "Entra en tu espacio" : "Crea tu cuenta"}
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          {isLogin
            ? "Tus proyectos te están esperando."
            : "Sin confirmación de email. Empiezas a trabajar al instante."}
        </p>
      </div>

      <form
        action={formAction}
        className="space-y-4"
        onSubmit={(event) => {
          if (!isLogin) {
            const data = new FormData(event.currentTarget);
            if (data.get("password") !== data.get("confirmPassword")) {
              event.preventDefault();
              setClientError("Las contraseñas no coinciden.");
              return;
            }
          }
          setClientError(null);
        }}
      >
        {isLogin && next ? <input type="hidden" name="next" value={next} /> : null}

        {!isLogin ? (
          <div>
            <Label htmlFor="displayName">Nombre</Label>
            <Input
              id="displayName"
              name="displayName"
              autoComplete="name"
              placeholder="Dylan Farkas"
              required
              minLength={2}
              maxLength={60}
            />
          </div>
        ) : null}

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tu@email.com"
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder={isLogin ? "Tu contraseña" : "Mínimo 8 caracteres"}
            required
            minLength={isLogin ? 1 : 8}
            maxLength={72}
          />
        </div>

        {!isLogin ? (
          <div>
            <Label htmlFor="confirmPassword">Repite la contraseña</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Otra vez"
              required
              minLength={8}
              maxLength={72}
            />
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[10px] border border-danger/20 bg-danger-soft px-3 py-2.5 text-[13px] text-danger"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>{error}</p>
          </div>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          className="mt-1 h-10 w-full"
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : null}
          {pending
            ? isLogin
              ? "Entrando…"
              : "Creando cuenta…"
            : isLogin
              ? "Entrar"
              : "Crear cuenta"}
          {!pending ? <ArrowRight className="size-4" aria-hidden /> : null}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        {isLogin ? "¿Aún no tienes cuenta? " : "¿Ya tienes cuenta? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-medium text-accent transition-colors hover:text-accent-hover"
        >
          {isLogin ? "Crear una" : "Entrar"}
        </Link>
      </p>

      {!isLogin ? (
        <p className="mt-6 text-center text-[11px] leading-relaxed text-faint">
          Al crear la cuenta aceptas usar este espacio para tus propios proyectos.
        </p>
      ) : null}
    </div>
  );
}

import { z } from "zod";
import { PROJECT_COLORS } from "./types";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Escribe tu email.")
  .email("El email no parece válido.")
  .toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .max(72, "La contraseña es demasiado larga.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Escribe tu contraseña."),
});

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre.")
    .max(60, "El nombre es demasiado largo."),
  email: emailSchema,
  password: passwordSchema,
});

const projectName = z
  .string()
  .trim()
  .min(1, "Ponle un nombre al proyecto.")
  .max(80, "El nombre no puede superar los 80 caracteres.");

const projectDescription = z
  .string()
  .trim()
  .max(500, "La descripción es demasiado larga.")
  .optional()
  .transform((value) => (value ? value : null));

export const projectInputSchema = z.object({
  name: projectName,
  description: projectDescription,
  color: z.enum(PROJECT_COLORS).default("blue"),
});

const taskTitle = z
  .string()
  .trim()
  .min(1, "La tarea necesita un título.")
  .max(200, "El título no puede superar los 200 caracteres.");

const taskDescription = z
  .string()
  .trim()
  .max(8000, "La descripción es demasiado larga.")
  .optional()
  .transform((value) => value ?? "");

export const taskStatusSchema = z.enum(["todo", "in_progress", "done"]);
export const taskPrioritySchema = z.enum(["low", "medium", "high", "urgent"]);
export const taskTypeSchema = z.enum(["task", "bug"]);

export const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  title: taskTitle,
  description: taskDescription,
  type: taskTypeSchema.default("task"),
  priority: taskPrioritySchema.default("medium"),
  status: taskStatusSchema.default("todo"),
});

export const updateTaskSchema = z.object({
  title: taskTitle,
  description: taskDescription,
  type: taskTypeSchema,
  priority: taskPrioritySchema,
  status: taskStatusSchema,
});

export const moveTaskSchema = z.object({
  taskId: z.string().uuid(),
  status: taskStatusSchema,
  position: z.number().finite(),
});

export const createSubtaskSchema = z.object({
  taskId: z.string().uuid(),
  projectId: z.string().uuid(),
  title: z
    .string()
    .trim()
    .min(1, "Escribe la subtarea.")
    .max(200, "La subtarea no puede superar los 200 caracteres."),
});

export const idSchema = z.string().uuid("Identificador no válido.");

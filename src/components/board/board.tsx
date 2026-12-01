"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus } from "lucide-react";
import { moveTask } from "@/lib/actions/tasks";
import { STATUS_META, TASK_STATUSES } from "@/lib/constants";
import { positionBetween } from "@/lib/position";
import type { TaskStatus, TaskWithSubtasks } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PriorityBadge, TypeBadge } from "@/components/ui/badges";
import { TaskCreateDialog } from "@/components/tasks/task-create-dialog";
import { TaskSheet } from "@/components/tasks/task-sheet";

type Columns = Record<TaskStatus, TaskWithSubtasks[]>;

function groupTasks(tasks: TaskWithSubtasks[]): Columns {
  const columns: Columns = { todo: [], in_progress: [], done: [] };
  for (const task of tasks) {
    columns[task.status].push(task);
  }
  for (const status of TASK_STATUSES) {
    columns[status].sort(
      (a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at),
    );
  }
  return columns;
}

function findTask(columns: Columns, id: string) {
  for (const status of TASK_STATUSES) {
    const task = columns[status].find((item) => item.id === id);
    if (task) return task;
  }
  return null;
}

function CardVisual({
  task,
  onOpen,
  dragHandle,
  overlay = false,
}: {
  task: TaskWithSubtasks;
  onOpen?: () => void;
  dragHandle?: React.ReactNode;
  overlay?: boolean;
}) {
  const done = task.subtasks.filter((subtask) => subtask.done).length;
  const total = task.subtasks.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-3 shadow-soft transition-[border-color,box-shadow] duration-150",
        overlay
          ? "rotate-[1.2deg] scale-[1.02] border-accent/30 shadow-lifted"
          : "group-hover:border-border-strong group-hover:shadow-lifted",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <TypeBadge type={task.type} />
          <PriorityBadge priority={task.priority} />
        </div>
        {dragHandle}
      </div>

      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="mt-2 block w-full cursor-pointer text-left text-[13px] font-medium leading-snug tracking-[-0.005em] transition-colors hover:text-accent"
        >
          {task.title}
        </button>
      ) : (
        <p className="mt-2 text-[13px] font-medium leading-snug tracking-[-0.005em]">
          {task.title}
        </p>
      )}

      {total > 0 ? (
        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-success transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[10px] font-medium tabular-nums text-faint">
            {done}/{total}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function SortableTaskCard({
  task,
  onOpen,
}: {
  task: TaskWithSubtasks;
  onOpen: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", status: task.status },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn("group relative", isDragging && "opacity-30")}
    >
      <CardVisual
        task={task}
        onOpen={onOpen}
        dragHandle={
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Mover «${task.title}»`}
            className="shrink-0 cursor-grab touch-none rounded p-1 text-faint opacity-0 transition-[opacity,color] duration-150 hover:text-text focus-visible:opacity-100 active:cursor-grabbing group-hover:opacity-100"
          >
            <GripVertical className="size-3.5" aria-hidden />
          </button>
        }
      />
    </div>
  );
}

function BoardColumn({
  status,
  tasks,
  onOpen,
  onAdd,
}: {
  status: TaskStatus;
  tasks: TaskWithSubtasks[];
  onOpen: (id: string) => void;
  onAdd: (status: TaskStatus) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column:${status}`,
    data: { type: "column", status },
  });
  const meta = STATUS_META[status];

  return (
    <section className="flex w-[300px] shrink-0 flex-col sm:w-[320px] xl:w-auto xl:flex-1">
      <header className="mb-2 flex h-8 items-center gap-2 px-1">
        <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden />
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          {meta.label}
        </h2>
        <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-faint">
          {tasks.length}
        </span>
        <button
          type="button"
          onClick={() => onAdd(status)}
          className="ml-auto flex size-6 items-center justify-center rounded-md text-faint transition-colors hover:bg-surface-2 hover:text-text"
          aria-label={`Añadir tarea en ${meta.label}`}
        >
          <Plus className="size-3.5" />
        </button>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-[240px] flex-1 flex-col gap-2 rounded-2xl border border-transparent bg-surface/45 p-2 transition-colors duration-150",
          isOver && "border-accent/30 bg-accent-soft/40",
        )}
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              onOpen={() => onOpen(task.id)}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border-strong/60 px-4 py-10 text-center text-[12px] leading-relaxed text-faint">
            {isOver ? "Suelta aquí" : "Arrastra una tarea o crea una nueva"}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function Board({
  projectId,
  initialTasks,
  initialTaskId,
}: {
  projectId: string;
  initialTasks: TaskWithSubtasks[];
  initialTaskId?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [columns, setColumns] = useState<Columns>(() => groupTasks(initialTasks));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTaskId ?? null,
  );
  const [createStatus, setCreateStatus] = useState<TaskStatus | null>(null);
  const [pending, startTransition] = useTransition();
  const columnsRef = useRef(columns);
  const dragStartRef = useRef<{ status: TaskStatus; index: number } | null>(null);

  useEffect(() => {
    columnsRef.current = columns;
  }, [columns]);

  useEffect(() => {
    // Sincroniza el estado local con los datos frescos de RSC tras un refresh.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColumns(groupTasks(initialTasks));
  }, [initialTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const activeTask = useMemo(
    () => (activeId ? findTask(columns, activeId) : null),
    [activeId, columns],
  );

  const selectedTask = useMemo(
    () => (selectedId ? findTask(columns, selectedId) : null),
    [selectedId, columns],
  );

  const totalTasks = useMemo(
    () => TASK_STATUSES.reduce((sum, status) => sum + columns[status].length, 0),
    [columns],
  );

  function updateTaskUrl(taskId: string | null) {
    const params = new URLSearchParams(window.location.search);
    if (taskId) params.set("task", taskId);
    else params.delete("task");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  }

  function openTask(taskId: string) {
    setSelectedId(taskId);
    updateTaskUrl(taskId);
  }

  function closeTask() {
    setSelectedId(null);
    updateTaskUrl(null);
  }

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    setActiveId(id);
    const current = columnsRef.current;
    for (const status of TASK_STATUSES) {
      const index = current[status].findIndex((task) => task.id === id);
      if (index !== -1) {
        dragStartRef.current = { status, index };
        break;
      }
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeTaskId = String(active.id);
    const overId = String(over.id);

    setColumns((previous) => {
      const from = TASK_STATUSES.find((status) =>
        previous[status].some((task) => task.id === activeTaskId),
      );
      if (!from) return previous;

      let to: TaskStatus | undefined;
      if (overId.startsWith("column:")) {
        to = overId.slice(7) as TaskStatus;
      } else {
        to = TASK_STATUSES.find((status) =>
          previous[status].some((task) => task.id === overId),
        );
      }
      if (!to) return previous;

      const source = previous[from];
      const fromIndex = source.findIndex((task) => task.id === activeTaskId);
      if (fromIndex < 0) return previous;

      if (from === to) {
        const toIndex = overId.startsWith("column:")
          ? source.length - 1
          : source.findIndex((task) => task.id === overId);
        if (toIndex < 0 || toIndex === fromIndex) return previous;
        return { ...previous, [from]: arrayMove(source, fromIndex, toIndex) };
      }

      const target = previous[to];
      const overIndex = overId.startsWith("column:")
        ? target.length
        : target.findIndex((task) => task.id === overId);
      const insertAt = overIndex < 0 ? target.length : overIndex;

      return {
        ...previous,
        [from]: source.filter((task) => task.id !== activeTaskId),
        [to]: [
          ...target.slice(0, insertAt),
          { ...source[fromIndex], status: to },
          ...target.slice(insertAt),
        ],
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const activeTaskId = String(event.active.id);
    const start = dragStartRef.current;
    dragStartRef.current = null;

    const current = columnsRef.current;
    const status = TASK_STATUSES.find((key) =>
      current[key].some((task) => task.id === activeTaskId),
    );
    if (!status) return;

    const list = current[status];
    const index = list.findIndex((task) => task.id === activeTaskId);
    const task = list[index];
    if (!task) return;

    if (start && start.status === status && start.index === index) return;

    const position = positionBetween(
      list[index - 1]?.position,
      list[index + 1]?.position,
    );

    setColumns((previous) => ({
      ...previous,
      [status]: previous[status].map((item) =>
        item.id === task.id ? { ...item, position, status } : item,
      ),
    }));

    startTransition(async () => {
      const result = await moveTask({
        taskId: task.id,
        status,
        position,
      });
      if (!result.ok) {
        toast.error(result.error);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex min-h-[60vh] flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[13px] font-semibold tracking-[-0.01em]">Tablero</h2>
          <span className="text-[11px] text-faint">
            {totalTasks} {totalTasks === 1 ? "tarjeta" : "tarjetas"}
          </span>
          {pending ? (
            <span className="text-[11px] text-faint">Guardando…</span>
          ) : null}
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setCreateStatus("todo")}
        >
          <Plus className="size-4" aria-hidden />
          Nueva tarea
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setActiveId(null);
          dragStartRef.current = null;
        }}
      >
        <div className="scrollbar-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-6">
          {TASK_STATUSES.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={columns[status]}
              onOpen={openTask}
              onAdd={(value) => setCreateStatus(value)}
            />
          ))}
        </div>

        <DragOverlay
          dropAnimation={{
            duration: 220,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {activeTask ? (
            <div className="w-[280px] cursor-grabbing">
              <CardVisual task={activeTask} overlay />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskCreateDialog
        key={createStatus ?? "closed"}
        open={createStatus !== null}
        onClose={() => setCreateStatus(null)}
        projectId={projectId}
        defaultStatus={createStatus ?? "todo"}
      />

      {selectedTask ? (
        <TaskSheet
          key={selectedTask.id}
          task={selectedTask}
          projectId={projectId}
          onClose={closeTask}
        />
      ) : null}
    </div>
  );
}

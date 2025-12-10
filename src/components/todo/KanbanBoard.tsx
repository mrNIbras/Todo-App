import { useState } from 'react';
import { Task, COLUMNS, Label } from '@/types/todo';
import { KanbanColumn } from './KanbanColumn';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  tasksByStatus: Record<string, Task[]>;
  labels: Label[];
  onMoveTask: (taskId: string, newStatus: string, newOrder?: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onCompleteTask: (id: string) => void;
}

export function KanbanBoard({
  tasksByStatus,
  labels,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const taskId = active.id as string;
    
    // Find the task across all columns
    for (const tasks of Object.values(tasksByStatus)) {
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        setActiveTask(task);
        break;
      }
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the active task's current column
    let activeColumn: string | null = null;
    for (const [column, tasks] of Object.entries(tasksByStatus)) {
      if (tasks.find((t) => t.id === activeId)) {
        activeColumn = column;
        break;
      }
    }

    // Determine the target column
    let targetColumn: string | null = null;
    
    // Check if dropping on a column directly
    if (COLUMNS.find((c) => c.id === overId)) {
      targetColumn = overId;
    } else {
      // Check if dropping on another task
      for (const [column, tasks] of Object.entries(tasksByStatus)) {
        if (tasks.find((t) => t.id === overId)) {
          targetColumn = column;
          break;
        }
      }
    }

    // Move task to new column if it changed
    if (activeColumn && targetColumn && activeColumn !== targetColumn) {
      onMoveTask(activeId, targetColumn);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={tasksByStatus[column.id] || []}
            labels={labels}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onCompleteTask={onCompleteTask}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask && (
          <div className="rotate-3 shadow-2xl">
            <TaskCard
              task={activeTask}
              labels={labels}
              onEdit={() => {}}
              onDelete={() => {}}
              onComplete={() => {}}
              isDragging
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

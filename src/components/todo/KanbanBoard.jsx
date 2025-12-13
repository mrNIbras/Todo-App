import { useState } from 'react';
import { COLUMNS } from '@/types/todo';
import { KanbanColumn } from './KanbanColumn';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';

export function KanbanBoard({
  tasksByStatus,
  labels,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
}) {
  const [activeTask, setActiveTask] = useState(null);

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

  const handleDragStart = (event) => {
    const { active } = event;
    const taskId = active.id;

    // Find the task across all columns
    for (const tasks of Object.values(tasksByStatus)) {
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        setActiveTask(task);
        break;
      }
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find the active task's current column
    let activeColumn = null;
    for (const [column, tasks] of Object.entries(tasksByStatus)) {
      if (tasks.find((t) => t.id === activeId)) {
        activeColumn = column;
        break;
      }
    }

    // Determine the target column
    let targetColumn = null;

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

  const handleDragEnd = (event) => {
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
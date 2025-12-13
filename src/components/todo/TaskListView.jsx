import { TaskCard } from './TaskCard';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { useState } from 'react';

export function TaskListView({
  tasks,
  labels,
  selectedTasks,
  onSelectTask,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
  onReorderTasks,
}) {
  // Inner component to handle sortable logic
  const SortableTaskCard = ({ task, ...props }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: task.id });

    const style = {
      transform: transform ? `translateY(${transform.y}px)` : undefined,
      transition,
    };

    return (
      <TaskCard
        ref={setNodeRef}
        style={style}
        task={task}
        isDragging={isDragging}
        attributes={attributes}
        listeners={listeners}
        {...props}
      />
    );
  };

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

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 mb-4 rounded-full bg-muted flex items-center justify-center">
          <svg
            className="w-8 h-8 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium mb-1">No tasks found</h3>
        <p className="text-muted-foreground text-sm">
          Create a new task or adjust your filters
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(event) => {
        const task = tasks.find((t) => t.id === event.active.id);
        if (task) setActiveTask(task);
      }}
      onDragEnd={(event) => {
        setActiveTask(null);
        const { active, over } = event;
        if (over && active.id !== over.id) {
          onReorderTasks(active.id, over.id, 'before');
        }
      }}
    >
      <div className="space-y-2">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              labels={labels}
              isSelected={selectedTasks.includes(task.id)}
              onSelect={onSelectTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onComplete={onCompleteTask}
            />
          ))}
        </SortableContext>
      </div>

      <DragOverlay>
        {activeTask && (
          <div className="rotate-2 shadow-2xl">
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
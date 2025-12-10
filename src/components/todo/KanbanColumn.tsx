import { Task, TaskStatus, COLUMNS, Label } from '@/types/todo';
import { TaskCard } from './TaskCard';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Circle, Clock, CheckCircle2 } from 'lucide-react';

interface KanbanColumnProps {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
  labels: Label[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onCompleteTask: (id: string) => void;
}

const columnIcons: Record<TaskStatus, React.ReactNode> = {
  todo: <Circle className="h-4 w-4 text-status-todo" />,
  inprogress: <Clock className="h-4 w-4 text-status-inprogress" />,
  done: <CheckCircle2 className="h-4 w-4 text-status-done" />,
  archived: <CheckCircle2 className="h-4 w-4 text-status-archived" />,
};

export function KanbanColumn({
  column,
  tasks,
  labels,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div
      className={cn(
        'flex flex-col min-w-[300px] max-w-[350px] rounded-xl',
        `bg-${column.color}`,
        isOver && 'ring-2 ring-primary ring-offset-2'
      )}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 p-3 pb-2">
        {columnIcons[column.id]}
        <h3 className="text-sm font-semibold">{column.title}</h3>
        <Badge variant="secondary" className="ml-auto text-xs">
          {tasks.length}
        </Badge>
      </div>

      {/* Tasks container */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 p-2 pt-1 space-y-2 overflow-y-auto min-h-[200px]',
          'transition-colors duration-200',
          isOver && 'bg-primary/5'
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              labels={labels}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onComplete={onCompleteTask}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-24 text-muted-foreground text-sm border-2 border-dashed rounded-lg">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}

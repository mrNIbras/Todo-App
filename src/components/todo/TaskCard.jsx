import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar, Flag, GripVertical, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import * as React from 'react';

const priorityConfig = {
  high: { label: 'High', className: 'priority-badge-high' },
  medium: { label: 'Medium', className: 'priority-badge-medium' },
  low: { label: 'Low', className: 'priority-badge-low' },
};

function formatDueDate(dueDate) {
  const date = parseISO(dueDate);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d');
}

function getDueDateStyle(dueDate, isDone) {
  if (isDone) return 'text-muted-foreground';
  const date = parseISO(dueDate);
  if (isPast(date) && !isToday(date)) return 'text-destructive';
  if (isToday(date)) return 'text-status-inprogress';
  return 'text-muted-foreground';
}

export const TaskCard = React.forwardRef(({
  task,
  labels,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onComplete,
  isDragging,
  style,
  listeners,
  attributes,
  ...props
}, ref) => {
  const taskLabels = labels.filter((l) => task.labels.includes(l.id));
  const isDone = task.status === 'done';

  return (
    <div
      ref={ref}
      style={style}
      {...attributes}
      className={cn(
        'group relative rounded-lg border bg-card p-3 shadow-card transition-all duration-200',
        'hover:shadow-card-hover hover:border-primary/20',
        isDone && 'opacity-60',
        isDragging && 'opacity-50 shadow-lg scale-[1.02] rotate-1',
        isSelected && 'ring-2 ring-primary'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Drag handle */}
        <button
          className="mt-0.5 cursor-grab text-muted-foreground/50 hover:text-muted-foreground active:cursor-grabbing"
          {...listeners}
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        {/* Checkbox */}
        <Checkbox
          checked={isDone}
          onCheckedChange={() => onComplete(task.id)}
          className="mt-1 h-4 w-4"
        />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                'text-sm font-medium leading-tight',
                isDone && 'line-through text-muted-foreground'
              )}
            >
              {task.title}
            </h3>

            {/* Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(task)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(task.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {task.description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Labels and metadata */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {/* Priority */}
            <Badge
              variant="secondary"
              className={cn(
                'px-1.5 py-0 text-[10px] font-medium',
                priorityConfig[task.priority].className
              )}
            >
              <Flag className="h-2.5 w-2.5 mr-1" />
              {priorityConfig[task.priority].label}
            </Badge>

            {/* Due date */}
            {task.dueDate && (
              <Badge
                variant="secondary"
                className={cn(
                  'px-1.5 py-0 text-[10px] font-medium bg-secondary',
                  getDueDateStyle(task.dueDate, isDone)
                )}
              >
                <Calendar className="h-2.5 w-2.5 mr-1" />
                {formatDueDate(task.dueDate)}
              </Badge>
            )}

            {/* Labels */}
            {taskLabels.map((label) => (
              <Badge
                key={label.id}
                variant="secondary"
                className="px-1.5 py-0 text-[10px] font-medium"
                style={{
                  backgroundColor: `${label.color}20`,
                  color: label.color,
                  borderColor: `${label.color}40`,
                }}
              >
                {label.name}
              </Badge>
            ))}
          </div>
        </div>

        {/* Selection checkbox for bulk actions */}
        {onSelect && (
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(task.id, checked)}
            className="mt-1 h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity"
          />
        )}
      </div>
    </div>
  );
});
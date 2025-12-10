import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TaskPriority, TaskStatus } from '@/types/todo';
import { Trash2, CheckCircle2, Tag, Flag, X, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BulkActionsBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkComplete: () => void;
  onBulkDelete: () => void;
  onBulkChangePriority: (priority: TaskPriority) => void;
  onBulkChangeStatus: (status: TaskStatus) => void;
}

export function BulkActionsBar({
  selectedCount,
  onClearSelection,
  onBulkComplete,
  onBulkDelete,
  onBulkChangePriority,
  onBulkChangeStatus,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-50',
        'flex items-center gap-3 px-4 py-3 rounded-xl',
        'bg-card border shadow-glass-lg animate-slide-in-right'
      )}
    >
      <Badge variant="secondary" className="font-semibold">
        {selectedCount} selected
      </Badge>

      <div className="h-6 w-px bg-border" />

      <Button variant="ghost" size="sm" onClick={onBulkComplete}>
        <CheckCircle2 className="h-4 w-4 mr-2" />
        Complete
      </Button>

      <Select onValueChange={(v) => onBulkChangeStatus(v as TaskStatus)}>
        <SelectTrigger className="w-[130px] h-8">
          <ArrowRight className="h-4 w-4 mr-2" />
          Move to...
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="inprogress">In Progress</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>

      <Select onValueChange={(v) => onBulkChangePriority(v as TaskPriority)}>
        <SelectTrigger className="w-[120px] h-8">
          <Flag className="h-4 w-4 mr-2" />
          Priority
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
        </SelectContent>
      </Select>

      <Button
        variant="ghost"
        size="sm"
        onClick={onBulkDelete}
        className="text-destructive hover:text-destructive"
      >
        <Trash2 className="h-4 w-4 mr-2" />
        Delete
      </Button>

      <div className="h-6 w-px bg-border" />

      <Button variant="ghost" size="icon" onClick={onClearSelection} className="h-8 w-8">
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}

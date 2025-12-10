import { FilterState, TaskStatus, TaskPriority, Label } from '@/types/todo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  Calendar,
  Circle,
  Clock,
  CheckCircle2,
  Flag,
  Tag,
  Filter,
  X,
} from 'lucide-react';

interface FilterSidebarProps {
  filters: FilterState;
  labels: Label[];
  onFiltersChange: (filters: FilterState) => void;
  stats: {
    total: number;
    completed: number;
    overdue: number;
    dueToday: number;
  };
}

const statusOptions: { value: TaskStatus; label: string; icon: React.ReactNode }[] = [
  { value: 'todo', label: 'To Do', icon: <Circle className="h-4 w-4 text-status-todo" /> },
  { value: 'inprogress', label: 'In Progress', icon: <Clock className="h-4 w-4 text-status-inprogress" /> },
  { value: 'done', label: 'Done', icon: <CheckCircle2 className="h-4 w-4 text-status-done" /> },
];

const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'high', label: 'High', color: 'priority-high' },
  { value: 'medium', label: 'Medium', color: 'priority-medium' },
  { value: 'low', label: 'Low', color: 'priority-low' },
];

const dueDateOptions: { value: FilterState['dueDate']; label: string }[] = [
  { value: 'all', label: 'All dates' },
  { value: 'today', label: 'Due today' },
  { value: 'week', label: 'Due this week' },
  { value: 'overdue', label: 'Overdue' },
];

export function FilterSidebar({ filters, labels, onFiltersChange, stats }: FilterSidebarProps) {
  const toggleStatus = (status: TaskStatus) => {
    const newStatuses = filters.status.includes(status)
      ? filters.status.filter((s) => s !== status)
      : [...filters.status, status];
    onFiltersChange({ ...filters, status: newStatuses });
  };

  const togglePriority = (priority: TaskPriority) => {
    const newPriorities = filters.priority.includes(priority)
      ? filters.priority.filter((p) => p !== priority)
      : [...filters.priority, priority];
    onFiltersChange({ ...filters, priority: newPriorities });
  };

  const toggleLabel = (labelId: string) => {
    const newLabels = filters.labels.includes(labelId)
      ? filters.labels.filter((l) => l !== labelId)
      : [...filters.labels, labelId];
    onFiltersChange({ ...filters, labels: newLabels });
  };

  const setDueDate = (dueDate: FilterState['dueDate']) => {
    onFiltersChange({ ...filters, dueDate });
  };

  const clearFilters = () => {
    onFiltersChange({
      status: [],
      priority: [],
      labels: [],
      dueDate: 'all',
      search: filters.search,
    });
  };

  const hasActiveFilters =
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.labels.length > 0 ||
    filters.dueDate !== 'all';

  return (
    <aside className="w-64 shrink-0 border-r bg-sidebar p-4 overflow-y-auto">
      {/* Stats */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Overview
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-secondary/50 rounded-lg p-3">
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
          <div className="bg-status-done/10 rounded-lg p-3">
            <div className="text-2xl font-bold text-status-done">{stats.completed}</div>
            <div className="text-xs text-muted-foreground">Done</div>
          </div>
          <div className="bg-status-inprogress/10 rounded-lg p-3">
            <div className="text-2xl font-bold text-status-inprogress">{stats.dueToday}</div>
            <div className="text-xs text-muted-foreground">Due Today</div>
          </div>
          <div className="bg-destructive/10 rounded-lg p-3">
            <div className="text-2xl font-bold text-destructive">{stats.overdue}</div>
            <div className="text-xs text-muted-foreground">Overdue</div>
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Filters Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <Filter className="h-3.5 w-3.5" />
          Filters
        </h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 text-xs">
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Status Filter */}
      <div className="mb-4">
        <h4 className="text-sm font-medium mb-2">Status</h4>
        <div className="space-y-1.5">
          {statusOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors',
                filters.status.includes(option.value)
                  ? 'bg-accent'
                  : 'hover:bg-accent/50'
              )}
            >
              <Checkbox
                checked={filters.status.includes(option.value)}
                onCheckedChange={() => toggleStatus(option.value)}
              />
              {option.icon}
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Priority Filter */}
      <div className="mb-4">
        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
          <Flag className="h-4 w-4" />
          Priority
        </h4>
        <div className="space-y-1.5">
          {priorityOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors',
                filters.priority.includes(option.value)
                  ? 'bg-accent'
                  : 'hover:bg-accent/50'
              )}
            >
              <Checkbox
                checked={filters.priority.includes(option.value)}
                onCheckedChange={() => togglePriority(option.value)}
              />
              <span className={cn('w-2 h-2 rounded-full', `bg-${option.color}`)} />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Due Date Filter */}
      <div className="mb-4">
        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Due Date
        </h4>
        <div className="space-y-1">
          {dueDateOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setDueDate(option.value)}
              className={cn(
                'w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors',
                filters.dueDate === option.value
                  ? 'bg-accent text-accent-foreground'
                  : 'hover:bg-accent/50'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Labels Filter */}
      <div className="mb-4">
        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
          <Tag className="h-4 w-4" />
          Labels
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {labels.map((label) => (
            <Badge
              key={label.id}
              variant="secondary"
              className={cn(
                'cursor-pointer transition-all text-xs',
                filters.labels.includes(label.id)
                  ? 'ring-2 ring-offset-1'
                  : 'opacity-70 hover:opacity-100'
              )}
              style={{
                backgroundColor: `${label.color}20`,
                color: label.color,
                borderColor: `${label.color}40`,
                '--tw-ring-color': label.color,
              } as React.CSSProperties}
              onClick={() => toggleLabel(label.id)}
            >
              {label.name}
            </Badge>
          ))}
        </div>
      </div>
    </aside>
  );
}

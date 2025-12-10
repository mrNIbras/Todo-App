export type TaskStatus = 'todo' | 'inprogress' | 'done' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ViewMode = 'list' | 'board';

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface ActivityLog {
  action: 'created' | 'updated' | 'completed' | 'moved' | 'deleted';
  at: string;
  details?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  order: number;
  activity: ActivityLog[];
}

export interface FilterState {
  status: TaskStatus[];
  priority: TaskPriority[];
  labels: string[];
  dueDate: 'all' | 'today' | 'week' | 'overdue';
  search: string;
}

export interface SortState {
  by: 'dueDate' | 'priority' | 'createdAt' | 'order' | 'title';
  direction: 'asc' | 'desc';
}

export interface AppSettings {
  defaultView: ViewMode;
  theme: 'light' | 'dark' | 'system';
}

export const DEFAULT_LABELS: Label[] = [
  { id: 'work', name: 'Work', color: '#3b82f6' },
  { id: 'personal', name: 'Personal', color: '#8b5cf6' },
  { id: 'urgent', name: 'Urgent', color: '#ef4444' },
  { id: 'ideas', name: 'Ideas', color: '#f59e0b' },
  { id: 'learning', name: 'Learning', color: '#10b981' },
];

export const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'todo', title: 'To Do', color: 'column-todo' },
  { id: 'inprogress', title: 'In Progress', color: 'column-inprogress' },
  { id: 'done', title: 'Done', color: 'column-done' },
];

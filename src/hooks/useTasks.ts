import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';
import { Task, TaskStatus, TaskPriority, FilterState, SortState, Label, DEFAULT_LABELS, AppSettings } from '@/types/todo';
import { isToday, isThisWeek, isPast, parseISO, startOfDay } from 'date-fns';

const TASKS_KEY = 'todo-app-tasks';
const LABELS_KEY = 'todo-app-labels';
const SETTINGS_KEY = 'todo-app-settings';
const FILTERS_KEY = 'todo-app-filters';
const INITIALIZED_KEY = 'todo-app-initialized';

// Sample tasks to show on first load
const SAMPLE_TASKS: Task[] = [
  {
    id: 'sample-1',
    title: 'Welcome to TaskFlow! 🎉',
    description: 'This is your new task management app. Drag tasks between columns, create new tasks, and stay organized.',
    status: 'todo',
    priority: 'high',
    labels: ['work'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    order: 0,
    activity: [{ action: 'created', at: new Date().toISOString() }],
  },
  {
    id: 'sample-2',
    title: 'Try drag and drop',
    description: 'Grab any task card and drag it to another column to change its status.',
    status: 'todo',
    priority: 'medium',
    labels: ['learning'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    order: 1,
    activity: [{ action: 'created', at: new Date().toISOString() }],
  },
  {
    id: 'sample-3',
    title: 'Explore filters and search',
    description: 'Use the sidebar to filter tasks by status, priority, labels, or due date. Try the search bar too!',
    status: 'inprogress',
    priority: 'medium',
    labels: ['learning'],
    dueDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    order: 0,
    activity: [{ action: 'created', at: new Date().toISOString() }],
  },
  {
    id: 'sample-4',
    title: 'Switch between Board and List views',
    description: 'Click the Board/List toggle in the header to change how you view your tasks.',
    status: 'done',
    priority: 'low',
    labels: ['personal'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    order: 0,
    activity: [{ action: 'created', at: new Date().toISOString() }, { action: 'completed', at: new Date().toISOString() }],
  },
];

const defaultSettings: AppSettings = {
  defaultView: 'board',
  theme: 'system',
};

const defaultFilters: FilterState = {
  status: [],
  priority: [],
  labels: [],
  dueDate: 'all',
  search: '',
};

export function useTasks() {
  const [initialized, setInitialized] = useLocalStorage<boolean>(INITIALIZED_KEY, false);
  const [tasks, setTasks] = useLocalStorage<Task[]>(TASKS_KEY, []);
  const [labels, setLabels] = useLocalStorage<Label[]>(LABELS_KEY, DEFAULT_LABELS);
  const [settings, setSettings] = useLocalStorage<AppSettings>(SETTINGS_KEY, defaultSettings);
  const [filters, setFilters] = useLocalStorage<FilterState>(FILTERS_KEY, defaultFilters);
  const [sort, setSort] = useLocalStorage<SortState>('todo-app-sort', { by: 'order', direction: 'asc' });

  // Initialize with sample tasks on first load
  if (!initialized && tasks.length === 0) {
    setTasks(SAMPLE_TASKS);
    setInitialized(true);
  }

  const createTask = useCallback((taskData: Partial<Task>) => {
    const now = new Date().toISOString();
    const maxOrder = tasks.reduce((max, t) => Math.max(max, t.order), 0);
    
    const newTask: Task = {
      id: uuidv4(),
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      status: taskData.status || 'todo',
      priority: taskData.priority || 'medium',
      labels: taskData.labels || [],
      dueDate: taskData.dueDate,
      createdAt: now,
      updatedAt: now,
      order: maxOrder + 1,
      activity: [{ action: 'created', at: now }],
    };

    setTasks((prev) => [...prev, newTask]);
    return newTask;
  }, [tasks, setTasks]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const now = new Date().toISOString();
        return {
          ...task,
          ...updates,
          updatedAt: now,
          activity: [
            ...task.activity,
            { action: 'updated', at: now, details: Object.keys(updates).join(', ') },
          ],
        };
      })
    );
  }, [setTasks]);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, [setTasks]);

  const moveTask = useCallback((taskId: string, newStatus: TaskStatus, newOrder?: number) => {
    setTasks((prev) => {
      const taskIndex = prev.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return prev;

      const task = prev[taskIndex];
      const now = new Date().toISOString();
      
      // Calculate new order if not provided
      let order = newOrder;
      if (order === undefined) {
        const tasksInColumn = prev.filter((t) => t.status === newStatus && t.id !== taskId);
        order = tasksInColumn.length > 0 
          ? Math.max(...tasksInColumn.map((t) => t.order)) + 1 
          : 0;
      }

      const updatedTask: Task = {
        ...task,
        status: newStatus,
        order,
        updatedAt: now,
        activity: [
          ...task.activity,
          { action: 'moved', at: now, details: `Moved to ${newStatus}` },
        ],
      };

      const newTasks = [...prev];
      newTasks[taskIndex] = updatedTask;
      return newTasks;
    });
  }, [setTasks]);

  const reorderTasks = useCallback((taskId: string, targetTaskId: string, position: 'before' | 'after') => {
    setTasks((prev) => {
      const taskIndex = prev.findIndex((t) => t.id === taskId);
      const targetIndex = prev.findIndex((t) => t.id === targetTaskId);
      
      if (taskIndex === -1 || targetIndex === -1) return prev;

      const task = prev[taskIndex];
      const targetTask = prev[targetIndex];
      
      // Only reorder within the same status
      if (task.status !== targetTask.status) return prev;

      const tasksInColumn = prev
        .filter((t) => t.status === task.status)
        .sort((a, b) => a.order - b.order);

      // Remove the task from its current position
      const filteredTasks = tasksInColumn.filter((t) => t.id !== taskId);
      
      // Find the target position
      const targetIdx = filteredTasks.findIndex((t) => t.id === targetTaskId);
      const insertIdx = position === 'before' ? targetIdx : targetIdx + 1;

      // Insert the task at the new position
      filteredTasks.splice(insertIdx, 0, task);

      // Update orders
      const updatedTasks = prev.map((t) => {
        const idx = filteredTasks.findIndex((ft) => ft.id === t.id);
        if (idx !== -1) {
          return { ...t, order: idx };
        }
        return t;
      });

      return updatedTasks;
    });
  }, [setTasks]);

  const bulkUpdateTasks = useCallback((taskIds: string[], updates: Partial<Task>) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) => {
        if (!taskIds.includes(task.id)) return task;
        return {
          ...task,
          ...updates,
          updatedAt: now,
          activity: [
            ...task.activity,
            { action: 'updated', at: now, details: 'Bulk update' },
          ],
        };
      })
    );
  }, [setTasks]);

  const bulkDeleteTasks = useCallback((taskIds: string[]) => {
    setTasks((prev) => prev.filter((task) => !taskIds.includes(task.id)));
  }, [setTasks]);

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // Apply filters
    if (filters.status.length > 0) {
      result = result.filter((task) => filters.status.includes(task.status));
    }

    if (filters.priority.length > 0) {
      result = result.filter((task) => filters.priority.includes(task.priority));
    }

    if (filters.labels.length > 0) {
      result = result.filter((task) => 
        filters.labels.some((label) => task.labels.includes(label))
      );
    }

    if (filters.dueDate !== 'all') {
      result = result.filter((task) => {
        if (!task.dueDate) return false;
        const dueDate = parseISO(task.dueDate);
        const today = startOfDay(new Date());
        
        switch (filters.dueDate) {
          case 'today':
            return isToday(dueDate);
          case 'week':
            return isThisWeek(dueDate, { weekStartsOn: 1 });
          case 'overdue':
            return isPast(dueDate) && !isToday(dueDate);
          default:
            return true;
        }
      });
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(searchLower) ||
          (task.description && task.description.toLowerCase().includes(searchLower))
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;

      switch (sort.by) {
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) comparison = 0;
          else if (!a.dueDate) comparison = 1;
          else if (!b.dueDate) comparison = -1;
          else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
        case 'priority':
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'order':
        default:
          comparison = a.order - b.order;
          break;
      }

      return sort.direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tasks, filters, sort]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      inprogress: [],
      done: [],
      archived: [],
    };

    filteredAndSortedTasks.forEach((task) => {
      grouped[task.status].push(task);
    });

    return grouped;
  }, [filteredAndSortedTasks]);

  const exportTasks = useCallback(() => {
    const data = {
      tasks,
      labels,
      settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todo-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [tasks, labels, settings]);

  const importTasks = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.tasks && Array.isArray(data.tasks)) {
        setTasks(data.tasks);
      }
      if (data.labels && Array.isArray(data.labels)) {
        setLabels(data.labels);
      }
      if (data.settings) {
        setSettings(data.settings);
      }
      return true;
    } catch (error) {
      console.error('Error importing tasks:', error);
      return false;
    }
  }, [setTasks, setLabels, setSettings]);

  const createLabel = useCallback((label: Omit<Label, 'id'>) => {
    const newLabel: Label = { ...label, id: uuidv4() };
    setLabels((prev) => [...prev, newLabel]);
    return newLabel;
  }, [setLabels]);

  const updateLabel = useCallback((id: string, updates: Partial<Label>) => {
    setLabels((prev) =>
      prev.map((label) => (label.id === id ? { ...label, ...updates } : label))
    );
  }, [setLabels]);

  const deleteLabel = useCallback((id: string) => {
    setLabels((prev) => prev.filter((label) => label.id !== id));
    // Remove label from all tasks
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        labels: task.labels.filter((labelId) => labelId !== id),
      }))
    );
  }, [setLabels, setTasks]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter((t) => {
      if (!t.dueDate || t.status === 'done') return false;
      return isPast(parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate));
    }).length;
    const dueToday = tasks.filter((t) => {
      if (!t.dueDate || t.status === 'done') return false;
      return isToday(parseISO(t.dueDate));
    }).length;

    return { total, completed, overdue, dueToday };
  }, [tasks]);

  return {
    tasks: filteredAndSortedTasks,
    tasksByStatus,
    labels,
    settings,
    filters,
    sort,
    stats,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTasks,
    bulkUpdateTasks,
    bulkDeleteTasks,
    exportTasks,
    importTasks,
    createLabel,
    updateLabel,
    deleteLabel,
    setSettings,
    setFilters,
    setSort,
  };
}

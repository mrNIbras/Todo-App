import { useState, useEffect, useCallback } from 'react';
import { TasksProvider, useTasksContext } from '@/context/TasksContext';
import { TodoHeader } from '@/components/todo/TodoHeader';
import { FilterSidebar } from '@/components/todo/FilterSidebar';
import { KanbanBoard } from '@/components/todo/KanbanBoard';
import { TaskListView } from '@/components/todo/TaskListView';
import { TaskModal } from '@/components/todo/TaskModal';
import { BulkActionsBar } from '@/components/todo/BulkActionsBar';
import { ImportDialog } from '@/components/todo/ImportDialog';
import { ViewMode, Task, TaskStatus, TaskPriority } from '@/types/todo';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

function TodoAppContent() {
  const {
    tasks,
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
    setSettings,
    setFilters,
    setSort,
  } = useTasksContext();

  const { toast } = useToast();

  const [viewMode, setViewMode] = useState<ViewMode>(settings.defaultView);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  // Apply theme
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(settings.theme);
    }
  }, [settings.theme]);

  const handleNewTask = () => {
    setEditingTask(undefined);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (taskData: Partial<Task>) => {
    if (taskData.id) {
      updateTask(taskData.id, taskData);
      toast({
        title: 'Task updated',
        description: 'Your task has been updated successfully.',
      });
    } else {
      createTask(taskData);
      toast({
        title: 'Task created',
        description: 'Your new task has been created.',
      });
    }
  };

  const handleDeleteTask = (id: string) => {
    setTaskToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete);
      toast({
        title: 'Task deleted',
        description: 'The task has been deleted.',
      });
      setTaskToDelete(null);
    }
    setDeleteConfirmOpen(false);
  };

  const handleCompleteTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
      updateTask(id, { status: newStatus });
      toast({
        title: newStatus === 'done' ? 'Task completed!' : 'Task reopened',
        description:
          newStatus === 'done'
            ? 'Great job! Task marked as complete.'
            : 'Task moved back to To Do.',
      });
    }
  };

  const handleSelectTask = (id: string, selected: boolean) => {
    setSelectedTasks((prev) =>
      selected ? [...prev, id] : prev.filter((taskId) => taskId !== id)
    );
  };

  const handleBulkComplete = () => {
    bulkUpdateTasks(selectedTasks, { status: 'done' });
    setSelectedTasks([]);
    toast({
      title: 'Tasks completed',
      description: `${selectedTasks.length} tasks marked as complete.`,
    });
  };

  const handleBulkDelete = () => {
    bulkDeleteTasks(selectedTasks);
    setSelectedTasks([]);
    toast({
      title: 'Tasks deleted',
      description: `${selectedTasks.length} tasks deleted.`,
    });
  };

  const handleBulkChangePriority = (priority: TaskPriority) => {
    bulkUpdateTasks(selectedTasks, { priority });
    setSelectedTasks([]);
    toast({
      title: 'Priority updated',
      description: `${selectedTasks.length} tasks updated to ${priority} priority.`,
    });
  };

  const handleBulkChangeStatus = (status: TaskStatus) => {
    bulkUpdateTasks(selectedTasks, { status });
    setSelectedTasks([]);
    toast({
      title: 'Status updated',
      description: `${selectedTasks.length} tasks moved to ${status}.`,
    });
  };

  const handleExport = () => {
    exportTasks();
    toast({
      title: 'Export complete',
      description: 'Your tasks have been exported to a JSON file.',
    });
  };

  const handleImport = (jsonString: string) => {
    const success = importTasks(jsonString);
    if (success) {
      toast({
        title: 'Import complete',
        description: 'Tasks have been imported successfully.',
      });
    } else {
      toast({
        title: 'Import failed',
        description: 'There was an error importing the file.',
        variant: 'destructive',
      });
    }
    return success;
  };

  const handleSearchChange = (search: string) => {
    setFilters({ ...filters, search });
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    setSettings({ ...settings, theme });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TodoHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        search={filters.search}
        onSearchChange={handleSearchChange}
        sort={sort}
        onSortChange={setSort}
        onNewTask={handleNewTask}
        onExport={handleExport}
        onImport={() => setImportDialogOpen(true)}
        theme={settings.theme}
        onThemeChange={handleThemeChange}
      />

      <div className="flex flex-1 overflow-hidden">
        <FilterSidebar
          filters={filters}
          labels={labels}
          onFiltersChange={setFilters}
          stats={stats}
        />

        <main className="flex-1 overflow-auto p-6">
          {viewMode === 'board' ? (
            <KanbanBoard
              tasksByStatus={tasksByStatus}
              labels={labels}
              onMoveTask={moveTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onCompleteTask={handleCompleteTask}
            />
          ) : (
            <TaskListView
              tasks={tasks}
              labels={labels}
              selectedTasks={selectedTasks}
              onSelectTask={handleSelectTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onCompleteTask={handleCompleteTask}
              onReorderTasks={reorderTasks}
            />
          )}
        </main>
      </div>

      <TaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        task={editingTask}
        labels={labels}
        onSave={handleSaveTask}
      />

      <ImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onImport={handleImport}
      />

      <BulkActionsBar
        selectedCount={selectedTasks.length}
        onClearSelection={() => setSelectedTasks([])}
        onBulkComplete={handleBulkComplete}
        onBulkDelete={handleBulkDelete}
        onBulkChangePriority={handleBulkChangePriority}
        onBulkChangeStatus={handleBulkChangeStatus}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this task? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function TodoApp() {
  return (
    <TasksProvider>
      <TodoAppContent />
    </TasksProvider>
  );
}

export default TodoApp;

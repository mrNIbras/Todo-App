import * as React from 'react';
import { useTasks } from '@/hooks/useTasks';
import { TodoHeader } from '@/components/todo/TodoHeader';
import { FilterSidebar } from '@/components/todo/FilterSidebar';
import { KanbanBoard } from '@/components/todo/KanbanBoard';
import { TaskListView } from '@/components/todo/TaskListView';
import { TaskModal } from '@/components/todo/TaskModal';
import { ImportDialog } from '@/components/todo/ImportDialog';
import { BulkActionsBar } from '@/components/todo/BulkActionsBar';

function TodoApp() {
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
  } = useTasks();

  const [isTaskModalOpen, setIsTaskModalOpen] = React.useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState(null);
  const [selectedTasks, setSelectedTasks] = React.useState([]);

  const handleNewTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (taskData) => {
    if (taskData.id) {
      updateTask(taskData.id, taskData);
    } else {
      createTask(taskData);
    }
  };

  const handleSelectTask = (taskId, isSelected) => {
    setSelectedTasks((prev) =>
      isSelected ? [...prev, taskId] : prev.filter((id) => id !== taskId)
    );
  };

  const handleClearSelection = () => setSelectedTasks([]);

  const handleBulkDelete = () => {
    bulkDeleteTasks(selectedTasks);
    handleClearSelection();
  };

  const handleBulkComplete = () => {
    bulkUpdateTasks(selectedTasks, { status: 'done' });
    handleClearSelection();
  };

  // Effect to apply the current theme (light/dark mode)
  React.useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (settings.theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(settings.theme);
  }, [settings.theme]);

  return (
    <div className="flex h-screen bg-background text-foreground">
      <FilterSidebar filters={filters} labels={labels} onFiltersChange={setFilters} stats={stats} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TodoHeader
          viewMode={settings.defaultView}
          onViewModeChange={(mode) => setSettings({ ...settings, defaultView: mode })}
          search={filters.search}
          onSearchChange={(search) => setFilters({ ...filters, search })}
          sort={sort}
          onSortChange={setSort}
          onNewTask={handleNewTask}
          onExport={exportTasks}
          onImport={() => setIsImportModalOpen(true)}
          theme={settings.theme}
          onThemeChange={(theme) => setSettings({ ...settings, theme })}
        />
        <main className="flex-1 overflow-y-auto p-6">
          {settings.defaultView === 'board' ? (
            <KanbanBoard
              tasksByStatus={tasksByStatus}
              labels={labels}
              onMoveTask={moveTask}
              onEditTask={handleEditTask}
              onDeleteTask={deleteTask}
              onCompleteTask={(id) => updateTask(id, { status: 'done' })}
            />
          ) : (
            <TaskListView
              tasks={tasks}
              labels={labels}
              selectedTasks={selectedTasks}
              onSelectTask={handleSelectTask}
              onEditTask={handleEditTask}
              onDeleteTask={deleteTask}
              onCompleteTask={(id) => updateTask(id, { status: 'done' })}
              onReorderTasks={reorderTasks}
            />
          )}
        </main>
      </div>

      <TaskModal
        open={isTaskModalOpen}
        onOpenChange={setIsTaskModalOpen}
        task={editingTask}
        labels={labels}
        onSave={handleSaveTask}
      />

      <ImportDialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen} onImport={importTasks} />

      <BulkActionsBar
        selectedCount={selectedTasks.length}
        onClearSelection={handleClearSelection}
        onBulkComplete={handleBulkComplete}
        onBulkDelete={handleBulkDelete}
        onBulkChangePriority={(priority) => bulkUpdateTasks(selectedTasks, { priority })}
        onBulkChangeStatus={(status) => bulkUpdateTasks(selectedTasks, { status })}
      />
    </div>
  );
}

export default TodoApp;
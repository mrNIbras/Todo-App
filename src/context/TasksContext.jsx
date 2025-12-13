import React, { createContext, useContext } from 'react';
import { useTasks } from '@/hooks/useTasks';

const TasksContext = createContext(undefined);

export function TasksProvider({ children }) {
  const tasksData = useTasks();

  return (
    <TasksContext.Provider value={tasksData}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasksContext() {
  const context = useContext(TasksContext);
  if (context === undefined) {
    throw new Error('useTasksContext must be used within a TasksProvider');
  }
  return context;
}
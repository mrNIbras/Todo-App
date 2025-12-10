import React, { createContext, useContext, ReactNode } from 'react';
import { useTasks } from '@/hooks/useTasks';

type TasksContextType = ReturnType<typeof useTasks>;

const TasksContext = createContext<TasksContextType | undefined>(undefined);

export function TasksProvider({ children }: { children: ReactNode }) {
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

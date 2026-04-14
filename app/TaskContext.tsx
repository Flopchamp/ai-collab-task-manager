import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Task type definition
export type Task = {
  id: string;
  title: string;
  completed: boolean;
  parentId: string | null;
  childIds: string[];
};

// State shape for time-travel
export type TaskState = {
  tasks: Record<string, Task>;
};

export type HistoryState = {
  history: TaskState[];
  currentIndex: number;
};

// Actions for reducer
export type TaskAction =
  | { type: 'ADD_TASK'; payload: { title: string; parentId?: string | null } }
  | { type: 'UPDATE_TASK'; payload: { id: string; title?: string; completed?: boolean } }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'TIME_TRAVEL'; payload: { index: number } };

// Initial state
const initialTaskState: TaskState = { tasks: {} };
const initialHistoryState: HistoryState = {
  history: [initialTaskState],
  currentIndex: 0,
};

// Context
const TaskContext = createContext<{
  state: HistoryState;
  dispatch: React.Dispatch<TaskAction>;
} | undefined>(undefined);

// Reducer
function taskReducer(state: HistoryState, action: TaskAction): HistoryState {
  const { history, currentIndex } = state;
  const current = history[currentIndex];
  let newTasks: Record<string, Task> = { ...current.tasks };
  let newHistory = history.slice(0, currentIndex + 1);
  let nextState: HistoryState = state;

  switch (action.type) {
    case 'ADD_TASK': {
      const id = Math.random().toString(36).slice(2, 10);
      const { title, parentId = null } = action.payload;
      const newTask: Task = {
        id,
        title,
        completed: false,
        parentId,
        childIds: [],
      };
      newTasks[id] = newTask;
      // Add to parent's childIds if parentId exists
      if (parentId && newTasks[parentId]) {
        newTasks[parentId] = {
          ...newTasks[parentId],
          childIds: [...newTasks[parentId].childIds, id],
        };
      }
      newHistory = [...newHistory, { tasks: newTasks }];
      nextState = { history: newHistory, currentIndex: newHistory.length - 1 };
      break;
    }
    case 'UPDATE_TASK': {
      const { id, title, completed } = action.payload;
      if (!newTasks[id]) return state;
      newTasks[id] = {
        ...newTasks[id],
        title: title !== undefined ? title : newTasks[id].title,
        completed: completed !== undefined ? completed : newTasks[id].completed,
      };
      newHistory = [...newHistory, { tasks: newTasks }];
      nextState = { history: newHistory, currentIndex: newHistory.length - 1 };
      break;
    }
    case 'DELETE_TASK': {
      const { id } = action.payload;
      if (!newTasks[id]) return state;
      // Remove from parent's childIds
      const parentId = newTasks[id].parentId;
      if (parentId && newTasks[parentId]) {
        newTasks[parentId] = {
          ...newTasks[parentId],
          childIds: newTasks[parentId].childIds.filter(cid => cid !== id),
        };
      }
      // Detach children (set their parentId to null)
      newTasks = { ...newTasks };
      newTasks[id].childIds.forEach(cid => {
        if (newTasks[cid]) {
          newTasks[cid] = { ...newTasks[cid], parentId: null };
        }
      });
      delete newTasks[id];
      newHistory = [...newHistory, { tasks: newTasks }];
      nextState = { history: newHistory, currentIndex: newHistory.length - 1 };
      break;
    }
    case 'UNDO': {
      if (currentIndex === 0) return state;
      // Move back in history
      const newIndex = currentIndex - 1;
      const reconciledTasks = { ...history[newIndex].tasks };
      // For each task, if its parentId is set but parent does not exist, detach it
      Object.values(reconciledTasks).forEach(task => {
        if (task.parentId && !reconciledTasks[task.parentId]) {
          reconciledTasks[task.id] = { ...task, parentId: null };
        }
      });
      // Also, update childIds for all tasks to remove ids that no longer exist
      Object.values(reconciledTasks).forEach(task => {
        task.childIds = task.childIds.filter(cid => reconciledTasks[cid]);
      });
      // Replace the tasks in the history snapshot
      const newHistory = history.slice();
      newHistory[newIndex] = { tasks: reconciledTasks };
      nextState = { ...state, currentIndex: newIndex, history: newHistory };
      break;
    }
    case 'REDO': {
      if (currentIndex >= history.length - 1) return state;
      nextState = { ...state, currentIndex: currentIndex + 1 };
      break;
    }
    case 'TIME_TRAVEL': {
      const { index } = action.payload;
      if (index < 0 || index >= history.length) return state;
      nextState = { ...state, currentIndex: index };
      break;
    }
    default:
      return state;
  }
  return nextState;
}

// Provider
export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialHistoryState);
  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}

// Helper to get child tasks
export function getChildTasks(tasks: Record<string, Task>, parentId: string): Task[] {
  return Object.values(tasks).filter(t => t.parentId === parentId);
}

// Hook
export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used within TaskProvider');
  return ctx;
}

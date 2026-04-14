import { Task, HistoryEntry, TaskStore } from './types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function createHistoryEntry(tasks: Task[], description: string): HistoryEntry {
  return {
    tasks: JSON.parse(JSON.stringify(tasks)),
    timestamp: Date.now(),
    description,
  };
}

export function createTaskStore(): TaskStore {
  return {
    tasks: [],
    history: [createHistoryEntry([], 'Initial state')],
    historyIndex: 0,
  };
}

export function addTask(store: TaskStore, title: string, parentId: string | null = null): TaskStore {
  const newTask: Task = {
    id: generateId(),
    title,
    completed: false,
    parentId,
    createdAt: Date.now(),
  };

  const newTasks = [...store.tasks, newTask];
  const newHistory = store.history.slice(0, store.historyIndex + 1);
  newHistory.push(createHistoryEntry(newTasks, `Add task: ${title}`));

  return {
    tasks: newTasks,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
}

export function updateTask(store: TaskStore, id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): TaskStore {
  const newTasks = store.tasks.map(task => 
    task.id === id ? { ...task, ...updates } : task
  );
  
  const task = store.tasks.find(t => t.id === id);
  const desc = task ? `Update task: ${task.title}` : 'Update task';
  
  const newHistory = store.history.slice(0, store.historyIndex + 1);
  newHistory.push(createHistoryEntry(newTasks, desc));

  return {
    tasks: newTasks,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
}

export function deleteTask(store: TaskStore, id: string): TaskStore {
  const task = store.tasks.find(t => t.id === id);
  const childTasks = store.tasks.filter(t => t.parentId === id);
  
  let newTasks = store.tasks.filter(t => t.id !== id);
  
  if (childTasks.length > 0) {
    newTasks = newTasks.map(t => {
      if (t.parentId === id) {
        return { ...t, parentId: null };
      }
      return t;
    });
  }

  const newHistory = store.history.slice(0, store.historyIndex + 1);
  const desc = task ? `Delete task: ${task.title}` : 'Delete task';
  newHistory.push(createHistoryEntry(newTasks, desc));

  return {
    tasks: newTasks,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
}

export function undo(store: TaskStore): TaskStore {
  if (store.historyIndex <= 0) {
    return store;
  }

  const newIndex = store.historyIndex - 1;
  return {
    tasks: JSON.parse(JSON.stringify(store.history[newIndex].tasks)),
    history: store.history,
    historyIndex: newIndex,
  };
}

export function redo(store: TaskStore): TaskStore {
  if (store.historyIndex >= store.history.length - 1) {
    return store;
  }

  const newIndex = store.historyIndex + 1;
  return {
    tasks: JSON.parse(JSON.stringify(store.history[newIndex].tasks)),
    history: store.history,
    historyIndex: newIndex,
  };
}

export function navigateToHistory(store: TaskStore, index: number): TaskStore {
  if (index < 0 || index >= store.history.length) {
    return store;
  }

  return {
    tasks: JSON.parse(JSON.stringify(store.history[index].tasks)),
    history: store.history,
    historyIndex: index,
  };
}

export function getTasksAtHistoryIndex(store: TaskStore, index: number): Task[] {
  if (index < 0 || index >= store.history.length) {
    return [];
  }
  return store.history[index].tasks;
}

export function getRootTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => t.parentId === null);
}

export function getChildTasks(tasks: Task[], parentId: string): Task[] {
  return tasks.filter(t => t.parentId === parentId);
}
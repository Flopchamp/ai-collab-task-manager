export interface Task {
  id: string;
  title: string;
  completed: boolean;
  parentId: string | null;
  createdAt: number;
}

export interface HistoryEntry {
  tasks: Task[];
  timestamp: number;
  description: string;
}

export interface TaskStore {
  tasks: Task[];
  history: HistoryEntry[];
  historyIndex: number;
}
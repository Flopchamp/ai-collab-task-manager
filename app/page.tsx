'use client';

import { useState, useCallback, useEffect } from 'react';
import { TaskProvider, useTaskContext, getChildTasks, Task } from './TaskContext';

function HomeContent() {
  const { state, dispatch } = useTaskContext();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);

  const tasksRecord = state.history[state.currentIndex].tasks;
  const rootTasks = Object.values(tasksRecord).filter(t => !t.parentId);
  const canUndo = state.currentIndex > 0;
  const canRedo = state.currentIndex < state.history.length - 1;
  // Removed unused currentTasks variable

  const handleAddTask = useCallback(() => {
    if (!newTaskTitle.trim()) return;
    dispatch({ type: 'ADD_TASK', payload: { title: newTaskTitle.trim(), parentId: selectedParentId } });
    setNewTaskTitle('');
  }, [newTaskTitle, selectedParentId, dispatch]);

  const handleToggleComplete = useCallback((id: string) => {
    const task = tasksRecord[id];
    if (!task) return;
    dispatch({ type: 'UPDATE_TASK', payload: { id, completed: !task.completed } });
  }, [tasksRecord, dispatch]);


  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const index = parseInt(e.target.value, 10);
    dispatch({ type: 'TIME_TRAVEL', payload: { index } });
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-zinc-50 p-8 font-sans dark:bg-zinc-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold text-zinc-800 dark:text-zinc-100">
          Task Manager with Time Travel
        </h1>

        <div className="mb-8 rounded-lg bg-white p-6 shadow-md dark:bg-zinc-800">
          <h2 className="mb-4 text-lg font-semibold text-zinc-700 dark:text-zinc-200">
            Add New Task
          </h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
              placeholder="Task title..."
              className="flex-1 min-w-[200px] rounded-md border border-zinc-300 px-4 py-2 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
            />
            <select
              value={selectedParentId || ''}
              onChange={(e) => setSelectedParentId(e.target.value || null)}
              className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
            >
              <option value="">No Parent</option>
              {Object.values(tasksRecord).map(task => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddTask}
              disabled={!newTaskTitle.trim()}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Add Task
            </button>
          </div>
        </div>

        <div className="mb-8 rounded-lg bg-white p-6 shadow-md dark:bg-zinc-800">
          <h2 className="mb-4 text-lg font-semibold text-zinc-700 dark:text-zinc-200">
            Time Travel
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => dispatch({ type: 'UNDO' })}
              disabled={!canUndo}
              className="rounded-md bg-zinc-200 px-4 py-2 text-zinc-800 hover:bg-zinc-300 disabled:opacity-50 dark:bg-zinc-700 dark:text-zinc-200"
            >
              Undo
            </button>
            <button
              onClick={() => dispatch({ type: 'REDO' })}
              disabled={!canRedo}
              className="rounded-md bg-zinc-200 px-4 py-2 text-zinc-800 hover:bg-zinc-300 disabled:opacity-50 dark:bg-zinc-700 dark:text-zinc-200"
            >
              Redo
            </button>
            <div className="flex-1">
              <input
                type="range"
                min={0}
                max={state.history.length - 1}
                value={state.currentIndex}
                onChange={handleSliderChange}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-zinc-500">
                <span>Start</span>
                <span>Current: {state.currentIndex} / {state.history.length - 1}</span>
                <span>End</span>
              </div>
              {state.currentIndex === 0 && (
                <div className="text-xs text-red-500 mt-1">At earliest state</div>
              )}
              {state.currentIndex === state.history.length - 1 && (
                <div className="text-xs text-green-600 mt-1">At latest state</div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md dark:bg-zinc-800">
          <h2 className="mb-4 text-lg font-semibold text-zinc-700 dark:text-zinc-200">
            Tasks ({Object.keys(tasksRecord).length})
          </h2>
          {rootTasks.length === 0 ? (
            <p className="text-zinc-500">No tasks yet. Create one above!</p>
          ) : (
            <div className="space-y-4">
              {rootTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  allTasks={tasksRecord}
                  onToggle={handleToggleComplete}
                  onDelete={(id) => dispatch({ type: 'DELETE_TASK', payload: { id } })}
                  onEdit={(id, title) => dispatch({ type: 'UPDATE_TASK', payload: { id, title } })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Default export for Next.js page
export default function Home() {
  return (
    <TaskProvider>
      <HomeContent />
    </TaskProvider>
  );
}

function TaskItem({
  task,
  allTasks,
  onToggle,
  onDelete,
  onEdit,
}: {
  task: Task;
  allTasks: Record<string, Task>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  // Only update editTitle if not editing
  useEffect(() => {
    if (!editing) setEditTitle(task.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task.title]);
  const children = getChildTasks(allTasks, task.id);

  return (
    <div className="border-l-4 border-blue-500 pl-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          className="h-5 w-5"
        />
        {editing ? (
          <input
            className="flex-1 rounded border px-2 py-1 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100"
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            onBlur={() => { setEditing(false); onEdit(task.id, editTitle.trim() || task.title); }}
            onKeyDown={e => {
              if (e.key === 'Enter') { setEditing(false); onEdit(task.id, editTitle.trim() || task.title); }
              if (e.key === 'Escape') { setEditing(false); setEditTitle(task.title); }
            }}
            autoFocus
          />
        ) : (
          <span
            className={`flex-1 cursor-pointer ${task.completed ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-100'}`}
            onDoubleClick={() => setEditing(true)}
            title="Double-click to edit"
          >
            {task.title}
          </span>
        )}
        <button
          onClick={() => onDelete(task.id)}
          className="rounded-md bg-red-100 px-3 py-1 text-sm text-red-600 hover:bg-red-200 dark:bg-red-900 dark:text-red-300"
        >
          Delete
        </button>
      </div>
      {children.length > 0 && (
        <div className="mt-3 ml-8 space-y-2">
          {children.map(child => (
            <TaskItem
              key={child.id}
              task={child}
              allTasks={allTasks}
              onToggle={onToggle}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
}
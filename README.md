
# Collaborative Task Manager (with Time-Travel)

A Next.js app for managing tasks with parent-child relationships, real-time undo/redo, and robust dependency handling. Built with AI-accelerated development.

## Features

- Create, edit, and delete tasks
- Support for parent-child task relationships
- Undo/redo and time-travel slider to navigate task history
- Safe dependency reconciliation: when undoing a parent, children are detached (not deleted)
- Modern, responsive UI

## Getting Started

1. Install dependencies:
	```bash
	npm install
	```
2. Start the development server:
	```bash
	npm run dev
	```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

- **Add Task:** Enter a title, optionally select a parent, and click "Add Task".
- **Edit Task:** Double-click a task title to edit.
- **Delete Task:** Click "Delete" next to a task.
- **Complete Task:** Check the box to mark as complete.
- **Time-Travel:** Use the slider or Undo/Redo buttons to navigate history.
- **Dependency Handling:** If you undo a parent task, its children are automatically detached.

## Development

- Main logic in `app/TaskContext.tsx` (state, reducer, context)
- UI in `app/page.tsx`
- Built with React, Next.js, and TypeScript

## AI-Accelerated Workflow

This project was built using AI tools for rapid prototyping and iteration. See comments in code for details.

## Contributing

Pull requests welcome! Please open issues for bugs or feature requests.

## License

MIT

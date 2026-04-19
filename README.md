# Workflow Canvas

A visual workflow canvas application where users can drag-and-drop nodes (start, process, condition, end), connect them with edges, save/load workflows to a backend, and preview execution order.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + React Flow
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite

## Project Structure

```
workflow-canvas/
├── frontend/           # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/      # Zustand store
│   │   ├── types/      # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── backend/            # Express backend
│   ├── src/
│   │   ├── index.ts    # Server entry
│   │   ├── routes/     # API routes
│   │   ├── db/         # SQLite setup
│   │   └── types/      # TypeScript types
│   └── package.json
├── specs/              # Tests
│   ├── frontend/
│   └── backend/
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install frontend dependencies:
```bash
cd frontend
npm install
```

2. Install backend dependencies:
```bash
cd ../backend
npm install
```

### Running the Application

1. Start the backend (from backend directory):
```bash
npm run dev
```
Backend runs on http://localhost:3001

2. Start the frontend (from frontend directory):
```bash
npm run dev
```
Frontend runs on http://localhost:5173

### Features

- **Canvas**: Infinite canvas with zoom and pan
- **Nodes**: Drag and drop start, process, condition, and end nodes
- **Connections**: Connect nodes by dragging between them
- **Save/Load**: Persist workflows to the backend database
- **Preview**: Click "Run Preview" to see the execution order of nodes

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/workflows` | List all workflows |
| GET | `/api/workflows/:id` | Get workflow by ID |
| POST | `/api/workflows` | Create new workflow |
| PUT | `/api/workflows/:id` | Update workflow |
| DELETE | `/api/workflows/:id` | Delete workflow |

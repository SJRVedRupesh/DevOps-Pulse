# Start Here
This folder contains the DevOps Pulse project skeleton and a Sprint 1 starter.

## Included
- `frontend/`: Next.js, React, TypeScript and Tailwind dashboard starter.
- `backend/`: Express + TypeScript API with `/api/health`.
- `infrastructure/`, `workers/`, `monitoring/`, `jenkins/`, `docker/`: reserved for later sprints.

## Run
Install dependencies in both `frontend` and `backend` using the package manifests.
Start the backend with its `dev` script, then start the frontend with its `dev` script.
Open `http://localhost:3000/dashboard`; it calls `http://localhost:5000/api/health`.

This is a starter foundation. Cloud integrations, authentication and persistent database storage are not yet implemented.

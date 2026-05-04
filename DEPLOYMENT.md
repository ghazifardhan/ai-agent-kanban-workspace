# Deployment Guide

This project is containerized using Docker, making it straightforward to deploy on any VPS with Docker and Docker Compose installed.

## Prerequisites
- VPS with Ubuntu/Debian or any Linux distro.
- Docker and Docker Compose installed.
- (Optional) A domain name pointing to your VPS IP.

## 1. Prepare Environment Variables

### Frontend
Update `frontend/src/store/kanban.js` to use an environment variable for the API base.

```javascript
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api';
```

Create a `.env.production` in the `frontend` directory:
```env
VITE_API_BASE=http://your-vps-ip:3000/api
```

### Backend
The backend already uses `DATABASE_URL` from the environment. In Docker Compose, this is set to `postgres://postgres:postgres@db:5432/kanban_db`.

## 2. MCP Server Configuration

The MCP server is now configured to connect through the **Backend API** instead of directly to the database. This means you only need to expose the backend port (3000) on your VPS.

### Environment Variable
Update the `API_BASE_URL` for the MCP server:
```env
API_BASE_URL=http://your-vps-ip:3000/api
```

### Usage from Local AI Agent
Since the MCP server connects via HTTP to your VPS, you can run the MCP server locally on your machine and simply point it to your VPS API:
1. Copy the `mcp-server` directory to your local machine.
2. Update the local `.env` with `API_BASE_URL=http://your-vps-ip:3000/api`.
3. Configure your IDE (Cursor/VS Code) to run the local MCP server.

## 3. Deploying with Docker Compose

On your VPS, run:
```bash
docker-compose up -d --build
```

## 4. Production Hardening (Optional but Recommended)

For a real production environment, you should:
- Use a reverse proxy (like Nginx or Traefik) to handle SSL (HTTPS).
- Change the default PostgreSQL password from `postgres` to something secure.
- Use Docker volumes for data persistence (already configured in `docker-compose.yml`).

## Summary of Configuration Changes
- **Frontend**: Change `API_BASE` to be dynamic (Vite env).
- **MCP Server**: Switched from direct DB access to Backend API access. Use `API_BASE_URL` to point to your VPS.
- **Backend**: Added `/api/workspaces/full/all` endpoint for efficient MCP orientation.

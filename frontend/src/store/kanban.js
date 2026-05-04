import { defineStore } from 'pinia';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api';

export const useKanbanStore = defineStore('kanban', {
  state: () => ({
    workspaces: [],
    currentWorkspace: null,
    boards: [],
    currentBoard: null,
    tasks: [],
    viewMode: 'kanban', // 'kanban' or 'list'
    loading: false,
    error: null,
  }),

  actions: {
    setViewMode(mode) {
      this.viewMode = mode;
    },
    async fetchWorkspaces() {
      this.loading = true;
      try {
        const res = await axios.get(`${API_BASE}/workspaces`);
        this.workspaces = res.data;
        if (this.workspaces.length > 0 && !this.currentWorkspace) {
          this.currentWorkspace = this.workspaces[0];
          await this.fetchBoards(this.currentWorkspace.id);
        }
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    async fetchBoards(workspaceId) {
      this.loading = true;
      this.currentWorkspace = this.workspaces.find(ws => ws.id === workspaceId) || null;
      try {
        const res = await axios.get(`${API_BASE}/boards?workspace_id=${workspaceId}`);
        this.boards = res.data;
        if (this.boards.length > 0) {
          this.currentBoard = this.boards[0];
          await this.fetchTasks(this.currentBoard.id);
        } else {
          this.currentBoard = null;
          this.tasks = [];
        }
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    async fetchTasks(boardId) {
      this.loading = true;
      this.currentBoard = this.boards.find(b => b.id === boardId) || null;
      try {
        const res = await axios.get(`${API_BASE}/tasks?board_id=${boardId}`);
        this.tasks = res.data;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },

    async updateTaskStatus(taskId, status) {
      try {
        const res = await axios.patch(`${API_BASE}/tasks/${taskId}`, { status });
        const index = this.tasks.findIndex(t => t.id === taskId);
        if (index !== -1) this.tasks[index] = res.data;
      } catch (err) {
        this.error = err.message;
      }
    },

    async addTask(boardId, title, description) {
      try {
        const res = await axios.post(`${API_BASE}/tasks`, { board_id: boardId, title, description });
        this.tasks.push(res.data);
      } catch (err) {
        this.error = err.message;
      }
    }
  }
});

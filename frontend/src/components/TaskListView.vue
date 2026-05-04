<script setup>
import { useKanbanStore } from '../store/kanban';
import { 
  Calendar, User, MessageSquare, Info, 
  Circle, CheckCircle2, Clock, AlertCircle, HelpCircle 
} from 'lucide-vue-next';

const store = useKanbanStore();
const emit = defineEmits(['task-click']);

const getStatusClass = (status) => {
  return `status-badge ${status.toLowerCase().replace('_', '-')}`;
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'BACKLOG': return HelpCircle;
    case 'TODO': return Circle;
    case 'IN_PROGRESS': return Clock;
    case 'BLOCKED': return AlertCircle;
    case 'DONE': return CheckCircle2;
    default: return Info;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'No date';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};
</script>

<template>
  <div class="list-view-container">
    <div class="list-card glass">
      <table class="task-table">
        <thead>
          <tr>
            <th class="col-title">Title</th>
            <th class="col-status">Status</th>
            <th class="col-description">Description</th>
            <th class="col-date">Created At</th>
            <th class="col-actions"></th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="task in store.tasks" 
            :key="task.id" 
            @click="emit('task-click', task)"
            class="task-row"
          >
            <td class="col-title">
              <div class="title-cell">
                <span class="task-title-text">{{ task.title }}</span>
                <div v-if="task.ai_logs?.length" class="ai-indicator" title="AI Logs available">
                  <MessageSquare :size="12" />
                </div>
              </div>
            </td>
            <td class="col-status">
              <span :class="getStatusClass(task.status)">
                <component :is="getStatusIcon(task.status)" :size="12" class="status-icon" />
                {{ task.status.replace('_', ' ') }}
              </span>
            </td>
            <td class="col-description">
              <p class="desc-text">{{ task.description || 'No description' }}</p>
            </td>
            <td class="col-date">
              <div class="date-cell">
                <Calendar :size="14" class="icon" />
                {{ formatDate(task.created_at) }}
              </div>
            </td>
            <td class="col-actions">
              <button class="action-btn" @click.stop="emit('task-click', task)">
                <Info :size="16" />
              </button>
            </td>
          </tr>
          <tr v-if="store.tasks.length === 0">
            <td colspan="5" class="empty-row">No tasks found in this board.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.list-view-container {
  height: 100%;
  padding-bottom: 24px;
}

.list-card {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--card-bg);
}

.task-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.task-table th {
  padding: 16px 24px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--border-color);
  background: rgba(255, 255, 255, 0.02);
}

.task-row {
  cursor: pointer;
  transition: all 0.2s ease;
}

.task-row:hover {
  background: var(--primary-light);
}

.task-table td {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-color);
  font-size: 14px;
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-title-text {
  font-weight: 600;
}

.ai-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background: var(--primary-light);
  color: var(--primary-color);
  border-radius: 6px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.status-icon {
  opacity: 0.8;
}

.status-badge.backlog { background: #e2e8f0; color: #475569; }
.status-badge.todo { background: #dcfce7; color: #166534; }
.status-badge.in-progress { background: #dbeafe; color: #1e40af; }
.status-badge.blocked { background: #fee2e2; color: #991b1b; }
.status-badge.done { background: #f3e8ff; color: #6b21a8; }

[data-theme='dark'] .status-badge.backlog { background: #334155; color: #cbd5e1; }
[data-theme='dark'] .status-badge.todo { background: #064e3b; color: #6ee7b7; }
[data-theme='dark'] .status-badge.in-progress { background: #1e3a8a; color: #93c5fd; }
[data-theme='dark'] .status-badge.blocked { background: #7f1d1d; color: #fca5a5; }
[data-theme='dark'] .status-badge.done { background: #4c1d95; color: #d8b4fe; }

.desc-text {
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
  margin: 0;
}

.date-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 13px;
}

.icon {
  opacity: 0.6;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--primary-color);
  background: var(--primary-light);
  transition: all 0.2s;
}

.action-btn:hover {
  background: var(--primary-color);
  color: white;
  transform: scale(1.05);
}

.empty-row {
  padding: 48px;
  text-align: center;
  color: var(--text-muted);
  font-style: italic;
}

.col-actions {
  width: 40px;
  text-align: right;
}
</style>

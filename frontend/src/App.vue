<script setup>
import { onMounted, ref, watch } from 'vue';
import { useKanbanStore } from './store/kanban';
import KanbanBoard from './components/KanbanBoard.vue';
import TaskListView from './components/TaskListView.vue';
import TaskDetailModal from './components/TaskDetailModal.vue';
import { Layout, Moon, Sun, Plus, Sidebar as SidebarIcon, Kanban, List, Download } from 'lucide-vue-next';
import * as XLSX from 'xlsx';

const store = useKanbanStore();
const isDarkMode = ref(false);
const selectedTask = ref(null);

const handleTaskClick = (task) => {
  selectedTask.value = task;
};

onMounted(() => {
  store.fetchWorkspaces();
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    toggleTheme(true);
  }
});

function toggleTheme(force) {
  isDarkMode.value = typeof force === 'boolean' ? force : !isDarkMode.value;
  document.documentElement.setAttribute('data-theme', isDarkMode.value ? 'dark' : 'light');
  localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light');
}

const exportToExcel = () => {
  if (!store.tasks.length) return;
  
  const data = store.tasks.map(task => ({
    Title: task.title,
    Status: task.status,
    Description: task.description,
    'Created At': task.created_at,
    'AI Logs': task.ai_logs?.map(log => `[${log.timestamp}] ${log.message}`).join('\n') || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tasks');
  
  const fileName = `${store.currentBoard?.name || 'tasks'}_export_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

const addTask = () => {
  const title = prompt('Enter task title:');
  if (title) {
    store.addTask(store.currentBoard.id, title, '');
  }
};
</script>

<template>
  <div class="app-container">
    <aside class="sidebar glass">
      <div class="logo">
        <div class="logo-icon">
          <Layout :size="20" class="primary-icon" />
        </div>
        <span>KanbanAI</span>
      </div>
      
      <nav class="nav-section">
        <h3>Workspaces</h3>
        <ul>
          <li 
            v-for="ws in store.workspaces" 
            :key="ws.id"
            :class="{ active: store.currentWorkspace?.id === ws.id }"
            @click="store.fetchBoards(ws.id)"
          >
            <span class="ws-indicator"></span>
            {{ ws.name }}
          </li>
        </ul>
      </nav>

      <div class="sidebar-footer">
        <div class="theme-switch" @click="toggleTheme" :class="{ 'is-dark': isDarkMode }">
          <div class="switch-track">
            <div class="switch-thumb">
              <Sun v-if="!isDarkMode" :size="14" class="theme-icon sun" />
              <Moon v-else :size="14" class="theme-icon moon" />
            </div>
          </div>
          <span class="theme-label">{{ isDarkMode ? 'Dark Mode' : 'Light Mode' }}</span>
        </div>
      </div>
    </aside>

    <main class="main-content">
      <header class="top-header glass-header">
        <div class="header-main">
          <div class="board-info">
            <h1>{{ store.currentBoard?.name || 'Select a Board' }}</h1>
          </div>
          
          <div class="header-actions" v-if="store.currentBoard">
            <div class="view-toggle glass">
              <button 
                class="toggle-btn" 
                :class="{ active: store.viewMode === 'kanban' }" 
                @click="store.setViewMode('kanban')"
                title="Kanban View"
              >
                <Kanban :size="16" />
                <span>Kanban</span>
              </button>
              <button 
                class="toggle-btn" 
                :class="{ active: store.viewMode === 'list' }" 
                @click="store.setViewMode('list')"
                title="List View"
              >
                <List :size="16" />
                <span>List</span>
              </button>
            </div>
            
            <button class="export-btn glass" @click="exportToExcel" title="Export to Excel">
              <Download :size="18" />
              <span>Export</span>
            </button>

            <button class="add-btn primary-btn glass" @click="addTask" title="Add New Task">
              <Plus :size="18" />
              <span>New Task</span>
            </button>
          </div>
        </div>

        <div class="board-tabs-container">
          <div class="board-tabs" v-if="store.currentWorkspace">
            <button 
              v-for="board in store.boards" 
              :key="board.id"
              class="tab-button"
              :class="{ active: store.currentBoard?.id === board.id }"
              @click="store.fetchTasks(board.id)"
            >
              {{ board.name }}
              <span v-if="store.currentBoard?.id === board.id" class="tab-indicator"></span>
            </button>
          </div>
        </div>
      </header>

      <div class="board-wrapper" :class="{ 'is-list': store.viewMode === 'list' }">
        <template v-if="store.currentBoard">
          <KanbanBoard v-if="store.viewMode === 'kanban'" @task-click="handleTaskClick" />
          <TaskListView v-else @task-click="handleTaskClick" />
        </template>
        <div v-else class="empty-state">
          <div class="empty-icon-wrapper">
            <Layout :size="48" class="empty-icon" />
          </div>
          <h2>No Board Selected</h2>
          <p>Select a workspace and board from the sidebar to get started.</p>
        </div>
      </div>
    </main>

    <TaskDetailModal 
      v-if="selectedTask" 
      :task="selectedTask" 
      @close="selectedTask = null" 
    />
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: var(--bg-color);
}

.sidebar {
  width: 280px;
  display: flex;
  flex-direction: column;
  padding: 28px 24px;
  z-index: 10;
  border-right: 1px solid var(--border-color);
  background: var(--sidebar-bg);
}

.logo {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 48px;
  letter-spacing: -0.02em;
  color: var(--text-color);
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--primary-light);
  border-radius: 10px;
  color: var(--primary-color);
}

.nav-section h3 {
  font-size: 12px;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 16px;
  letter-spacing: 0.08em;
  font-weight: 600;
  padding-left: 12px;
}

.nav-section ul {
  list-style: none;
}

.nav-section li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 6px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--text-muted);
  font-weight: 500;
}

.ws-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: transparent;
  transition: background 0.2s;
}

.nav-section li:hover {
  background: var(--primary-light);
  color: var(--primary-color);
}

.nav-section li:hover .ws-indicator {
  background: var(--primary-color);
  opacity: 0.5;
}

.nav-section li.active {
  background: var(--primary-color);
  color: white;
  box-shadow: var(--shadow-sm);
}

.nav-section li.active .ws-indicator {
  background: white;
  opacity: 1;
}

.sidebar-footer {
  margin-top: auto;
}

/* Theme Switch */
.theme-switch {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border-radius: 12px;
  cursor: pointer;
  background: transparent;
  transition: background 0.2s;
}

.theme-switch:hover {
  background: var(--primary-light);
}

.switch-track {
  position: relative;
  width: 44px;
  height: 24px;
  background: var(--border-color);
  border-radius: 20px;
  transition: background 0.3s;
}

.theme-switch.is-dark .switch-track {
  background: var(--primary-color);
}

.switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.theme-switch.is-dark .switch-thumb {
  transform: translateX(20px);
}

.theme-icon {
  color: var(--text-color);
}
.theme-switch.is-dark .theme-icon {
  color: var(--primary-color);
}

.theme-label {
  font-weight: 500;
  font-size: 14px;
  color: var(--text-muted);
  transition: color 0.2s;
}

.theme-switch:hover .theme-label {
  color: var(--text-color);
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-color);
}

.top-header {
  padding: 32px 48px 0;
  background: transparent;
}

.board-info h1 {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-color);
  margin: 0;
}

.header-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

.view-toggle {
  display: flex;
  background: var(--card-bg);
  padding: 4px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  color: var(--text-muted);
  transition: all 0.2s;
  font-size: 13px;
  font-weight: 500;
}

.toggle-btn:hover {
  color: var(--text-color);
}

.toggle-btn.active {
  background: var(--primary-color);
  color: white;
  box-shadow: var(--shadow-sm);
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-color);
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s;
}

.export-btn:hover {
  background: var(--primary-light);
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--primary-color);
  border: 1px solid var(--primary-color);
  border-radius: 10px;
  color: white;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s;
  box-shadow: var(--shadow-sm);
}

.add-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.board-tabs-container {
  overflow: hidden;
}

.board-tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--border-color);
}

.tab-button {
  position: relative;
  background: transparent;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 500;
  padding: 12px 16px;
  border-radius: 8px 8px 0 0;
  margin-bottom: -1px;
}

.tab-button:hover {
  color: var(--text-color);
  background: var(--primary-light);
}

.tab-button.active {
  color: var(--primary-color);
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--primary-color);
  border-radius: 2px 2px 0 0;
}

.board-wrapper {
  flex: 1;
  padding: 32px 48px;
  overflow-x: auto;
  overflow-y: hidden;
}

.board-wrapper.is-list {
  overflow-y: auto;
}

.empty-state {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: var(--text-muted);
  text-align: center;
}

.empty-icon-wrapper {
  width: 96px;
  height: 96px;
  background: var(--primary-light);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  color: var(--primary-color);
}

.empty-state h2 {
  font-size: 24px;
  color: var(--text-color);
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 15px;
  max-width: 300px;
  line-height: 1.5;
}
</style>

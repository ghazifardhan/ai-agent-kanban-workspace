<script setup>
import { X, MessageSquare, Clock } from 'lucide-vue-next';

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['close']);
</script>

<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal-content glass">
      <header class="modal-header">
        <div class="header-main">
          <div class="status-badge">{{ task.status.replace('_', ' ') }}</div>
          <h2>{{ task.title }}</h2>
        </div>
        <button class="close-button" @click="emit('close')">
          <X :size="20" />
        </button>
      </header>

      <div class="modal-body scrollbar-hide">
        <section class="detail-section">
          <div class="section-label">
            <MessageSquare :size="16" />
            <span>Description</span>
          </div>
          <p class="description-text">
            {{ task.description || 'No description provided.' }}
          </p>
        </section>

        <section class="detail-section ai-logs" v-if="task.ai_logs?.length">
          <div class="section-label">
            <Clock :size="16" />
            <span>AI Activity Logs</span>
          </div>
          <div class="logs-list">
            <div v-for="(log, index) in task.ai_logs" :key="index" class="log-item">
              <div class="log-indicator"></div>
              <div class="log-content">
                <span class="log-message">{{ log }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer class="modal-footer">
        <button class="primary" @click="emit('close')">Done</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease-out;
}

.modal-content {
  width: 100%;
  max-width: 600px;
  max-height: 85vh;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: var(--sidebar-bg);
}

.modal-header {
  padding: 32px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid var(--border-color);
}

.header-main {
  flex: 1;
}

.status-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--primary-color);
  background: var(--primary-light);
  padding: 4px 10px;
  border-radius: 6px;
  margin-bottom: 12px;
}

.modal-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.close-button {
  background: transparent;
  color: var(--text-muted);
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  margin-top: -8px;
  margin-right: -8px;
}

.close-button:hover {
  background: var(--border-color);
  color: var(--text-color);
}

.modal-body {
  padding: 32px;
  overflow-y: auto;
  flex: 1;
}

.detail-section {
  margin-bottom: 32px;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.description-text {
  font-size: 16px;
  color: var(--text-color);
  line-height: 1.6;
  white-space: pre-wrap;
}

.logs-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.log-item {
  display: flex;
  gap: 16px;
  padding: 12px;
  background: var(--primary-light);
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

.log-indicator {
  width: 4px;
  height: auto;
  min-height: 16px;
  background: var(--primary-color);
  border-radius: 2px;
  flex-shrink: 0;
}

.log-message {
  font-size: 14px;
  color: var(--text-color);
  line-height: 1.5;
}

.modal-footer {
  padding: 24px 32px;
  background: var(--bg-color);
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>

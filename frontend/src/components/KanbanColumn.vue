<script setup>
import { useKanbanStore } from '../store/kanban';
import draggable from 'vuedraggable';

const props = defineProps({
  status: {
    type: String,
    required: true
  },
  tasks: {
    type: Array,
    required: true
  }
});

const store = useKanbanStore();
const emit = defineEmits(['task-click']);

const handleTaskClick = (task) => {
  emit('task-click', task);
};

const onDragEnd = async (evt) => {
  if (evt.added) {
    const task = evt.added.element;
    await store.updateTaskStatus(task.id, props.status);
  }
};
</script>

<template>
  <div class="column-container">
    <div class="column-header">
      <h2>{{ status.replace('_', ' ') }}</h2>
      <span class="count">{{ tasks.length }}</span>
    </div>
    
    <draggable
      :list="tasks"
      group="tasks"
      item-key="id"
      class="drag-area scrollbar-hide"
      @change="onDragEnd"
    >
      <template #item="{ element }">
        <div class="task-card-wrapper">
          <div class="task-card glass" @click="handleTaskClick(element)">
            <h3>{{ element.title }}</h3>
            <p v-if="element.description">{{ element.description }}</p>
            <div class="task-footer">
              <span v-if="element.ai_logs?.length > 0" class="ai-badge">
                AI Logged
              </span>
            </div>
          </div>
        </div>
      </template>
    </draggable>
  </div>
</template>

<style scoped>
.column-container {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: transparent;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 4px;
}

.column-header h2 {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.count {
  background: var(--border-color);
  color: var(--text-color);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.drag-area {
  flex: 1;
  overflow-y: auto;
  min-height: 150px;
  padding-bottom: 24px;
  padding-right: 8px; /* Room for shadow */
  padding-left: 4px;
  margin-left: -4px;
}

.task-card-wrapper {
  margin-bottom: 16px;
}

.task-card {
  padding: 20px;
  border-radius: 16px;
  cursor: grab;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid var(--border-color);
}

.task-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
  border-color: var(--primary-light);
}

.task-card:active {
  cursor: grabbing;
  transform: scale(0.98);
  box-shadow: var(--shadow-sm);
}

.task-card h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 8px;
  line-height: 1.4;
}

.task-card p {
  font-size: 13px;
  color: var(--text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.task-footer {
  margin-top: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ai-badge {
  font-size: 11px;
  font-weight: 600;
  background: var(--primary-light);
  color: var(--primary-color);
  padding: 4px 8px;
  border-radius: 6px;
  letter-spacing: 0.02em;
}
</style>

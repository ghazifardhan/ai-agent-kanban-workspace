<script setup>
import { computed } from 'vue';
import { useKanbanStore } from '../store/kanban';
import KanbanColumn from './KanbanColumn.vue';

const store = useKanbanStore();
const emit = defineEmits(['task-click']);

const handleTaskClick = (task) => {
  emit('task-click', task);
};

const statuses = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'];

const tasksByStatus = computed(() => {
  const map = {};
  statuses.forEach(s => map[s] = store.tasks.filter(t => t.status === s));
  return map;
});
</script>

<template>
  <div class="kanban-grid">
    <KanbanColumn 
      v-for="status in statuses" 
      :key="status" 
      :status="status" 
      :tasks="tasksByStatus[status]"
      @task-click="handleTaskClick"
    />
  </div>
</template>

<style scoped>
.kanban-grid {
  display: flex;
  gap: 24px;
  height: 100%;
}
</style>

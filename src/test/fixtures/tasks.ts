import { Task, TaskStatus } from '../../types';

/**
 * Mock task for inbox view
 */
export const mockInboxTask: Task = {
  id: 'task-inbox-1',
  title: 'Buy groceries',
  notes: 'Milk, eggs, bread',
  completed: false,
  status: 'inbox',
  position: 0,
  createdAt: new Date('2025-01-01T10:00:00Z').toISOString(),
};

/**
 * Mock task for today view
 */
export const mockTodayTask: Task = {
  id: 'task-today-1',
  title: 'Team meeting',
  notes: 'Discuss Q1 roadmap',
  completed: false,
  status: 'today',
  dueDate: new Date().toISOString(),
  position: 0,
  createdAt: new Date('2025-01-01T08:00:00Z').toISOString(),
};

/**
 * Mock completed task
 */
export const mockCompletedTask: Task = {
  id: 'task-completed-1',
  title: 'Completed task',
  notes: '',
  completed: true,
  status: 'inbox',
  position: 0,
  createdAt: new Date('2025-01-01T09:00:00Z').toISOString(),
  completedAt: new Date('2025-01-02T15:30:00Z').toISOString(),
};

/**
 * Mock task with tags
 */
export const mockTaskWithTags: Task = {
  id: 'task-tags-1',
  title: 'Review PR #123',
  completed: false,
  status: 'today',
  position: 0,
  createdAt: new Date('2025-01-02T10:00:00Z').toISOString(),
  tags: [
    { id: 'tag-1', name: 'urgent', color: '#ef4444' },
    { id: 'tag-2', name: 'work', color: '#3b82f6' },
  ],
};

/**
 * Mock task with project and area
 */
export const mockTaskWithProject: Task = {
  id: 'task-project-1',
  title: 'Design homepage mockup',
  completed: false,
  status: 'upcoming',
  projectId: 'project-1',
  areaId: 'area-1',
  dueDate: new Date('2025-01-15T00:00:00Z').toISOString(),
  position: 0,
  createdAt: new Date('2025-01-03T11:00:00Z').toISOString(),
};

/**
 * Mock task with checklist items
 */
export const mockTaskWithChecklist: Task = {
  id: 'task-checklist-1',
  title: 'Launch website',
  completed: false,
  status: 'upcoming',
  position: 0,
  createdAt: new Date('2025-01-04T12:00:00Z').toISOString(),
  checklistItems: [
    { id: 'check-1', taskId: 'task-checklist-1', title: 'Test on mobile', completed: true, position: 0 },
    { id: 'check-2', taskId: 'task-checklist-1', title: 'Check SEO', completed: false, position: 1 },
    { id: 'check-3', taskId: 'task-checklist-1', title: 'Deploy to production', completed: false, position: 2 },
  ],
};

/**
 * Create multiple mock tasks
 */
export function createMockTasks(count: number, status: TaskStatus = 'inbox'): Task[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `task-${status}-${i}`,
    title: `Task ${i + 1}`,
    notes: `Notes for task ${i + 1}`,
    completed: false,
    status,
    position: i,
    createdAt: new Date(Date.now() - (count - i) * 60000).toISOString(),
  }));
}

/**
 * Create overdue task (due date in the past)
 */
export const mockOverdueTask: Task = {
  id: 'task-overdue-1',
  title: 'Overdue task',
  completed: false,
  status: 'today',
  dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
  position: 0,
  createdAt: new Date('2025-01-01T10:00:00Z').toISOString(),
};

/**
 * Create upcoming task (due in the future)
 */
export const mockUpcomingTask: Task = {
  id: 'task-upcoming-1',
  title: 'Upcoming task',
  completed: false,
  status: 'upcoming',
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Next week
  position: 0,
  createdAt: new Date('2025-01-05T10:00:00Z').toISOString(),
};

/**
 * Create task with reminder
 */
export const mockTaskWithReminder: Task = {
  id: 'task-reminder-1',
  title: 'Task with reminder',
  completed: false,
  status: 'today',
  dueDate: new Date().toISOString(),
  reminderTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
  position: 0,
  createdAt: new Date('2025-01-06T10:00:00Z').toISOString(),
};

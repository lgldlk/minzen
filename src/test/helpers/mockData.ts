import { Task, Project, Area, Tag, TaskStatus, ChecklistItem } from '../../types';

/**
 * Generate a random ID for testing
 */
export function generateTestId(prefix = 'test'): string {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Create a batch of mock tasks with sequential IDs and positions
 */
export function createBatchTasks(count: number, baseOptions?: Partial<Task>): Task[] {
  return Array.from({ length: count }, (_, index) => ({
    id: generateTestId('task'),
    title: `Task ${index + 1}`,
    notes: '',
    completed: false,
    status: 'inbox' as TaskStatus,
    position: index,
    createdAt: new Date(Date.now() - (count - index) * 1000).toISOString(),
    ...baseOptions,
  }));
}

/**
 * Create a batch of mock projects
 */
export function createBatchProjects(count: number, baseOptions?: Partial<Project>): Project[] {
  return Array.from({ length: count }, (_, index) => ({
    id: generateTestId('project'),
    title: `Project ${index + 1}`,
    notes: '',
    completed: false,
    position: index,
    createdAt: new Date(Date.now() - (count - index) * 1000).toISOString(),
    ...baseOptions,
  }));
}

/**
 * Create a batch of mock areas
 */
export function createBatchAreas(count: number, baseOptions?: Partial<Area>): Area[] {
  return Array.from({ length: count }, (_, index) => ({
    id: generateTestId('area'),
    title: `Area ${index + 1}`,
    position: index,
    createdAt: new Date(Date.now() - (count - index) * 1000).toISOString(),
    ...baseOptions,
  }));
}

/**
 * Create a batch of mock tags
 */
export function createBatchTags(count: number, baseOptions?: Partial<Tag>): Tag[] {
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  return Array.from({ length: count }, (_, index) => ({
    id: generateTestId('tag'),
    name: `tag-${index + 1}`,
    color: colors[index % colors.length],
    ...baseOptions,
  }));
}

/**
 * Create a task with checklist items
 */
export function createTaskWithChecklist(checklistCount: number, taskOptions?: Partial<Task>): Task {
  const taskId = generateTestId('task');

  const checklistItems: ChecklistItem[] = Array.from({ length: checklistCount }, (_, index) => ({
    id: generateTestId('checklist'),
    taskId,
    title: `Checklist item ${index + 1}`,
    completed: false,
    position: index,
  }));

  return {
    id: taskId,
    title: 'Task with checklist',
    notes: '',
    completed: false,
    status: 'inbox',
    position: 0,
    createdAt: new Date().toISOString(),
    checklistItems,
    ...taskOptions,
  };
}

/**
 * Create a task with random due date within range
 */
export function createTaskWithDueDate(daysFromNow: number, taskOptions?: Partial<Task>): Task {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + daysFromNow);

  return {
    id: generateTestId('task'),
    title: `Task due in ${daysFromNow} days`,
    notes: '',
    completed: false,
    status: daysFromNow === 0 ? 'today' : daysFromNow > 0 ? 'upcoming' : 'today',
    dueDate: dueDate.toISOString(),
    position: 0,
    createdAt: new Date().toISOString(),
    ...taskOptions,
  };
}

/**
 * Create realistic test data for a full store
 */
export function createFullMockStore() {
  const areas = createBatchAreas(3, {});
  const projects = createBatchProjects(5, { areaId: areas[0].id });
  const tags = createBatchTags(4);

  const tasks = [
    ...createBatchTasks(5, { status: 'inbox' }),
    ...createBatchTasks(3, { status: 'today', dueDate: new Date().toISOString() }),
    ...createBatchTasks(4, {
      status: 'upcoming',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }),
    createTaskWithChecklist(3, { projectId: projects[0].id }),
  ];

  // Add tags to some tasks
  tasks[0].tags = [tags[0], tags[1]];
  tasks[2].tags = [tags[2]];

  // Add project/area to some tasks
  tasks[1].projectId = projects[1].id;
  tasks[1].areaId = areas[1].id;

  return {
    tasks,
    projects,
    areas,
    tags,
  };
}

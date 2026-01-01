import { Project } from '../../types';
import { mockInboxTask, mockTodayTask } from './tasks';

/**
 * Mock project without area
 */
export const mockProject: Project = {
  id: 'project-1',
  title: 'Website Redesign',
  notes: 'Redesign company website with modern UI',
  completed: false,
  position: 0,
  createdAt: new Date('2025-01-01T10:00:00Z').toISOString(),
};

/**
 * Mock project with area
 */
export const mockProjectWithArea: Project = {
  id: 'project-2',
  title: 'Marketing Campaign',
  areaId: 'area-1',
  notes: 'Q1 marketing campaign',
  completed: false,
  position: 1,
  createdAt: new Date('2025-01-02T10:00:00Z').toISOString(),
};

/**
 * Mock completed project
 */
export const mockCompletedProject: Project = {
  id: 'project-3',
  title: 'Completed Project',
  completed: true,
  position: 2,
  createdAt: new Date('2024-12-01T10:00:00Z').toISOString(),
};

/**
 * Mock project with tasks
 */
export const mockProjectWithTasks: Project = {
  id: 'project-4',
  title: 'Mobile App Development',
  completed: false,
  position: 3,
  createdAt: new Date('2025-01-03T10:00:00Z').toISOString(),
  tasks: [
    { ...mockInboxTask, id: 'task-1', projectId: 'project-4' },
    { ...mockTodayTask, id: 'task-2', projectId: 'project-4' },
  ],
};

/**
 * Create multiple mock projects
 */
export function createMockProjects(count: number): Project[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `project-${i}`,
    title: `Project ${i + 1}`,
    notes: `Notes for project ${i + 1}`,
    completed: false,
    position: i,
    createdAt: new Date(Date.now() - (count - i) * 86400000).toISOString(),
  }));
}

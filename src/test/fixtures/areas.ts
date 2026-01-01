import { Area } from '../../types';
import { mockProject, mockProjectWithArea } from './projects';

/**
 * Mock area
 */
export const mockArea: Area = {
  id: 'area-1',
  title: 'Work',
  position: 0,
  createdAt: new Date('2025-01-01T10:00:00Z').toISOString(),
};

/**
 * Mock personal area
 */
export const mockPersonalArea: Area = {
  id: 'area-2',
  title: 'Personal',
  position: 1,
  createdAt: new Date('2025-01-02T10:00:00Z').toISOString(),
};

/**
 * Mock area with projects
 */
export const mockAreaWithProjects: Area = {
  id: 'area-3',
  title: 'Hobbies',
  position: 2,
  createdAt: new Date('2025-01-03T10:00:00Z').toISOString(),
  projects: [
    { ...mockProject, id: 'project-hobby-1', areaId: 'area-3' },
    { ...mockProjectWithArea, id: 'project-hobby-2', areaId: 'area-3' },
  ],
};

/**
 * Create multiple mock areas
 */
export function createMockAreas(count: number): Area[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `area-${i}`,
    title: `Area ${i + 1}`,
    position: i,
    createdAt: new Date(Date.now() - (count - i) * 86400000).toISOString(),
  }));
}

import { describe, it, expect } from 'vitest';
import { exportToJSON, exportToCSV } from '../exportData';
import { createMockTask, createMockProject, createMockArea, createMockTag } from '../../test/utils';

describe('Export Data', () => {
  describe('exportToJSON', () => {
    it('should export data to JSON format', () => {
      const tasks = [createMockTask()];
      const projects = [createMockProject()];
      const areas = [createMockArea()];
      const tags = [createMockTag()];

      const result = exportToJSON(tasks, projects, areas, tags);
      const parsed = JSON.parse(result);

      expect(parsed.version).toBe('1.0');
      expect(parsed.tasks).toHaveLength(1);
      expect(parsed.projects).toHaveLength(1);
      expect(parsed.areas).toHaveLength(1);
      expect(parsed.tags).toHaveLength(1);
      expect(parsed.exportDate).toBeDefined();
    });

    it('should handle empty data', () => {
      const result = exportToJSON([], [], [], []);
      const parsed = JSON.parse(result);

      expect(parsed.tasks).toHaveLength(0);
      expect(parsed.projects).toHaveLength(0);
      expect(parsed.areas).toHaveLength(0);
      expect(parsed.tags).toHaveLength(0);
    });
  });

  describe('exportToCSV', () => {
    it('should export tasks to CSV format', () => {
      const tasks = [
        createMockTask({ id: '1', title: 'Task 1', status: 'inbox' }),
        createMockTask({ id: '2', title: 'Task 2', status: 'today', completed: true }),
      ];

      const result = exportToCSV(tasks);
      const lines = result.split('\n');

      expect(lines[0]).toContain('ID');
      expect(lines[0]).toContain('Title');
      expect(lines[0]).toContain('Status');
      expect(lines.length).toBe(3); // header + 2 tasks
    });

    it('should escape quotes in titles', () => {
      const tasks = [createMockTask({ title: 'Task with "quotes"' })];
      const result = exportToCSV(tasks);

      expect(result).toContain('""quotes""');
    });

    it('should handle empty notes', () => {
      const tasks = [createMockTask({ notes: undefined })];
      const result = exportToCSV(tasks);
      const lines = result.split('\n');

      expect(lines[1]).toContain(',,'); // Empty notes field
    });
  });
});

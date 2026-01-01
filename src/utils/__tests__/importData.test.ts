import { describe, it, expect } from 'vitest';
import { importFromJSON } from '../importData';
import { exportToJSON } from '../exportData';
import { createMockTask, createMockProject, createMockArea, createMockTag } from '../../test/utils';

describe('Import Data', () => {
  describe('importFromJSON', () => {
    it('should import valid JSON data', () => {
      const tasks = [createMockTask()];
      const projects = [createMockProject()];
      const areas = [createMockArea()];
      const tags = [createMockTag()];

      const jsonString = exportToJSON(tasks, projects, areas, tags);
      const result = importFromJSON(jsonString);

      expect(result.success).toBe(true);
      expect(result.data?.tasks).toHaveLength(1);
      expect(result.data?.projects).toHaveLength(1);
      expect(result.data?.areas).toHaveLength(1);
      expect(result.data?.tags).toHaveLength(1);
    });

    it('should reject invalid JSON', () => {
      const result = importFromJSON('invalid json');
      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to parse JSON');
    });

    it('should reject data without version', () => {
      const invalidData = JSON.stringify({
        tasks: [],
        projects: [],
        areas: [],
        tags: [],
      });
      const result = importFromJSON(invalidData);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Missing version field');
    });

    it('should skip invalid tasks with warnings', () => {
      const data = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        tasks: [
          createMockTask(),
          { invalid: 'task' }, // Invalid task
        ],
        projects: [],
        areas: [],
        tags: [],
      };

      const result = importFromJSON(JSON.stringify(data));

      expect(result.success).toBe(true);
      expect(result.data?.tasks).toHaveLength(1);
      expect(result.warnings).toBeDefined();
      expect(result.warnings?.length).toBeGreaterThan(0);
    });

    it('should reject data with no valid items', () => {
      const data = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        tasks: [{ invalid: 'task' }],
        projects: [],
        areas: [],
        tags: [],
      };

      const result = importFromJSON(JSON.stringify(data));
      expect(result.success).toBe(false);
      expect(result.error).toContain('No valid data found');
    });
  });
});

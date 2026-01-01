import { Task, Project, Area, Tag, PartialValidationResult } from '../types';
import { ExportData } from './exportData';

export interface ImportResult {
  success: boolean;
  data?: {
    tasks: Task[];
    projects: Project[];
    areas: Area[];
    tags: Tag[];
  };
  error?: string;
  warnings?: string[];
}

/**
 * Validate imported data structure
 */
function validateExportData(data: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Type guard: check if data is an object
  if (typeof data !== 'object' || data === null) {
    errors.push('Data must be an object');
    return { valid: false, errors };
  }

  const obj = data as Record<string, unknown>;

  // Check version
  if (!obj.version) {
    errors.push('Missing version field');
  }

  // Check required arrays
  if (!Array.isArray(obj.tasks)) {
    errors.push('Invalid or missing tasks array');
  }
  if (!Array.isArray(obj.projects)) {
    errors.push('Invalid or missing projects array');
  }
  if (!Array.isArray(obj.areas)) {
    errors.push('Invalid or missing areas array');
  }
  if (!Array.isArray(obj.tags)) {
    errors.push('Invalid or missing tags array');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate task object (type guard)
 */
function validateTask(task: unknown): task is Task {
  if (typeof task !== 'object' || task === null) {
    return false;
  }
  const obj = task as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.completed === 'boolean' &&
    typeof obj.status === 'string' &&
    typeof obj.position === 'number' &&
    typeof obj.createdAt === 'string'
  );
}

/**
 * Validate project object (type guard)
 */
function validateProject(project: unknown): project is Project {
  if (typeof project !== 'object' || project === null) {
    return false;
  }
  const obj = project as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.completed === 'boolean' &&
    typeof obj.position === 'number' &&
    typeof obj.createdAt === 'string'
  );
}

/**
 * Validate area object (type guard)
 */
function validateArea(area: unknown): area is Area {
  if (typeof area !== 'object' || area === null) {
    return false;
  }
  const obj = area as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.position === 'number' &&
    typeof obj.createdAt === 'string'
  );
}

/**
 * Validate tag object (type guard)
 */
function validateTag(tag: unknown): tag is Tag {
  if (typeof tag !== 'object' || tag === null) {
    return false;
  }
  const obj = tag as Record<string, unknown>;
  return typeof obj.id === 'string' && typeof obj.name === 'string';
}

/**
 * Import data from JSON string
 */
export function importFromJSON(jsonString: string): ImportResult {
  try {
    const data = JSON.parse(jsonString) as ExportData;
    const warnings: string[] = [];

    // Validate structure
    const validation = validateExportData(data);
    if (!validation.valid) {
      return {
        success: false,
        error: `Invalid data structure: ${validation.errors.join(', ')}`,
      };
    }

    // Validate individual items
    const validTasks = data.tasks.filter((task): task is Task => {
      const isValid = validateTask(task);
      if (!isValid) {
        warnings.push(`Invalid task skipped: ${(task as PartialValidationResult)?.id || 'unknown'}`);
      }
      return isValid;
    });

    const validProjects = data.projects.filter((project): project is Project => {
      const isValid = validateProject(project);
      if (!isValid) {
        warnings.push(`Invalid project skipped: ${(project as PartialValidationResult)?.id || 'unknown'}`);
      }
      return isValid;
    });

    const validAreas = data.areas.filter((area): area is Area => {
      const isValid = validateArea(area);
      if (!isValid) {
        warnings.push(`Invalid area skipped: ${(area as PartialValidationResult)?.id || 'unknown'}`);
      }
      return isValid;
    });

    const validTags = data.tags.filter((tag): tag is Tag => {
      const isValid = validateTag(tag);
      if (!isValid) {
        warnings.push(`Invalid tag skipped: ${(tag as PartialValidationResult)?.id || 'unknown'}`);
      }
      return isValid;
    });

    // Check if we have any valid data
    if (validTasks.length === 0 && validProjects.length === 0 && validAreas.length === 0 && validTags.length === 0) {
      return {
        success: false,
        error: 'No valid data found in import file',
      };
    }

    return {
      success: true,
      data: {
        tasks: validTasks,
        projects: validProjects,
        areas: validAreas,
        tags: validTags,
      },
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to parse JSON: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Read file as text
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsText(file);
  });
}

/**
 * Import data from file
 */
export async function importDataFromFile(file: File): Promise<ImportResult> {
  try {
    // Check file type
    if (!file.name.endsWith('.json')) {
      return {
        success: false,
        error: 'Only JSON files are supported for import',
      };
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return {
        success: false,
        error: 'File size exceeds 10MB limit',
      };
    }

    // Read and parse file
    const content = await readFileAsText(file);
    return importFromJSON(content);
  } catch (error) {
    return {
      success: false,
      error: `Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

import { Task, Project, Area } from '../types';

/**
 * Custom validation error class
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Validate task data
 */
export function validateTask(task: Partial<Task>): void {
  // Title validation
  if ('title' in task) {
    if (!task.title || typeof task.title !== 'string') {
      throw new ValidationError('Task title is required');
    }

    if (task.title.length > 1000) {
      throw new ValidationError('Task title must be less than 1000 characters');
    }

    if (task.title.trim().length === 0) {
      throw new ValidationError('Task title cannot be empty');
    }
  }

  // Notes validation
  if ('notes' in task && task.notes) {
    if (typeof task.notes !== 'string') {
      throw new ValidationError('Task notes must be a string');
    }

    if (task.notes.length > 10000) {
      throw new ValidationError('Task notes must be less than 10000 characters');
    }
  }

  // Status validation
  if ('status' in task && task.status) {
    const validStatuses = ['inbox', 'today', 'upcoming', 'anytime', 'someday'];
    if (!validStatuses.includes(task.status)) {
      throw new ValidationError(`Invalid task status: ${task.status}`);
    }
  }

  // Date validation
  if ('dueDate' in task && task.dueDate) {
    const date = new Date(task.dueDate);
    if (isNaN(date.getTime())) {
      throw new ValidationError('Invalid due date');
    }
  }

  if ('reminderTime' in task && task.reminderTime) {
    const date = new Date(task.reminderTime);
    if (isNaN(date.getTime())) {
      throw new ValidationError('Invalid reminder time');
    }
  }

  // Position validation
  if ('position' in task && task.position !== undefined) {
    if (typeof task.position !== 'number' || task.position < 0) {
      throw new ValidationError('Task position must be a non-negative number');
    }
  }
}

/**
 * Validate project data
 */
export function validateProject(project: Partial<Project>): void {
  // Title validation
  if ('title' in project) {
    if (!project.title || typeof project.title !== 'string') {
      throw new ValidationError('Project title is required');
    }

    if (project.title.length > 500) {
      throw new ValidationError('Project title must be less than 500 characters');
    }

    if (project.title.trim().length === 0) {
      throw new ValidationError('Project title cannot be empty');
    }
  }

  // Notes validation
  if ('notes' in project && project.notes) {
    if (typeof project.notes !== 'string') {
      throw new ValidationError('Project notes must be a string');
    }

    if (project.notes.length > 5000) {
      throw new ValidationError('Project notes must be less than 5000 characters');
    }
  }

  // Position validation
  if ('position' in project && project.position !== undefined) {
    if (typeof project.position !== 'number' || project.position < 0) {
      throw new ValidationError('Project position must be a non-negative number');
    }
  }
}

/**
 * Validate area data
 */
export function validateArea(area: Partial<Area>): void {
  // Title validation
  if ('title' in area) {
    if (!area.title || typeof area.title !== 'string') {
      throw new ValidationError('Area title is required');
    }

    if (area.title.length > 200) {
      throw new ValidationError('Area title must be less than 200 characters');
    }

    if (area.title.trim().length === 0) {
      throw new ValidationError('Area title cannot be empty');
    }
  }

  // Position validation
  if ('position' in area && area.position !== undefined) {
    if (typeof area.position !== 'number' || area.position < 0) {
      throw new ValidationError('Area position must be a non-negative number');
    }
  }
}

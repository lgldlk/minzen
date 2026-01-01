import { Task, TaskStatus, Project, Area, Tag } from '../../types';
import { VALIDATION } from '../../constants/config';

/**
 * Custom validation error class
 * Extends Error to provide field-specific validation errors
 */
export class ValidationError extends Error {
  constructor(
    message: string,
    public field?: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Validates a task object
 * @throws {ValidationError} if validation fails
 */
export function validateTask(task: Partial<Task>): void {
  // Title validation
  if (!task.title || typeof task.title !== 'string') {
    throw new ValidationError('Task title is required', 'title');
  }

  if (task.title.trim().length === 0) {
    throw new ValidationError('Task title cannot be empty', 'title');
  }

  if (task.title.length > VALIDATION.MAX_TITLE_LENGTH) {
    throw new ValidationError(`Task title too long (max ${VALIDATION.MAX_TITLE_LENGTH} characters)`, 'title');
  }

  // Notes validation
  if (task.notes && task.notes.length > VALIDATION.MAX_NOTES_LENGTH) {
    throw new ValidationError(`Task notes too long (max ${VALIDATION.MAX_NOTES_LENGTH} characters)`, 'notes');
  }

  // Status validation
  const validStatuses: TaskStatus[] = ['inbox', 'today', 'upcoming', 'anytime', 'someday'];
  if (task.status && !validStatuses.includes(task.status)) {
    throw new ValidationError(`Invalid status: ${task.status}`, 'status');
  }

  // Date validation
  if (task.dueDate) {
    const date = new Date(task.dueDate);
    if (isNaN(date.getTime())) {
      throw new ValidationError('Invalid due date', 'dueDate');
    }
  }

  if (task.reminderTime) {
    const date = new Date(task.reminderTime);
    if (isNaN(date.getTime())) {
      throw new ValidationError('Invalid reminder time', 'reminderTime');
    }
  }

  // Position validation
  if (task.position !== undefined && task.position < 0) {
    throw new ValidationError('Position must be non-negative', 'position');
  }

  // Tags validation
  if (task.tags && task.tags.length > VALIDATION.MAX_TAGS_PER_TASK) {
    throw new ValidationError(`Too many tags (max ${VALIDATION.MAX_TAGS_PER_TASK})`, 'tags');
  }

  if (task.tags) {
    task.tags.forEach((tag, index) => {
      if (!tag.name || tag.name.trim().length === 0) {
        throw new ValidationError(`Tag ${index + 1} name cannot be empty`, 'tags');
      }
      if (tag.name.length > VALIDATION.MAX_TAG_LENGTH) {
        throw new ValidationError(
          `Tag "${tag.name}" is too long (max ${VALIDATION.MAX_TAG_LENGTH} characters)`,
          'tags'
        );
      }
    });
  }
}

/**
 * Validates a project object
 * @throws {ValidationError} if validation fails
 */
export function validateProject(project: Partial<Project>): void {
  // Title validation
  if (!project.title || typeof project.title !== 'string') {
    throw new ValidationError('Project title is required', 'title');
  }

  if (project.title.trim().length === 0) {
    throw new ValidationError('Project title cannot be empty', 'title');
  }

  if (project.title.length > VALIDATION.MAX_NAME_LENGTH) {
    throw new ValidationError(`Project title too long (max ${VALIDATION.MAX_NAME_LENGTH} characters)`, 'title');
  }

  // Notes validation
  if (project.notes && project.notes.length > VALIDATION.MAX_NOTES_LENGTH) {
    throw new ValidationError(`Project notes too long (max ${VALIDATION.MAX_NOTES_LENGTH} characters)`, 'notes');
  }

  // Position validation
  if (project.position !== undefined && project.position < 0) {
    throw new ValidationError('Position must be non-negative', 'position');
  }
}

/**
 * Validates an area object
 * @throws {ValidationError} if validation fails
 */
export function validateArea(area: Partial<Area>): void {
  // Title validation
  if (!area.title || typeof area.title !== 'string') {
    throw new ValidationError('Area title is required', 'title');
  }

  if (area.title.trim().length === 0) {
    throw new ValidationError('Area title cannot be empty', 'title');
  }

  if (area.title.length > VALIDATION.MAX_NAME_LENGTH) {
    throw new ValidationError(`Area title too long (max ${VALIDATION.MAX_NAME_LENGTH} characters)`, 'title');
  }

  // Position validation
  if (area.position !== undefined && area.position < 0) {
    throw new ValidationError('Position must be non-negative', 'position');
  }
}

/**
 * Validates a tag object
 * @throws {ValidationError} if validation fails
 */
export function validateTag(tag: Partial<Tag>): void {
  // Name validation
  if (!tag.name || typeof tag.name !== 'string') {
    throw new ValidationError('Tag name is required', 'name');
  }

  if (tag.name.trim().length === 0) {
    throw new ValidationError('Tag name cannot be empty', 'name');
  }

  if (tag.name.length > VALIDATION.MAX_TAG_LENGTH) {
    throw new ValidationError(`Tag name too long (max ${VALIDATION.MAX_TAG_LENGTH} characters)`, 'name');
  }

  // Color validation (if provided)
  if (tag.color) {
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (!hexColorRegex.test(tag.color)) {
      throw new ValidationError('Invalid color format (must be hex color)', 'color');
    }
  }
}

/**
 * Validates that a string is not empty or whitespace-only
 */
export function validateNonEmptyString(value: string, fieldName: string): void {
  if (!value || typeof value !== 'string') {
    throw new ValidationError(`${fieldName} is required`, fieldName);
  }

  if (value.trim().length === 0) {
    throw new ValidationError(`${fieldName} cannot be empty`, fieldName);
  }
}

/**
 * Validates that a value is a valid date
 */
export function validateDate(value: string | Date, fieldName: string): void {
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    throw new ValidationError(`Invalid ${fieldName}`, fieldName);
  }
}

/**
 * Validates that a value is within a specified range
 */
export function validateRange(value: number, min: number, max: number, fieldName: string): void {
  if (value < min || value > max) {
    throw new ValidationError(`${fieldName} must be between ${min} and ${max}`, fieldName);
  }
}

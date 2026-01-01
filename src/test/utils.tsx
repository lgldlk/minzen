import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { Task, Project, Area, Tag, TaskStatus } from '../types';

/**
 * Custom render function for testing
 */
export function renderWithProviders(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { ...options });
}

/**
 * Create a mock task for testing
 */
export function createMockTask(overrides?: Partial<Task>): Task {
  return {
    id: 'test-task-1',
    title: 'Test Task',
    notes: '',
    completed: false,
    status: 'inbox' as TaskStatus,
    position: 0,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Create a mock project for testing
 */
export function createMockProject(overrides?: Partial<Project>): Project {
  return {
    id: 'test-project-1',
    title: 'Test Project',
    completed: false,
    position: 0,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Create a mock area for testing
 */
export function createMockArea(overrides?: Partial<Area>): Area {
  return {
    id: 'test-area-1',
    title: 'Test Area',
    position: 0,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Create a mock tag for testing
 */
export function createMockTag(overrides?: Partial<Tag>): Tag {
  return {
    id: 'test-tag-1',
    name: 'test',
    color: '#3b82f6',
    ...overrides,
  };
}

/**
 * Wait for a certain amount of time
 */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Re-export testing library utilities
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';

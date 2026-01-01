import { expect } from 'vitest';
import { Task, Project, Area } from '../../types';

/**
 * Custom matchers for testing
 */

/**
 * Check if two tasks are equal, ignoring timestamp fields
 * Useful for comparing tasks where exact timestamps don't matter
 */
export function expectTaskToMatch(received: Task, expected: Partial<Task>) {
  const { createdAt, completedAt, ...expectedProps } = expected;
  const { createdAt: rcAt, completedAt: rcCompletedAt, ...receivedProps } = received;

  expect(receivedProps).toMatchObject(expectedProps);
}

/**
 * Check if a date string is close to current time
 */
export function expectDateToBeCloseToNow(dateString: string | undefined, toleranceMs = 1000) {
  expect(dateString).toBeDefined();
  const date = new Date(dateString!);
  const now = new Date();
  const diff = Math.abs(date.getTime() - now.getTime());
  expect(diff).toBeLessThan(toleranceMs);
}

/**
 * Check if an array contains a task with specific properties
 */
export function expectTasksToContain(tasks: Task[], expected: Partial<Task>) {
  const found = tasks.find((task) => {
    return Object.entries(expected).every(([key, value]) => {
      return task[key as keyof Task] === value;
    });
  });
  expect(found).toBeDefined();
}

/**
 * Check if tasks are sorted by position
 */
export function expectTasksToBeSortedByPosition(tasks: Task[]) {
  for (let i = 0; i < tasks.length - 1; i++) {
    expect(tasks[i].position).toBeLessThanOrEqual(tasks[i + 1].position);
  }
}

/**
 * Check if projects are sorted by position
 */
export function expectProjectsToBeSortedByPosition(projects: Project[]) {
  for (let i = 0; i < projects.length - 1; i++) {
    expect(projects[i].position).toBeLessThanOrEqual(projects[i + 1].position);
  }
}

/**
 * Check if areas are sorted by position
 */
export function expectAreasToBeSortedByPosition(areas: Area[]) {
  for (let i = 0; i < areas.length - 1; i++) {
    expect(areas[i].position).toBeLessThanOrEqual(areas[i + 1].position);
  }
}

/**
 * Verify that all tasks have unique IDs
 */
export function expectTasksToHaveUniqueIds(tasks: Task[]) {
  const ids = tasks.map((t) => t.id);
  const uniqueIds = new Set(ids);
  expect(uniqueIds.size).toBe(ids.length);
}

/**
 * Verify that all projects have unique IDs
 */
export function expectProjectsToHaveUniqueIds(projects: Project[]) {
  const ids = projects.map((p) => p.id);
  const uniqueIds = new Set(ids);
  expect(uniqueIds.size).toBe(ids.length);
}

/**
 * Check if a task is completed
 */
export function expectTaskToBeCompleted(task: Task) {
  expect(task.completed).toBe(true);
  expect(task.completedAt).toBeDefined();
}

/**
 * Check if a task is not completed
 */
export function expectTaskToBeIncomplete(task: Task) {
  expect(task.completed).toBe(false);
  expect(task.completedAt).toBeUndefined();
}

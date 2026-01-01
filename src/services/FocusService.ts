/**
 * Focus Service
 *
 * Intelligently recommends the next task to focus on based on
 * Eisenhower Matrix (Urgent/Important) and other factors
 */

import { Task } from '../types';
import { isToday, isPast, isTomorrow, parseISO } from 'date-fns';

export interface TaskScore {
  task: Task;
  score: number;
  reasons: string[];
}

export class FocusService {
  /**
   * Get the most important task to focus on right now
   * Based on Eisenhower Matrix and other factors
   */
  static getFocusTask(tasks: Task[]): Task | null {
    const incompleteTasks = tasks.filter((task) => !task.completed);

    if (incompleteTasks.length === 0) return null;

    const scoredTasks = incompleteTasks.map((task) => this.scoreTask(task));

    // Sort by score descending
    scoredTasks.sort((a, b) => b.score - a.score);

    return scoredTasks[0]?.task || null;
  }

  /**
   * Get top N tasks recommended for focus
   */
  static getTopFocusTasks(tasks: Task[], count: number = 3): TaskScore[] {
    const incompleteTasks = tasks.filter((task) => !task.completed);

    if (incompleteTasks.length === 0) return [];

    const scoredTasks = incompleteTasks.map((task) => this.scoreTask(task));

    // Sort by score descending
    scoredTasks.sort((a, b) => b.score - a.score);

    return scoredTasks.slice(0, count);
  }

  /**
   * Score a task based on multiple factors
   */
  private static scoreTask(task: Task): TaskScore {
    let score = 0;
    const reasons: string[] = [];

    // Base score
    score += 10;

    // Due date scoring (Urgency)
    if (task.dueDate) {
      const dueDate = parseISO(task.dueDate);

      if (isPast(dueDate) && !isToday(dueDate)) {
        // Overdue - highest urgency
        score += 100;
        reasons.push('Overdue');
      } else if (isToday(dueDate)) {
        // Due today - very urgent
        score += 80;
        reasons.push('Due today');
      } else if (isTomorrow(dueDate)) {
        // Due tomorrow - urgent
        score += 50;
        reasons.push('Due tomorrow');
      } else {
        // Has a due date - moderate urgency
        score += 20;
        reasons.push('Has deadline');
      }
    }

    // Status scoring (What's in your current focus area)
    switch (task.status) {
      case 'today':
        score += 60;
        reasons.push('In Today list');
        break;
      case 'inbox':
        score += 30;
        reasons.push('In Inbox');
        break;
      case 'upcoming':
        score += 25;
        break;
      case 'anytime':
        score += 15;
        break;
      case 'someday':
        score += 5;
        break;
    }

    // Project association (Important)
    if (task.projectId) {
      score += 40;
      reasons.push('Part of project');
    }

    // Area association (Important)
    if (task.areaId) {
      score += 30;
      reasons.push('Part of area');
    }

    // Tags (Context)
    if (task.tags && task.tags.length > 0) {
      score += 10 * task.tags.length;
      reasons.push(`${task.tags.length} tag${task.tags.length > 1 ? 's' : ''}`);
    }

    // Reminder time scoring
    if (task.reminderTime) {
      const reminderTime = parseISO(task.reminderTime);
      const now = new Date();

      // If reminder is in the past or very soon
      if (reminderTime <= now) {
        score += 70;
        reasons.push('Reminder passed');
      } else {
        const diffMinutes = (reminderTime.getTime() - now.getTime()) / (1000 * 60);
        if (diffMinutes < 60) {
          // Reminder within an hour
          score += 50;
          reasons.push('Reminder soon');
        } else if (diffMinutes < 180) {
          // Reminder within 3 hours
          score += 30;
          reasons.push('Reminder later today');
        }
      }
    }

    // Checklist items (Complexity penalty - prefer simple tasks for quick wins)
    if (task.checklistItems && task.checklistItems.length > 0) {
      const totalItems = task.checklistItems.length;
      const completedItems = task.checklistItems.filter((item) => item.completed).length;

      if (completedItems > 0) {
        // In progress - boost score
        score += 35;
        reasons.push(`${completedItems}/${totalItems} subtasks done`);
      } else if (totalItems > 5) {
        // Large task - slight penalty
        score -= 10;
      }
    }

    // Title length (shorter tasks might be quicker wins)
    if (task.title.length < 30) {
      score += 5;
    }

    return { task, score, reasons };
  }

  /**
   * Categorize task by Eisenhower Matrix
   */
  static categorizeTask(
    task: Task
  ): 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important' {
    const isUrgent = this.isUrgent(task);
    const isImportant = this.isImportant(task);

    if (isUrgent && isImportant) return 'urgent-important';
    if (!isUrgent && isImportant) return 'not-urgent-important';
    if (isUrgent && !isImportant) return 'urgent-not-important';
    return 'not-urgent-not-important';
  }

  /**
   * Check if task is urgent (has deadline pressure)
   */
  private static isUrgent(task: Task): boolean {
    if (!task.dueDate) return false;

    const dueDate = parseISO(task.dueDate);

    // Overdue or due today/tomorrow
    return isPast(dueDate) || isToday(dueDate) || isTomorrow(dueDate);
  }

  /**
   * Check if task is important (has high value/impact)
   */
  private static isImportant(task: Task): boolean {
    // Important if:
    // - Part of a project (aligned with goals)
    // - Part of an area (aligned with responsibilities)
    // - In Today list (user explicitly prioritized)
    return !!(task.projectId || task.areaId || task.status === 'today');
  }

  /**
   * Get Eisenhower Matrix quadrant label
   */
  static getQuadrantLabel(
    quadrant: 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important',
    language: 'en' | 'zh' = 'en'
  ): string {
    const labels = {
      en: {
        'urgent-important': 'Do First',
        'not-urgent-important': 'Schedule',
        'urgent-not-important': 'Delegate',
        'not-urgent-not-important': 'Eliminate',
      },
      zh: {
        'urgent-important': '立即执行',
        'not-urgent-important': '计划安排',
        'urgent-not-important': '委托他人',
        'not-urgent-not-important': '尽量删除',
      },
    };

    return labels[language][quadrant];
  }

  /**
   * Get quadrant emoji
   */
  static getQuadrantEmoji(
    quadrant: 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'
  ): string {
    const emojis = {
      'urgent-important': '🔥',
      'not-urgent-important': '📅',
      'urgent-not-important': '👥',
      'not-urgent-not-important': '🗑️',
    };

    return emojis[quadrant];
  }
}

export default FocusService;

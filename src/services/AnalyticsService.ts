/**
 * Analytics Service
 *
 * Provides data insights for user productivity, completion trends,
 * and task analytics.
 */

import { Task, Project } from '../types';
import {
  startOfDay,
  startOfWeek,
  startOfMonth,
  endOfDay,
  isWithinInterval,
  isSameDay,
  differenceInDays,
  format,
} from 'date-fns';

export interface CompletionStats {
  total: number;
  completed: number;
  completionRate: number;
  overdue: number;
}

export interface TrendData {
  date: string;
  completed: number;
  created: number;
  completionRate: number;
}

export interface HeatmapData {
  hour: number;
  day: number; // 0-6 (Sunday-Saturday)
  count: number;
}

export interface ProjectStats {
  projectId: string;
  projectName: string;
  total: number;
  completed: number;
  completionRate: number;
  color?: string;
}

export interface TagStats {
  tag: string;
  count: number;
  completed: number;
  completionRate: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastCompletionDate: Date | null;
}

export interface ProductivityMetrics {
  averageCompletionTime: number; // in days
  tasksPerDay: number;
  mostProductiveHour: number;
  mostProductiveDay: number;
  totalTasksCompleted: number;
}

/**
 * Analytics Service Class
 */
export class AnalyticsService {
  /**
   * Get completion statistics for a date range
   */
  static getCompletionStats(
    tasks: Task[],
    startDate: Date = startOfMonth(new Date()),
    endDate: Date = endOfDay(new Date())
  ): CompletionStats {
    const now = new Date();
    const relevantTasks = tasks.filter((task) => {
      const taskDate = task.createdAt ? new Date(task.createdAt) : null;
      return taskDate && isWithinInterval(taskDate, { start: startDate, end: endDate });
    });

    const completed = relevantTasks.filter((task) => task.completed).length;
    const total = relevantTasks.length;
    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    const overdue = relevantTasks.filter((task) => {
      if (task.completed || !task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      return dueDate < now;
    }).length;

    return {
      total,
      completed,
      completionRate,
      overdue,
    };
  }

  /**
   * Get completion trend data (daily/weekly/monthly)
   */
  static getCompletionTrend(tasks: Task[], period: 'week' | 'month' | 'year' = 'month'): TrendData[] {
    const now = new Date();
    let startDate: Date;
    let daysToShow: number;

    switch (period) {
      case 'week':
        startDate = startOfWeek(now);
        daysToShow = 7;
        break;
      case 'month':
        startDate = startOfMonth(now);
        daysToShow = 30;
        break;
      case 'year':
        startDate = startOfMonth(new Date(now.getFullYear(), 0, 1));
        daysToShow = 365;
        break;
    }

    const trendData: TrendData[] = [];

    for (let i = 0; i < daysToShow; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);

      const completedOnDay = tasks.filter((task) => {
        if (!task.completedAt) return false;
        return isSameDay(new Date(task.completedAt), date);
      }).length;

      const createdOnDay = tasks.filter((task) => {
        if (!task.createdAt) return false;
        return isSameDay(new Date(task.createdAt), date);
      }).length;

      const completionRate = createdOnDay > 0 ? (completedOnDay / createdOnDay) * 100 : 0;

      trendData.push({
        date: format(date, 'yyyy-MM-dd'),
        completed: completedOnDay,
        created: createdOnDay,
        completionRate,
      });
    }

    return trendData;
  }

  /**
   * Get productivity heatmap (hour of day vs day of week)
   */
  static getProductivityHeatmap(tasks: Task[]): HeatmapData[] {
    const heatmapData: HeatmapData[] = [];

    // Initialize grid (7 days x 24 hours)
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        heatmapData.push({ day, hour, count: 0 });
      }
    }

    // Count completions by hour and day
    tasks
      .filter((task) => task.completed && task.completedAt)
      .forEach((task) => {
        const completedAt = new Date(task.completedAt!);
        const day = completedAt.getDay(); // 0-6
        const hour = completedAt.getHours(); // 0-23

        const cell = heatmapData.find((d) => d.day === day && d.hour === hour);
        if (cell) {
          cell.count++;
        }
      });

    return heatmapData;
  }

  /**
   * Get project statistics
   */
  static getProjectStats(tasks: Task[], projects: Project[]): ProjectStats[] {
    return projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.projectId === project.id);
      const completed = projectTasks.filter((task) => task.completed).length;
      const total = projectTasks.length;
      const completionRate = total > 0 ? (completed / total) * 100 : 0;

      return {
        projectId: project.id,
        projectName: project.title,
        total,
        completed,
        completionRate,
        color: undefined, // Projects don't have colors in the current schema
      };
    });
  }

  /**
   * Get tag statistics
   */
  static getTagStats(tasks: Task[]): TagStats[] {
    const tagMap = new Map<string, { count: number; completed: number }>();

    tasks.forEach((task) => {
      if (!task.tags || task.tags.length === 0) return;

      task.tags.forEach((tag) => {
        const tagName = typeof tag === 'string' ? tag : tag.name;
        const existing = tagMap.get(tagName) || { count: 0, completed: 0 };

        existing.count++;
        if (task.completed) {
          existing.completed++;
        }

        tagMap.set(tagName, existing);
      });
    });

    return Array.from(tagMap.entries())
      .map(([tag, stats]) => ({
        tag,
        count: stats.count,
        completed: stats.completed,
        completionRate: (stats.completed / stats.count) * 100,
      }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Calculate completion streak
   */
  static getCompletionStreak(tasks: Task[]): StreakData {
    const completedDates = tasks
      .filter((task) => task.completed && task.completedAt)
      .map((task) => startOfDay(new Date(task.completedAt!)))
      .sort((a, b) => b.getTime() - a.getTime()); // Sort descending

    if (completedDates.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastCompletionDate: null,
      };
    }

    // Remove duplicates
    const uniqueDates = Array.from(new Set(completedDates.map((d) => d.getTime()))).map((t) => new Date(t));

    const today = startOfDay(new Date());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Calculate current streak
    let currentStreak = 0;
    let checkDate = today;

    // Check if there's a completion today or yesterday
    if (
      uniqueDates.some((d) => d.getTime() === today.getTime()) ||
      uniqueDates.some((d) => d.getTime() === yesterday.getTime())
    ) {
      for (const date of uniqueDates) {
        if (date.getTime() === checkDate.getTime()) {
          currentStreak++;
          checkDate = new Date(checkDate);
          checkDate.setDate(checkDate.getDate() - 1);
        }
      }
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 1;

    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const diff = differenceInDays(uniqueDates[i], uniqueDates[i + 1]);

      if (diff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }

    longestStreak = Math.max(longestStreak, tempStreak);

    return {
      currentStreak,
      longestStreak,
      lastCompletionDate: uniqueDates[0],
    };
  }

  /**
   * Get productivity metrics
   */
  static getProductivityMetrics(tasks: Task[]): ProductivityMetrics {
    const completedTasks = tasks.filter((task) => task.completed && task.completedAt && task.createdAt);

    // Average completion time
    const completionTimes = completedTasks.map((task) => {
      const created = new Date(task.createdAt!);
      const completed = new Date(task.completedAt!);
      return differenceInDays(completed, created);
    });

    const averageCompletionTime =
      completionTimes.length > 0 ? completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length : 0;

    // Tasks per day
    const oldestTask = tasks
      .filter((task) => task.createdAt)
      .reduce(
        (oldest, task) => {
          const taskDate = new Date(task.createdAt!);
          return !oldest || taskDate < oldest ? taskDate : oldest;
        },
        null as Date | null
      );

    const daysSinceFirstTask = oldestTask ? differenceInDays(new Date(), oldestTask) + 1 : 1;

    const tasksPerDay = tasks.length / daysSinceFirstTask;

    // Most productive hour and day
    const heatmap = this.getProductivityHeatmap(tasks);
    const maxCell = heatmap.reduce((max, cell) => (cell.count > max.count ? cell : max));

    return {
      averageCompletionTime,
      tasksPerDay,
      mostProductiveHour: maxCell.hour,
      mostProductiveDay: maxCell.day,
      totalTasksCompleted: completedTasks.length,
    };
  }

  /**
   * Get inbox zero achievement status
   */
  static hasInboxZero(tasks: Task[]): boolean {
    const inboxTasks = tasks.filter((task) => !task.projectId && !task.areaId && !task.completed);
    return inboxTasks.length === 0;
  }

  /**
   * Get tasks completed today
   */
  static getTasksCompletedToday(tasks: Task[]): number {
    const today = startOfDay(new Date());
    return tasks.filter((task) => {
      if (!task.completed || !task.completedAt) return false;
      return isSameDay(new Date(task.completedAt), today);
    }).length;
  }

  /**
   * Check if user has any overdue tasks
   */
  static hasOverdueTasks(tasks: Task[]): boolean {
    const now = new Date();
    return tasks.some((task) => {
      if (task.completed || !task.dueDate) return false;
      return new Date(task.dueDate) < now;
    });
  }
}

export default AnalyticsService;

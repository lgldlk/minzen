/**
 * Achievement Service
 *
 * Manages achievement badges and gamification
 */

import { Task } from '../types';
import { AnalyticsService } from './AnalyticsService';

export type AchievementId =
  | 'streak_7'
  | 'streak_30'
  | 'streak_100'
  | 'daily_10'
  | 'daily_20'
  | 'daily_50'
  | 'first_project'
  | 'inbox_zero'
  | 'no_overdue_week';

export interface Achievement {
  id: AchievementId;
  icon: string;
  titleEn: string;
  titleZh: string;
  descriptionEn: string;
  descriptionZh: string;
  tier: 'bronze' | 'silver' | 'gold';
  unlockedAt?: Date;
}

export const ACHIEVEMENTS: Achievement[] = [
  // Streak achievements
  {
    id: 'streak_7',
    icon: '🎯',
    titleEn: '7-Day Streak',
    titleZh: '连续7天',
    descriptionEn: 'Complete tasks for 7 days in a row',
    descriptionZh: '连续7天完成任务',
    tier: 'bronze',
  },
  {
    id: 'streak_30',
    icon: '🔥',
    titleEn: '30-Day Streak',
    titleZh: '连续30天',
    descriptionEn: 'Complete tasks for 30 days in a row',
    descriptionZh: '连续30天完成任务',
    tier: 'silver',
  },
  {
    id: 'streak_100',
    icon: '💎',
    titleEn: '100-Day Streak',
    titleZh: '连续100天',
    descriptionEn: 'Complete tasks for 100 days in a row',
    descriptionZh: '连续100天完成任务',
    tier: 'gold',
  },

  // Daily completion achievements
  {
    id: 'daily_10',
    icon: '🚀',
    titleEn: 'Productive Day (10)',
    titleZh: '高效一天 (10)',
    descriptionEn: 'Complete 10 tasks in a single day',
    descriptionZh: '单日完成10个任务',
    tier: 'bronze',
  },
  {
    id: 'daily_20',
    icon: '⚡',
    titleEn: 'Super Productive Day (20)',
    titleZh: '超高效一天 (20)',
    descriptionEn: 'Complete 20 tasks in a single day',
    descriptionZh: '单日完成20个任务',
    tier: 'silver',
  },
  {
    id: 'daily_50',
    icon: '🌟',
    titleEn: 'Legendary Day (50)',
    titleZh: '传奇一天 (50)',
    descriptionEn: 'Complete 50 tasks in a single day',
    descriptionZh: '单日完成50个任务',
    tier: 'gold',
  },

  // Milestone achievements
  {
    id: 'first_project',
    icon: '🏆',
    titleEn: 'First Project',
    titleZh: '首个项目',
    descriptionEn: 'Complete your first project',
    descriptionZh: '完成首个项目',
    tier: 'bronze',
  },
  {
    id: 'inbox_zero',
    icon: '💪',
    titleEn: 'Inbox Zero',
    titleZh: '收件箱归零',
    descriptionEn: 'Clear all tasks from inbox',
    descriptionZh: '清空收件箱所有任务',
    tier: 'silver',
  },
  {
    id: 'no_overdue_week',
    icon: '🎖️',
    titleEn: 'Perfect Week',
    titleZh: '完美一周',
    descriptionEn: 'No overdue tasks for a full week',
    descriptionZh: '连续一周无逾期任务',
    tier: 'gold',
  },
];

export class AchievementService {
  /**
   * Check which achievements have been unlocked
   */
  static checkAchievements(tasks: Task[]): AchievementId[] {
    const unlockedIds: AchievementId[] = [];

    // Get analytics data
    const streak = AnalyticsService.getCompletionStreak(tasks);
    const tasksToday = AnalyticsService.getTasksCompletedToday(tasks);
    const hasInboxZero = AnalyticsService.hasInboxZero(tasks);
    const hasOverdue = AnalyticsService.hasOverdueTasks(tasks);

    // Check streak achievements
    if (streak.currentStreak >= 7) unlockedIds.push('streak_7');
    if (streak.currentStreak >= 30) unlockedIds.push('streak_30');
    if (streak.currentStreak >= 100) unlockedIds.push('streak_100');

    // Check daily completion achievements
    if (tasksToday >= 10) unlockedIds.push('daily_10');
    if (tasksToday >= 20) unlockedIds.push('daily_20');
    if (tasksToday >= 50) unlockedIds.push('daily_50');

    // Check inbox zero
    if (hasInboxZero) unlockedIds.push('inbox_zero');

    // Check perfect week (no overdue for 7+ days)
    if (streak.currentStreak >= 7 && !hasOverdue) {
      unlockedIds.push('no_overdue_week');
    }

    // Check first project completion
    const completedTasks = tasks.filter((t) => t.completed);
    const projectsWithCompletedTasks = new Set(completedTasks.filter((t) => t.projectId).map((t) => t.projectId));

    if (projectsWithCompletedTasks.size > 0) {
      unlockedIds.push('first_project');
    }

    return unlockedIds;
  }

  /**
   * Get newly unlocked achievements since last check
   */
  static getNewAchievements(currentUnlocked: AchievementId[], previousUnlocked: AchievementId[]): Achievement[] {
    const newIds = currentUnlocked.filter((id) => !previousUnlocked.includes(id));
    return ACHIEVEMENTS.filter((achievement) => newIds.includes(achievement.id));
  }

  /**
   * Get achievement progress for display
   */
  static getAchievementProgress(
    tasks: Task[]
  ): Array<{ achievement: Achievement; progress: number; unlocked: boolean }> {
    const streak = AnalyticsService.getCompletionStreak(tasks);
    const tasksToday = AnalyticsService.getTasksCompletedToday(tasks);
    const hasInboxZero = AnalyticsService.hasInboxZero(tasks);
    const hasOverdue = AnalyticsService.hasOverdueTasks(tasks);
    const completedTasks = tasks.filter((t) => t.completed);
    const projectsWithCompletedTasks = new Set(completedTasks.filter((t) => t.projectId).map((t) => t.projectId));

    const unlocked = this.checkAchievements(tasks);

    return ACHIEVEMENTS.map((achievement) => {
      let progress = 0;

      switch (achievement.id) {
        case 'streak_7':
          progress = Math.min((streak.currentStreak / 7) * 100, 100);
          break;
        case 'streak_30':
          progress = Math.min((streak.currentStreak / 30) * 100, 100);
          break;
        case 'streak_100':
          progress = Math.min((streak.currentStreak / 100) * 100, 100);
          break;
        case 'daily_10':
          progress = Math.min((tasksToday / 10) * 100, 100);
          break;
        case 'daily_20':
          progress = Math.min((tasksToday / 20) * 100, 100);
          break;
        case 'daily_50':
          progress = Math.min((tasksToday / 50) * 100, 100);
          break;
        case 'first_project':
          progress = projectsWithCompletedTasks.size > 0 ? 100 : 0;
          break;
        case 'inbox_zero':
          progress = hasInboxZero ? 100 : 0;
          break;
        case 'no_overdue_week':
          progress = streak.currentStreak >= 7 && !hasOverdue ? 100 : Math.min((streak.currentStreak / 7) * 100, 100);
          break;
      }

      return {
        achievement,
        progress,
        unlocked: unlocked.includes(achievement.id),
      };
    });
  }

  /**
   * Get tier color for achievement
   */
  static getTierColor(tier: 'bronze' | 'silver' | 'gold'): string {
    switch (tier) {
      case 'bronze':
        return 'text-orange-600';
      case 'silver':
        return 'text-gray-400';
      case 'gold':
        return 'text-nobel-gold';
    }
  }

  /**
   * Get tier background color for achievement
   */
  static getTierBgColor(tier: 'bronze' | 'silver' | 'gold'): string {
    switch (tier) {
      case 'bronze':
        return 'bg-orange-100';
      case 'silver':
        return 'bg-gray-100';
      case 'gold':
        return 'bg-nobel-gold/10';
    }
  }
}

export default AchievementService;

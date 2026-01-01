/**
 * Recurrence Detection Utility
 *
 * Detects recurring task patterns from text
 */

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurrencePattern {
  frequency: RecurrenceFrequency;
  interval: number; // e.g., every 2 weeks
  daysOfWeek?: number[]; // 0=Sunday, 1=Monday, etc.
  dayOfMonth?: number;
  text: string; // Original matched text
}

// Recurrence patterns
const RECURRENCE_PATTERNS = [
  // Daily patterns
  { regex: /every\s*day/i, frequency: 'daily' as RecurrenceFrequency, interval: 1 },
  { regex: /daily/i, frequency: 'daily' as RecurrenceFrequency, interval: 1 },
  { regex: /每天/i, frequency: 'daily' as RecurrenceFrequency, interval: 1 },
  { regex: /每日/i, frequency: 'daily' as RecurrenceFrequency, interval: 1 },

  // Weekly patterns
  { regex: /every\s*week/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1 },
  { regex: /weekly/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1 },
  { regex: /每周/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1 },
  { regex: /每星期/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1 },

  // Monthly patterns
  { regex: /every\s*month/i, frequency: 'monthly' as RecurrenceFrequency, interval: 1 },
  { regex: /monthly/i, frequency: 'monthly' as RecurrenceFrequency, interval: 1 },
  { regex: /每月/i, frequency: 'monthly' as RecurrenceFrequency, interval: 1 },

  // Specific days
  { regex: /every\s*monday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [1] },
  { regex: /every\s*tuesday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [2] },
  { regex: /every\s*wednesday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [3] },
  { regex: /every\s*thursday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [4] },
  { regex: /every\s*friday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [5] },
  { regex: /every\s*saturday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [6] },
  { regex: /every\s*sunday/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [0] },

  // Chinese specific days
  { regex: /每周一/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [1] },
  { regex: /每周二/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [2] },
  { regex: /每周三/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [3] },
  { regex: /每周四/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [4] },
  { regex: /每周五/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [5] },
  { regex: /每周六/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [6] },
  { regex: /每周日/i, frequency: 'weekly' as RecurrenceFrequency, interval: 1, daysOfWeek: [0] },
];

/**
 * Detect recurrence pattern from text
 */
export function detectRecurrence(text: string): RecurrencePattern | null {
  if (!text) return null;

  for (const pattern of RECURRENCE_PATTERNS) {
    const match = text.match(pattern.regex);
    if (match) {
      return {
        frequency: pattern.frequency,
        interval: pattern.interval,
        daysOfWeek: pattern.daysOfWeek,
        text: match[0],
      };
    }
  }

  return null;
}

/**
 * Format recurrence pattern for display
 */
export function formatRecurrence(pattern: RecurrencePattern, language: 'en' | 'zh' = 'en'): string {
  const { frequency, daysOfWeek } = pattern;

  if (language === 'zh') {
    if (frequency === 'daily') return '每天';
    if (frequency === 'weekly') {
      if (daysOfWeek && daysOfWeek.length > 0) {
        const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
        return `每周${dayNames[daysOfWeek[0]]}`;
      }
      return '每周';
    }
    if (frequency === 'monthly') return '每月';
    if (frequency === 'yearly') return '每年';
  }

  if (frequency === 'daily') return 'Daily';
  if (frequency === 'weekly') {
    if (daysOfWeek && daysOfWeek.length > 0) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return `Every ${dayNames[daysOfWeek[0]]}`;
    }
    return 'Weekly';
  }
  if (frequency === 'monthly') return 'Monthly';
  if (frequency === 'yearly') return 'Yearly';

  return '';
}

/**
 * Get recurrence icon
 */
export function getRecurrenceIcon(): string {
  return '🔄';
}

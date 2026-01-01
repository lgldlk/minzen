/**
 * Priority Detection Utility
 *
 * Analyzes task text to automatically detect priority level based on keywords
 */

export type Priority = 'low' | 'medium' | 'high';

interface PriorityKeywords {
  high: string[];
  medium: string[];
  low: string[];
}

// Priority keywords in English and Chinese
const PRIORITY_KEYWORDS: PriorityKeywords = {
  high: [
    // English
    'urgent',
    'asap',
    'critical',
    'emergency',
    'immediately',
    'important',
    'priority',
    'crucial',
    'vital',
    'pressing',
    'deadline',
    'must',
    // Chinese
    '紧急',
    '立即',
    '重要',
    '优先',
    '关键',
    '必须',
    '尽快',
    '马上',
  ],
  medium: [
    // English
    'soon',
    'should',
    'needed',
    'required',
    'necessary',
    // Chinese
    '应该',
    '需要',
    '尽量',
    '最好',
  ],
  low: [
    // English
    'maybe',
    'sometime',
    'eventually',
    'when possible',
    'if time',
    // Chinese
    '可能',
    '有时间',
    '将来',
    '以后',
  ],
};

/**
 * Detect priority from task text
 * @param text - Task title or notes
 * @returns Detected priority level or null if no keywords found
 */
export function detectPriority(text: string): Priority | null {
  if (!text) return null;

  const lowerText = text.toLowerCase();

  // Check for high priority keywords first (most important)
  for (const keyword of PRIORITY_KEYWORDS.high) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return 'high';
    }
  }

  // Check for medium priority keywords
  for (const keyword of PRIORITY_KEYWORDS.medium) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return 'medium';
    }
  }

  // Check for low priority keywords
  for (const keyword of PRIORITY_KEYWORDS.low) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return 'low';
    }
  }

  return null;
}

/**
 * Get priority label for display
 */
export function getPriorityLabel(priority: Priority, language: 'en' | 'zh' = 'en'): string {
  const labels = {
    en: {
      high: 'High Priority',
      medium: 'Medium Priority',
      low: 'Low Priority',
    },
    zh: {
      high: '高优先级',
      medium: '中等优先级',
      low: '低优先级',
    },
  };

  return labels[language][priority];
}

/**
 * Get priority icon
 */
export function getPriorityIcon(priority: Priority): string {
  const icons = {
    high: '🔴',
    medium: '🟡',
    low: '🟢',
  };

  return icons[priority];
}

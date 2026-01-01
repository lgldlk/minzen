/**
 * Duration Parser Utility
 *
 * Extracts estimated duration from task text
 */

export interface Duration {
  minutes: number;
  text: string; // Original matched text
}

// Duration pattern matching
const DURATION_PATTERNS = [
  // English patterns
  { regex: /(\d+)\s*(?:min|minute|minutes|mins)/i, multiplier: 1 },
  { regex: /(\d+)\s*(?:hr|hour|hours|hrs)/i, multiplier: 60 },
  { regex: /(\d+)\s*(?:h)/i, multiplier: 60 },
  { regex: /(\d+)\s*(?:day|days|d)/i, multiplier: 60 * 8 }, // Assume 8-hour workday

  // Chinese patterns
  { regex: /(\d+)\s*分钟/i, multiplier: 1 },
  { regex: /(\d+)\s*小时/i, multiplier: 60 },
  { regex: /(\d+)\s*天/i, multiplier: 60 * 8 },

  // Common expressions
  { regex: /half\s*(?:an\s*)?hour/i, multiplier: 30, fixedValue: 30 },
  { regex: /quarter\s*(?:of\s*an\s*)?hour/i, multiplier: 15, fixedValue: 15 },
  { regex: /半小时/i, multiplier: 30, fixedValue: 30 },
];

/**
 * Parse duration from text
 * @param text - Task title or notes
 * @returns Duration object or null if no duration found
 */
export function parseDuration(text: string): Duration | null {
  if (!text) return null;

  for (const pattern of DURATION_PATTERNS) {
    const match = text.match(pattern.regex);
    if (match) {
      const minutes = pattern.fixedValue ?? parseInt(match[1]) * pattern.multiplier;
      return {
        minutes,
        text: match[0],
      };
    }
  }

  return null;
}

/**
 * Format duration for display
 */
export function formatDuration(minutes: number, language: 'en' | 'zh' = 'en'): string {
  if (minutes < 60) {
    return language === 'zh' ? `${minutes}分钟` : `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return language === 'zh' ? `${hours}小时` : `${hours} hr`;
  }

  return language === 'zh' ? `${hours}小时${remainingMinutes}分钟` : `${hours}h ${remainingMinutes}min`;
}

/**
 * Get duration category for estimation
 */
export function getDurationCategory(minutes: number): 'quick' | 'medium' | 'long' {
  if (minutes <= 15) return 'quick';
  if (minutes <= 60) return 'medium';
  return 'long';
}

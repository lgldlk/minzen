import * as chrono from 'chrono-node';
import { extractDateFromInput } from './dateParser';
import { extractTags } from './tagParser';
import { detectPriority, Priority } from './priorityDetector';
import { parseDuration, Duration } from './durationParser';
import { detectRecurrence, RecurrencePattern } from './recurrenceDetector';

/**
 * Parsed task input containing all extracted information
 */
export interface ParsedTaskInput {
  title: string;
  dueDate: Date | null;
  tagNames: string[];
  reminderTime: Date | null;
  priority: Priority | null; // Auto-detected priority
  duration: Duration | null; // Estimated duration
  recurrence: RecurrencePattern | null; // Recurring pattern
}

/**
 * Parse natural language input for task creation
 *
 * Handles extraction of:
 * - Dates (using existing dateParser + chrono-node fallback)
 * - Tags (hashtags like #work #urgent)
 * - Reminder times (e.g., "remind me at 5pm")
 *
 * @param input - Natural language input text
 * @returns Parsed task information
 *
 * @example
 * parseTaskInput("Buy milk tomorrow 5pm #shopping #urgent")
 * // Returns: {
 * //   title: "Buy milk",
 * //   dueDate: Date (tomorrow at 5pm),
 * //   tagNames: ["shopping", "urgent"],
 * //   reminderTime: Date (tomorrow at 5pm)
 * // }
 */
export function parseTaskInput(input: string): ParsedTaskInput {
  // Step 1: Extract tags first (so they don't interfere with date parsing)
  const { cleanText: textWithoutTags, extractedTags } = extractTags(input);

  // Step 2: Extract reminder time BEFORE date parsing (since reminder patterns include time)
  const { reminderTime, textWithoutReminder } = extractReminderTime(textWithoutTags, null);
  const workingText = textWithoutReminder;

  // Step 3: Extract date using existing dateParser
  let { date: dueDate, title: cleanTitle } = extractDateFromInput(workingText);

  // Step 4: If dateParser didn't find anything, try chrono-node as fallback
  if (!dueDate) {
    const chronoResult = chrono.parse(workingText);
    if (chronoResult.length > 0) {
      const result = chronoResult[0];
      dueDate = result.start.date();
      // Remove the parsed date text from title
      cleanTitle = workingText.replace(result.text, '').replace(/\s+/g, ' ').trim();
    }
  }

  // Step 5: If we have a reminder time but no due date, set due date to reminder date
  // If we have both, adjust reminder time to be on the due date
  let finalReminderTime = reminderTime;
  if (reminderTime && dueDate) {
    // Set reminder time to the same date as due date
    finalReminderTime = new Date(dueDate);
    finalReminderTime.setHours(reminderTime.getHours(), reminderTime.getMinutes(), 0, 0);
  }

  // Step 6: Detect priority from the original input
  const priority = detectPriority(input);

  // Step 7: Parse duration from the original input
  const duration = parseDuration(input);

  // Step 8: Detect recurrence pattern
  const recurrence = detectRecurrence(input);

  return {
    title: cleanTitle.trim(),
    dueDate,
    tagNames: extractedTags,
    reminderTime: finalReminderTime,
    priority,
    duration,
    recurrence,
  };
}

/**
 * Extract reminder time from text
 *
 * Looks for patterns like:
 * - "remind me at 5pm"
 * - "remind at 17:00"
 * - "提醒我 下午5点"
 *
 * @param text - Input text
 * @param baseDate - Base date to set the reminder time on (defaults to today)
 * @returns Object with reminder time and text without the reminder pattern
 */
function extractReminderTime(
  text: string,
  baseDate: Date | null
): { reminderTime: Date | null; textWithoutReminder: string } {
  // English patterns - must include "at" after "remind"
  const englishPattern = /remind(?:\s+me)?\s+at\s+(\d{1,2}):?(\d{2})?\s*(am|pm)?/i;
  const englishMatch = text.match(englishPattern);

  if (englishMatch) {
    const base = baseDate || new Date();
    let hour = parseInt(englishMatch[1]);
    const minute = englishMatch[2] ? parseInt(englishMatch[2]) : 0;
    const meridiem = englishMatch[3]?.toLowerCase();

    if (meridiem === 'pm' && hour !== 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;

    const reminder = new Date(base);
    reminder.setHours(hour, minute, 0, 0);

    // Remove the full matched reminder pattern from text (not just the pattern, but the full match)
    const textWithoutReminder = text.replace(englishMatch[0], '').replace(/\s+/g, ' ').trim();

    return { reminderTime: reminder, textWithoutReminder };
  }

  // Chinese patterns
  const chinesePattern = /提醒(?:我)?\s*(?:在\s*)?(上午|下午|早上|晚上)?(\d{1,2})(?::(\d{2}))?点?/;
  const chineseMatch = text.match(chinesePattern);

  if (chineseMatch) {
    const base = baseDate || new Date();
    let hour = parseInt(chineseMatch[2]);
    const minute = chineseMatch[3] ? parseInt(chineseMatch[3]) : 0;
    const period = chineseMatch[1];

    if ((period === '下午' || period === '晚上') && hour !== 12) {
      hour += 12;
    }
    if ((period === '上午' || period === '早上') && hour === 12) {
      hour = 0;
    }

    const reminder = new Date(base);
    reminder.setHours(hour, minute, 0, 0);

    // Remove the full matched reminder pattern from text
    const textWithoutReminder = text.replace(chineseMatch[0], '').replace(/\s+/g, ' ').trim();

    return { reminderTime: reminder, textWithoutReminder };
  }

  return { reminderTime: null, textWithoutReminder: text };
}

/**
 * Check if input contains any date-related keywords
 *
 * Useful for providing hints to users about date parsing capabilities
 *
 * @param input - Input text to check
 * @returns True if input likely contains a date expression
 */
export function containsDateKeywords(input: string): boolean {
  const keywords = [
    // English
    'today',
    'tomorrow',
    'next',
    'this',
    'week',
    'month',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
    // Chinese
    '今天',
    '明天',
    '后天',
    '下周',
    '这周',
    '下个月',
    '周一',
    '周二',
    '周三',
    '周四',
    '周五',
    '周六',
    '周日',
  ];

  const lowerInput = input.toLowerCase();
  return keywords.some((keyword) => lowerInput.includes(keyword));
}

/**
 * Check if input contains hashtags
 *
 * @param input - Input text to check
 * @returns True if input contains hashtags
 */
export function containsHashtags(input: string): boolean {
  return /#[\w\u4e00-\u9fa5]+/.test(input);
}

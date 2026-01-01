import {
  addDays,
  addWeeks,
  addMonths,
  nextMonday,
  nextTuesday,
  nextWednesday,
  nextThursday,
  nextFriday,
  nextSaturday,
  nextSunday,
  startOfTomorrow,
  setHours,
  setMinutes,
  parse,
  isValid,
} from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface ParsedDate {
  date: Date | null;
  remainingText: string;
}

// Chinese date patterns
const chinesePatterns: [RegExp, (match: RegExpMatchArray) => Date][] = [
  // 今天
  [/^今天/, () => new Date()],
  // 明天
  [/^明天/, () => startOfTomorrow()],
  // 后天
  [/^后天/, () => addDays(new Date(), 2)],
  // 大后天
  [/^大后天/, () => addDays(new Date(), 3)],
  // X天后
  [/^(\d+)天后/, (m) => addDays(new Date(), parseInt(m[1]))],
  // 下周一/二/三...
  [/^下周一/, () => nextMonday(new Date())],
  [/^下周二/, () => nextTuesday(new Date())],
  [/^下周三/, () => nextWednesday(new Date())],
  [/^下周四/, () => nextThursday(new Date())],
  [/^下周五/, () => nextFriday(new Date())],
  [/^下周六/, () => nextSaturday(new Date())],
  [/^下周日|下周天/, () => nextSunday(new Date())],
  // 周一/二/三... (this week)
  [/^周一|星期一/, () => nextMonday(addDays(new Date(), -7))],
  [/^周二|星期二/, () => nextTuesday(addDays(new Date(), -7))],
  [/^周三|星期三/, () => nextWednesday(addDays(new Date(), -7))],
  [/^周四|星期四/, () => nextThursday(addDays(new Date(), -7))],
  [/^周五|星期五/, () => nextFriday(addDays(new Date(), -7))],
  [/^周六|星期六/, () => nextSaturday(addDays(new Date(), -7))],
  [/^周日|周天|星期日|星期天/, () => nextSunday(addDays(new Date(), -7))],
  // 这周末
  [/^这?周末/, () => nextSaturday(new Date())],
  // 下周
  [/^下周$/, () => nextMonday(new Date())],
  // X周后
  [/^(\d+)周后/, (m) => addWeeks(new Date(), parseInt(m[1]))],
  // 下个月
  [/^下个?月/, () => addMonths(new Date(), 1)],
  // X月后
  [/^(\d+)个?月后/, (m) => addMonths(new Date(), parseInt(m[1]))],
];

// English date patterns
const englishPatterns: [RegExp, (match: RegExpMatchArray) => Date][] = [
  // today
  [/^today/i, () => new Date()],
  // tomorrow
  [/^tomorrow/i, () => startOfTomorrow()],
  // in X days
  [/^in (\d+) days?/i, (m) => addDays(new Date(), parseInt(m[1]))],
  // next week
  [/^next week/i, () => nextMonday(new Date())],
  // next monday/tuesday...
  [/^next monday/i, () => nextMonday(new Date())],
  [/^next tuesday/i, () => nextTuesday(new Date())],
  [/^next wednesday/i, () => nextWednesday(new Date())],
  [/^next thursday/i, () => nextThursday(new Date())],
  [/^next friday/i, () => nextFriday(new Date())],
  [/^next saturday/i, () => nextSaturday(new Date())],
  [/^next sunday/i, () => nextSunday(new Date())],
  // monday/tuesday... (upcoming)
  [/^monday/i, () => nextMonday(new Date())],
  [/^tuesday/i, () => nextTuesday(new Date())],
  [/^wednesday/i, () => nextWednesday(new Date())],
  [/^thursday/i, () => nextThursday(new Date())],
  [/^friday/i, () => nextFriday(new Date())],
  [/^saturday/i, () => nextSaturday(new Date())],
  [/^sunday/i, () => nextSunday(new Date())],
  // this weekend
  [/^this weekend/i, () => nextSaturday(new Date())],
  // in X weeks
  [/^in (\d+) weeks?/i, (m) => addWeeks(new Date(), parseInt(m[1]))],
  // next month
  [/^next month/i, () => addMonths(new Date(), 1)],
  // in X months
  [/^in (\d+) months?/i, (m) => addMonths(new Date(), parseInt(m[1]))],
];

/**
 * Validates time components (hours and minutes)
 */
function isValidTime(hours: number, minutes: number = 0): boolean {
  return (
    Number.isInteger(hours) && Number.isInteger(minutes) && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59
  );
}

// Time patterns with validation
const timePatterns: [RegExp, (match: RegExpMatchArray, date: Date) => Date][] = [
  // HH:MM - with validation
  [
    /(\d{1,2}):(\d{2})/,
    (m, date) => {
      const hours = parseInt(m[1]);
      const minutes = parseInt(m[2]);

      if (!isValidTime(hours, minutes)) {
        console.warn(`Invalid time: ${hours}:${minutes}, skipping`);
        return date;
      }

      return setMinutes(setHours(date, hours), minutes);
    },
  ],
  // HHam/pm - with validation
  [
    /(\d{1,2})(am|pm)/i,
    (m, date) => {
      let hour = parseInt(m[1]);

      // Validate input hour (1-12 for am/pm format)
      if (hour < 1 || hour > 12) {
        console.warn(`Invalid hour for am/pm: ${hour}, skipping`);
        return date;
      }

      if (m[2].toLowerCase() === 'pm' && hour !== 12) hour += 12;
      if (m[2].toLowerCase() === 'am' && hour === 12) hour = 0;

      if (!isValidTime(hour)) {
        console.warn(`Invalid converted hour: ${hour}, skipping`);
        return date;
      }

      return setHours(date, hour);
    },
  ],
  // 上午/下午 X点 - with validation
  [
    /(上午|早上)(\d{1,2})点/,
    (m, date) => {
      const hour = parseInt(m[2]);

      if (!isValidTime(hour)) {
        console.warn(`Invalid hour for morning: ${hour}, skipping`);
        return date;
      }

      return setHours(date, hour);
    },
  ],
  [
    /(下午|晚上)(\d{1,2})点/,
    (m, date) => {
      let hour = parseInt(m[2]);

      if (hour < 1 || hour > 12) {
        console.warn(`Invalid hour for afternoon/evening: ${hour}, skipping`);
        return date;
      }

      if (hour !== 12) hour += 12;

      if (!isValidTime(hour)) {
        console.warn(`Invalid converted hour: ${hour}, skipping`);
        return date;
      }

      return setHours(date, hour);
    },
  ],
  // X点 - with validation
  [
    /(\d{1,2})点/,
    (m, date) => {
      const hour = parseInt(m[1]);

      if (!isValidTime(hour)) {
        console.warn(`Invalid hour: ${hour}, skipping`);
        return date;
      }

      return setHours(date, hour);
    },
  ],
];

// Date format patterns (MM/DD, MM-DD, etc.)
const dateFormatPatterns = ['MM/dd', 'MM-dd', 'M/d', 'M-d', 'yyyy/MM/dd', 'yyyy-MM-dd', 'MM月dd日', 'M月d日'];

/**
 * Parse natural language date from text
 * @param text - Input text that may contain a date expression
 * @returns Parsed date and remaining text
 */
export function parseNaturalDate(text: string): ParsedDate {
  const trimmedText = text.trim();

  // Try Chinese patterns first
  for (const [pattern, handler] of chinesePatterns) {
    const match = trimmedText.match(pattern);
    if (match) {
      const date = handler(match);
      const remainingText = trimmedText.slice(match[0].length).trim();
      return { date: applyTime(date, remainingText), remainingText: removeTimeText(remainingText) };
    }
  }

  // Try English patterns
  for (const [pattern, handler] of englishPatterns) {
    const match = trimmedText.match(pattern);
    if (match) {
      const date = handler(match);
      const remainingText = trimmedText.slice(match[0].length).trim();
      return { date: applyTime(date, remainingText), remainingText: removeTimeText(remainingText) };
    }
  }

  // Try date format patterns
  for (const format of dateFormatPatterns) {
    // Try to match at the beginning of the text
    const words = trimmedText.split(/\s+/);
    for (let i = 1; i <= Math.min(3, words.length); i++) {
      const potentialDate = words.slice(0, i).join(' ');
      try {
        const parsed = parse(potentialDate, format, new Date(), { locale: zhCN });
        if (isValid(parsed)) {
          const remainingText = words.slice(i).join(' ');
          return { date: applyTime(parsed, remainingText), remainingText: removeTimeText(remainingText) };
        }
      } catch {
        // Continue to next format
      }
    }
  }

  return { date: null, remainingText: text };
}

function applyTime(date: Date, text: string): Date {
  for (const [pattern, handler] of timePatterns) {
    const match = text.match(pattern);
    if (match) {
      return handler(match, date);
    }
  }
  return date;
}

function removeTimeText(text: string): string {
  let result = text;
  for (const [pattern] of timePatterns) {
    result = result.replace(pattern, '').trim();
  }
  return result;
}

/**
 * Extract date expression and task title from input
 * @param input - Full input text
 * @returns Object with parsed date and cleaned task title
 */
export function extractDateFromInput(input: string): { date: Date | null; title: string } {
  // Check if text starts with date expression
  const { date, remainingText } = parseNaturalDate(input);

  if (date) {
    return { date, title: remainingText || input };
  }

  // Check if text ends with date expression
  const words = input.split(/\s+/);
  for (let i = words.length - 1; i >= Math.max(0, words.length - 3); i--) {
    const potentialDate = words.slice(i).join(' ');
    const { date: endDate } = parseNaturalDate(potentialDate);
    if (endDate) {
      return { date: endDate, title: words.slice(0, i).join(' ') };
    }
  }

  return { date: null, title: input };
}

export default {
  parseNaturalDate,
  extractDateFromInput,
};

/**
 * Date Formatting Utilities
 *
 * Centralized date formatting functions to reduce repetitive date-fns imports
 * and ensure consistent date formatting across the application.
 */

import { format, parseISO, isToday, isTomorrow, isPast, isValid } from 'date-fns';
import { zhCN, enUS } from 'date-fns/locale';
import { DATE_FORMATS } from '../constants/config';

/**
 * Get the appropriate locale based on language
 */
function getLocale(language?: 'en' | 'zh') {
  return language === 'zh' ? zhCN : enUS;
}

/**
 * Safely parse a date from string or Date object
 */
function safeParseDate(date: Date | string): Date {
  if (typeof date === 'string') {
    return parseISO(date);
  }
  return date;
}

/**
 * Format a date in short format (e.g., "Jan 5")
 *
 * @param date - Date to format (Date object or ISO string)
 * @param language - Optional language for locale
 * @returns Formatted date string
 *
 * @example
 * formatShortDate('2025-01-05') // "Jan 5"
 * formatShortDate(new Date()) // "Dec 21"
 */
export function formatShortDate(date: Date | string, language?: 'en' | 'zh'): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid date';
  }
  return format(dateObj, DATE_FORMATS.SHORT, { locale: getLocale(language) });
}

/**
 * Format a date in long format (e.g., "Monday, January 5")
 *
 * @param date - Date to format (Date object or ISO string)
 * @param language - Optional language for locale
 * @returns Formatted date string
 *
 * @example
 * formatLongDate('2025-01-05') // "Monday, January 5"
 */
export function formatLongDate(date: Date | string, language?: 'en' | 'zh'): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid date';
  }
  return format(dateObj, DATE_FORMATS.LONG, { locale: getLocale(language) });
}

/**
 * Format a date in ISO format (e.g., "2025-01-05")
 *
 * @param date - Date to format (Date object or ISO string)
 * @returns ISO formatted date string
 *
 * @example
 * formatISO('2025-01-05T10:30:00Z') // "2025-01-05"
 */
export function formatISODate(date: Date | string): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid date';
  }
  return format(dateObj, DATE_FORMATS.ISO);
}

/**
 * Format a time (e.g., "3:30 PM")
 *
 * @param date - Date to format (Date object or ISO string)
 * @returns Formatted time string
 *
 * @example
 * formatTime('2025-01-05T15:30:00Z') // "3:30 PM"
 */
export function formatTime(date: Date | string): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid time';
  }
  return format(dateObj, DATE_FORMATS.TIME);
}

/**
 * Format a full date and time (e.g., "Jan 5, 2025 3:30 PM")
 *
 * @param date - Date to format (Date object or ISO string)
 * @param language - Optional language for locale
 * @returns Formatted date and time string
 *
 * @example
 * formatFullDateTime('2025-01-05T15:30:00Z') // "Jan 5, 2025 3:30 PM"
 */
export function formatFullDateTime(date: Date | string, language?: 'en' | 'zh'): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid date';
  }
  return format(dateObj, DATE_FORMATS.FULL, { locale: getLocale(language) });
}

/**
 * Format a date relative to today (e.g., "Today", "Tomorrow", "Jan 5")
 *
 * @param date - Date to format (Date object or ISO string)
 * @param language - Language for locale ('en' or 'zh')
 * @returns Relative date string
 *
 * @example
 * formatRelativeDate(new Date()) // "Today" or "今天"
 * formatRelativeDate(tomorrowDate) // "Tomorrow" or "明天"
 * formatRelativeDate('2025-01-05') // "Jan 5"
 */
export function formatRelativeDate(date: Date | string, language: 'en' | 'zh' = 'en'): string {
  const dateObj = safeParseDate(date);

  if (!isValid(dateObj)) {
    return 'Invalid date';
  }

  if (isToday(dateObj)) {
    return language === 'zh' ? '今天' : 'Today';
  }

  if (isTomorrow(dateObj)) {
    return language === 'zh' ? '明天' : 'Tomorrow';
  }

  if (isPast(dateObj)) {
    const formattedDate = formatShortDate(dateObj, language);
    return language === 'zh' ? `${formattedDate} (已过期)` : `${formattedDate} (overdue)`;
  }

  return formatShortDate(dateObj, language);
}

/**
 * Format a date for display with day of week (e.g., "Monday, Jan 5")
 *
 * @param date - Date to format (Date object or ISO string)
 * @param language - Optional language for locale
 * @returns Formatted date string with day of week
 *
 * @example
 * formatWithDayOfWeek('2025-01-05') // "Monday, Jan 5"
 */
export function formatWithDayOfWeek(date: Date | string, language?: 'en' | 'zh'): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid date';
  }
  return format(dateObj, 'EEEE, MMM d', { locale: getLocale(language) });
}

/**
 * Format a date for grouping (e.g., "2025-01-05")
 * Used for grouping tasks by date
 *
 * @param date - Date to format (Date object or ISO string)
 * @returns ISO formatted date string for grouping
 *
 * @example
 * formatForGrouping('2025-01-05T15:30:00Z') // "2025-01-05"
 */
export function formatForGrouping(date: Date | string): string {
  return formatISODate(date);
}

/**
 * Format a date for display in lists (e.g., "EEEE, MMMM d, yyyy")
 * Used in LogbookView and similar
 *
 * @param date - Date to format (Date object or ISO string)
 * @param language - Optional language for locale
 * @returns Formatted date string
 *
 * @example
 * formatForList('2025-01-05') // "Monday, January 5, 2025"
 */
export function formatForList(date: Date | string, language?: 'en' | 'zh'): string {
  const dateObj = safeParseDate(date);
  if (!isValid(dateObj)) {
    return 'Invalid date';
  }
  return format(dateObj, 'EEEE, MMMM d, yyyy', { locale: getLocale(language) });
}

/**
 * Format current date for display (e.g., "Saturday, December 21")
 * Commonly used in view headers
 *
 * @param language - Optional language for locale
 * @returns Formatted current date string
 *
 * @example
 * formatCurrentDate() // "Saturday, December 21"
 */
export function formatCurrentDate(language?: 'en' | 'zh'): string {
  return format(new Date(), 'EEEE, MMMM d', { locale: getLocale(language) });
}

/**
 * Check if a date string or Date is valid
 *
 * @param date - Date to validate
 * @returns true if valid, false otherwise
 */
export function isValidDate(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  const dateObj = safeParseDate(date);
  return isValid(dateObj);
}

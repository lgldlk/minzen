import { ValidationError } from './taskValidation';

/**
 * Validates time components (hours and minutes)
 * @param hours - Hour value (0-23)
 * @param minutes - Minute value (0-59)
 * @returns true if valid, false otherwise
 */
export function validateTimeComponents(hours: number, minutes: number): boolean {
  return (
    Number.isInteger(hours) && Number.isInteger(minutes) && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59
  );
}

/**
 * Validates a date string in ISO 8601 format
 * @param dateString - Date string to validate
 * @throws {ValidationError} if the date is invalid
 */
export function validateISODate(dateString: string): void {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new ValidationError('Invalid date format', 'date');
  }

  // Check if the date string is in ISO format
  const isoRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;
  if (!isoRegex.test(dateString)) {
    throw new ValidationError('Date must be in ISO 8601 format', 'date');
  }
}

/**
 * Validates that a date is not in the past
 * @param dateString - Date string to validate
 * @param allowToday - Whether to allow today's date (default: true)
 * @throws {ValidationError} if the date is in the past
 */
export function validateFutureDate(dateString: string, allowToday = true): void {
  const date = new Date(dateString);
  const now = new Date();

  if (allowToday) {
    // Set time to start of day for comparison
    now.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
  }

  if (date < now) {
    throw new ValidationError('Date cannot be in the past', 'date');
  }
}

/**
 * Validates a time string in HH:MM format
 * @param timeString - Time string to validate (e.g., "14:30")
 * @throws {ValidationError} if the time is invalid
 */
export function validateTimeString(timeString: string): void {
  const timeRegex = /^([01]?\d|2[0-3]):([0-5]\d)$/;
  const match = timeString.match(timeRegex);

  if (!match) {
    throw new ValidationError('Invalid time format (expected HH:MM)', 'time');
  }

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  if (!validateTimeComponents(hours, minutes)) {
    throw new ValidationError('Invalid time values', 'time');
  }
}

/**
 * Validates a date range
 * @param startDate - Start date string
 * @param endDate - End date string
 * @throws {ValidationError} if the range is invalid
 */
export function validateDateRange(startDate: string, endDate: string): void {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime())) {
    throw new ValidationError('Invalid start date', 'startDate');
  }

  if (isNaN(end.getTime())) {
    throw new ValidationError('Invalid end date', 'endDate');
  }

  if (start > end) {
    throw new ValidationError('Start date must be before end date', 'dateRange');
  }
}

/**
 * Parses and validates a time string, returning hours and minutes
 * @param timeString - Time string in HH:MM format
 * @returns Object with hours and minutes, or null if invalid
 */
export function parseTime(timeString: string): { hours: number; minutes: number } | null {
  const timeRegex = /^([01]?\d|2[0-3]):([0-5]\d)$/;
  const match = timeString.match(timeRegex);

  if (!match) {
    return null;
  }

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  if (!validateTimeComponents(hours, minutes)) {
    return null;
  }

  return { hours, minutes };
}

/**
 * Checks if a date is today
 * @param date - Date to check
 * @returns true if the date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Checks if a date is in the future
 * @param date - Date to check
 * @returns true if the date is in the future
 */
export function isFutureDate(date: Date): boolean {
  return date > new Date();
}

/**
 * Checks if a date is in the past
 * @param date - Date to check
 * @returns true if the date is in the past
 */
export function isPastDate(date: Date): boolean {
  return date < new Date();
}

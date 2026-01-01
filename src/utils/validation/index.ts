/**
 * Validation utilities index
 *
 * Exports all validation functions and classes for easy importing
 */

// Task validation
export {
  ValidationError,
  validateTask,
  validateProject,
  validateArea,
  validateTag,
  validateNonEmptyString,
  validateDate,
  validateRange,
} from './taskValidation';

// Date validation
export {
  validateTimeComponents,
  validateISODate,
  validateFutureDate,
  validateTimeString,
  validateDateRange,
  parseTime,
  isToday,
  isFutureDate,
  isPastDate,
} from './dateValidation';

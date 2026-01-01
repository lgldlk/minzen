// Core data types for Minzen

export type TaskStatus = 'inbox' | 'today' | 'upcoming' | 'anytime' | 'someday';

export interface Task {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  status: TaskStatus;
  projectId?: string;
  areaId?: string;
  dueDate?: string; // ISO 8601 format
  reminderTime?: string; // ISO 8601 format
  position: number;
  createdAt: string;
  completedAt?: string;
  tags?: Tag[];
  checklistItems?: ChecklistItem[];
}

export interface Project {
  id: string;
  title: string;
  areaId?: string;
  notes?: string;
  completed: boolean;
  position: number;
  createdAt: string;
  tasks?: Task[];
}

export interface Area {
  id: string;
  title: string;
  position: number;
  createdAt: string;
  projects?: Project[];
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

export interface ChecklistItem {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  position: number;
}

export type Language = 'en' | 'zh';
export type Theme = 'light' | 'dark' | 'auto';

export interface ThemeCustomization {
  accentColor?: string; // Hex color for primary accent
  fontSize?: 'small' | 'medium' | 'large';
  density?: 'compact' | 'comfortable' | 'spacious';
}

export interface UserPreferences {
  language: Language;
  theme: Theme;
  themeCustomization?: ThemeCustomization;
  lastVisitedView: string;
  windowPosition?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Utility types for type-safe object manipulation
/**
 * Generic type for objects with unknown structure
 * Used for JSON parsing and external data validation
 */
export type UnknownRecord = Record<string, unknown>;

/**
 * Type for items that have an id property
 */
export interface Identifiable {
  id: string;
}

/**
 * Type for items that can be dragged and dropped
 */
export interface DraggableItem extends Identifiable {
  position?: number;
}

/**
 * Generic filter value type for search filters
 */
export type FilterValue = string | number | boolean | Date | string[] | undefined;

/**
 * Type-safe event handler with unknown payload
 */
export type UnknownEventHandler = (event: unknown) => void;

/**
 * Type for validation result with partial data structure
 * Used when validating data that may be incomplete or malformed
 */
export interface PartialValidationResult {
  id?: string;
  [key: string]: unknown;
}

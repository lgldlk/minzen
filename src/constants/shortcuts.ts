/**
 * Keyboard shortcuts configuration
 * Defines all keyboard shortcuts used in the application
 */

export type ShortcutKey = string;
export type ShortcutAction = () => void;

export interface ShortcutDefinition {
  keys: string[];
  descriptionKey: string; // i18n key for description
  category: 'general' | 'navigation' | 'tasks' | 'editing';
  action?: ShortcutAction;
}

/**
 * Keyboard shortcut categories
 */
export const SHORTCUT_CATEGORIES = {
  GENERAL: 'general',
  NAVIGATION: 'navigation',
  TASKS: 'tasks',
  EDITING: 'editing',
} as const;

/**
 * Keyboard shortcuts map
 * Key format: 'Mod+K' where Mod is ⌘ on Mac and Ctrl on Windows/Linux
 */
export const KEYBOARD_SHORTCUTS: Record<string, ShortcutDefinition> = {
  // General shortcuts
  NEW_TASK: {
    keys: ['⌘', 'N'],
    descriptionKey: 'shortcuts.newTask',
    category: 'general',
  },
  SEARCH: {
    keys: ['⌘', 'K'],
    descriptionKey: 'shortcuts.search',
    category: 'general',
  },
  HELP: {
    keys: ['?'],
    descriptionKey: 'shortcuts.help',
    category: 'general',
  },
  ESCAPE: {
    keys: ['ESC'],
    descriptionKey: 'shortcuts.escape',
    category: 'general',
  },
  SETTINGS: {
    keys: ['⌘', ','],
    descriptionKey: 'shortcuts.settings',
    category: 'general',
  },

  // Navigation shortcuts
  INBOX_VIEW: {
    keys: ['⌘', '1'],
    descriptionKey: 'shortcuts.inboxView',
    category: 'navigation',
  },
  TODAY_VIEW: {
    keys: ['⌘', '2'],
    descriptionKey: 'shortcuts.todayView',
    category: 'navigation',
  },
  UPCOMING_VIEW: {
    keys: ['⌘', '3'],
    descriptionKey: 'shortcuts.upcomingView',
    category: 'navigation',
  },
  ANYTIME_VIEW: {
    keys: ['⌘', '4'],
    descriptionKey: 'shortcuts.anytimeView',
    category: 'navigation',
  },
  SOMEDAY_VIEW: {
    keys: ['⌘', '5'],
    descriptionKey: 'shortcuts.somedayView',
    category: 'navigation',
  },
  LOGBOOK_VIEW: {
    keys: ['⌘', '6'],
    descriptionKey: 'shortcuts.logbookView',
    category: 'navigation',
  },

  // Task operations
  TOGGLE_COMPLETE: {
    keys: ['⌘', 'Enter'],
    descriptionKey: 'shortcuts.toggleComplete',
    category: 'tasks',
  },
  DELETE_TASK: {
    keys: ['⌘', 'Backspace'],
    descriptionKey: 'shortcuts.deleteTask',
    category: 'tasks',
  },
  EDIT_TASK: {
    keys: ['Enter'],
    descriptionKey: 'shortcuts.editTask',
    category: 'tasks',
  },
  MULTI_SELECT: {
    keys: ['Shift', 'Click'],
    descriptionKey: 'shortcuts.multiSelect',
    category: 'tasks',
  },

  // Editing shortcuts
  UNDO: {
    keys: ['⌘', 'Z'],
    descriptionKey: 'shortcuts.undo',
    category: 'editing',
  },
  REDO: {
    keys: ['⌘', '⇧', 'Z'],
    descriptionKey: 'shortcuts.redo',
    category: 'editing',
  },
  SAVE: {
    keys: ['⌘', 'S'],
    descriptionKey: 'shortcuts.save',
    category: 'editing',
  },
};

/**
 * Group shortcuts by category
 */
export function getShortcutsByCategory(category: string): ShortcutDefinition[] {
  return Object.values(KEYBOARD_SHORTCUTS).filter((shortcut) => shortcut.category === category);
}

/**
 * Get all shortcut categories
 */
export function getAllCategories(): string[] {
  return Object.values(SHORTCUT_CATEGORIES);
}

/**
 * Convert keyboard shortcuts to display format
 * Handles Mac/Windows differences (Cmd vs Ctrl)
 */
export function formatShortcutKeys(keys: string[]): string[] {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  return keys.map((key) => {
    if (key === '⌘' && !isMac) {
      return 'Ctrl';
    }
    return key;
  });
}

/**
 * Convert shortcut keys to event matcher format
 * For use with keyboard event handlers
 */
export function keysToEventFormat(keys: string[]): {
  key?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
} {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Dynamic shortcut configuration object
  const result: any = {};
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  keys.forEach((key) => {
    const lowerKey = key.toLowerCase();
    if (key === '⌘' || lowerKey === 'cmd' || lowerKey === 'command') {
      if (isMac) {
        result.metaKey = true;
      } else {
        result.ctrlKey = true;
      }
    } else if (lowerKey === 'ctrl' || lowerKey === 'control') {
      result.ctrlKey = true;
    } else if (key === '⇧' || lowerKey === 'shift') {
      result.shiftKey = true;
    } else if (lowerKey === 'alt' || lowerKey === 'option') {
      result.altKey = true;
    } else if (lowerKey === 'esc' || lowerKey === 'escape') {
      result.key = 'Escape';
    } else if (lowerKey === 'enter' || lowerKey === 'return') {
      result.key = 'Enter';
    } else if (lowerKey === 'backspace') {
      result.key = 'Backspace';
    } else {
      result.key = key;
    }
  });

  return result;
}

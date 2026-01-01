import { useEffect, useCallback, useMemo, useRef } from 'react';
import { keysToEventFormat } from '../constants/shortcuts';

/**
 * Keyboard Shortcut Configuration
 * Defines a single keyboard shortcut with its key, modifiers, and handler
 */
export interface ShortcutConfig {
  key: string;
  ctrlOrCmd?: boolean; // Cmd on Mac, Ctrl on Windows/Linux
  shift?: boolean; // Shift key
  alt?: boolean; // Alt/Option key
  handler: (event: KeyboardEvent) => void;
  description?: string;
  preventDefault?: boolean;
  enabled?: boolean;
}

/**
 * Advanced shortcut configuration using keys array
 */
export interface AdvancedShortcutConfig {
  keys: string[];
  action: () => void;
  enabled?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

/**
 * Check if keyboard event matches the shortcut definition
 */
function matchesShortcut(event: KeyboardEvent, shortcutKeys: string[]): boolean {
  const expected = keysToEventFormat(shortcutKeys);

  // Check modifier keys
  if (expected.ctrlKey !== undefined && event.ctrlKey !== expected.ctrlKey) {
    return false;
  }
  if (expected.metaKey !== undefined && event.metaKey !== expected.metaKey) {
    return false;
  }
  if (expected.shiftKey !== undefined && event.shiftKey !== expected.shiftKey) {
    return false;
  }
  if (expected.altKey !== undefined && event.altKey !== expected.altKey) {
    return false;
  }

  // Check the main key
  if (expected.key !== undefined) {
    // Case-insensitive comparison for letters
    const eventKey = event.key.toLowerCase();
    const expectedKey = expected.key.toLowerCase();
    if (eventKey !== expectedKey) {
      return false;
    }
  }

  return true;
}

/**
 * Check if the event target is an input element
 */
function isInputElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  const isContentEditable = target.isContentEditable;

  return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || isContentEditable;
}

/**
 * Global Keyboard Shortcuts Hook
 *
 * Provides centralized keyboard shortcut management for the application.
 * Automatically handles modifier key detection (Cmd vs Ctrl) and
 * prevents shortcuts from triggering when typing in input fields.
 *
 * @example
 * ```tsx
 * useKeyboardShortcuts([
 *   { key: 'n', ctrlOrCmd: true, handler: () => setQuickEntryOpen(true) },
 *   { key: 'Escape', handler: () => closeModal() }
 * ])
 * ```
 */
export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  const shortcutsRef = useRef(shortcuts);

  // Update ref when shortcuts change
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in input fields or editable content
    if (isInputElement(event.target)) {
      return;
    }

    // Check each shortcut configuration
    for (const shortcut of shortcutsRef.current) {
      if (shortcut.enabled === false) {
        continue;
      }

      const isMod = event.metaKey || event.ctrlKey;

      // Match key (case-insensitive for letter keys)
      const eventKey = shortcut.key.length === 1 ? event.key.toLowerCase() : event.key;
      const shortcutKey = shortcut.key.length === 1 ? shortcut.key.toLowerCase() : shortcut.key;
      const keyMatches = eventKey === shortcutKey;

      // Match modifier requirements
      const ctrlOrCmdMatches = shortcut.ctrlOrCmd === undefined || shortcut.ctrlOrCmd === isMod;
      const shiftMatches = shortcut.shift === undefined || shortcut.shift === event.shiftKey;
      const altMatches = shortcut.alt === undefined || shortcut.alt === event.altKey;

      if (keyMatches && ctrlOrCmdMatches && shiftMatches && altMatches) {
        if (shortcut.preventDefault !== false) {
          event.preventDefault();
        }
        shortcut.handler(event);
        break; // Only trigger first matching shortcut
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Advanced keyboard shortcuts hook with array-based key definitions
 *
 * @param shortcuts - Map of shortcut configurations
 * @param options - Global options for all shortcuts
 *
 * @example
 * ```tsx
 * useAdvancedShortcuts({
 *   'new-task': {
 *     keys: ['⌘', 'N'],
 *     action: () => createNewTask(),
 *   },
 *   'search': {
 *     keys: ['⌘', 'K'],
 *     action: () => openSearch(),
 *     preventDefault: true,
 *   },
 * });
 * ```
 */
export function useAdvancedShortcuts(
  shortcuts: Record<string, AdvancedShortcutConfig>,
  options: {
    enableInInputs?: boolean;
    global?: boolean;
  } = {}
) {
  const { enableInInputs = false, global = true } = options;
  const shortcutsRef = useRef(shortcuts);

  // Update ref when shortcuts change
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Skip if typing in an input element (unless explicitly enabled)
      if (!enableInInputs && isInputElement(event.target)) {
        return;
      }

      // Check each shortcut
      for (const config of Object.values(shortcutsRef.current)) {
        if (config.enabled === false) {
          continue;
        }

        if (matchesShortcut(event, config.keys)) {
          if (config.preventDefault !== false) {
            event.preventDefault();
          }
          if (config.stopPropagation) {
            event.stopPropagation();
          }

          config.action();
          return;
        }
      }
    },
    [enableInInputs]
  );

  useEffect(() => {
    if (!global) {
      return;
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, global]);

  return {
    handleKeyDown,
  };
}

/**
 * Hook for registering a single keyboard shortcut
 *
 * @param keys - Array of keys for the shortcut
 * @param action - Callback to execute when shortcut is triggered
 * @param options - Shortcut options
 *
 * @example
 * ```tsx
 * useKeyboardShortcut(['⌘', 'K'], () => {
 *   openSearch();
 * }, { enabled: isSearchEnabled });
 * ```
 */
export function useKeyboardShortcut(
  keys: string[],
  action: () => void,
  options: {
    enabled?: boolean;
    preventDefault?: boolean;
    stopPropagation?: boolean;
    enableInInputs?: boolean;
  } = {}
) {
  const { enabled = true, preventDefault = true, stopPropagation = false, enableInInputs = false } = options;

  useAdvancedShortcuts(
    {
      shortcut: {
        keys,
        action,
        enabled,
        preventDefault,
        stopPropagation,
      },
    },
    { enableInInputs }
  );
}

/**
 * Application-Specific Shortcuts Hook
 *
 * Pre-configured hook for Minzen's global shortcuts.
 * Provides type-safe handlers for common application actions.
 */
export interface AppShortcutHandlers {
  onNewTask?: () => void;
  onSearch?: () => void;
  onSettings?: () => void;
  onEscape?: () => void;
  onShowHelp?: () => void;
  onViewChange?: (viewIndex: number) => void;
  onFocusMode?: () => void;
}

export function useAppShortcuts(handlers: AppShortcutHandlers) {
  const shortcuts: ShortcutConfig[] = useMemo(() => {
    const shortcutList: ShortcutConfig[] = [];

    // Cmd/Ctrl + N - New task
    if (handlers.onNewTask) {
      shortcutList.push({
        key: 'n',
        ctrlOrCmd: true,
        handler: handlers.onNewTask,
        description: 'Create new task',
      });
    }

    // Cmd/Ctrl + K - Search
    if (handlers.onSearch) {
      shortcutList.push({
        key: 'k',
        ctrlOrCmd: true,
        handler: handlers.onSearch,
        description: 'Open search',
      });
    }

    // Cmd/Ctrl + , - Settings
    if (handlers.onSettings) {
      shortcutList.push({
        key: ',',
        ctrlOrCmd: true,
        handler: handlers.onSettings,
        description: 'Open settings',
      });
    }

    // Escape - Close modals/clear selection
    if (handlers.onEscape) {
      shortcutList.push({
        key: 'Escape',
        handler: handlers.onEscape,
        description: 'Close modal or clear selection',
      });
    }

    // ? - Show shortcuts help
    if (handlers.onShowHelp) {
      shortcutList.push({
        key: '?',
        shift: true,
        handler: handlers.onShowHelp,
        description: 'Show keyboard shortcuts',
      });
    }

    // Cmd/Ctrl + 1-5 - Switch views
    if (handlers.onViewChange) {
      ['1', '2', '3', '4', '5'].forEach((key, index) => {
        shortcutList.push({
          key,
          ctrlOrCmd: true,
          handler: () => handlers.onViewChange?.(index),
          description: `Switch to view ${index + 1}`,
        });
      });
    }

    // Cmd/Ctrl + Shift + F - Focus Mode
    if (handlers.onFocusMode) {
      shortcutList.push({
        key: 'f',
        ctrlOrCmd: true,
        shift: true,
        handler: handlers.onFocusMode,
        description: 'Enter Focus Mode',
      });
    }

    return shortcutList;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    handlers.onNewTask,
    handlers.onSearch,
    handlers.onSettings,
    handlers.onEscape,
    handlers.onShowHelp,
    handlers.onViewChange,
    handlers.onFocusMode,
  ]);

  useKeyboardShortcuts(shortcuts);
}

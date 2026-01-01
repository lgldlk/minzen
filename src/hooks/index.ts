/**
 * Custom Hooks Module
 *
 * Centralized exports for all reusable hooks in Minzen.
 * These hooks encapsulate common patterns and logic for better code organization.
 */

// Keyboard shortcuts
export {
  useKeyboardShortcuts,
  useAppShortcuts,
  type ShortcutConfig,
  type AppShortcutHandlers,
} from './useKeyboardShortcuts';

// Persistence
export {
  usePersistence,
  useAutoSave,
  type PersistenceStatus,
  type UsePersistenceOptions,
  type UsePersistenceResult,
  type UseAutoSaveOptions,
} from './usePersistence';

// Task selection
export {
  useTaskSelection,
  useRangeSelection,
  type UseTaskSelectionResult,
  type UseRangeSelectionResult,
} from './useTaskSelection';

// Drag and drop
export {
  useDragAndDrop,
  useCrossViewDragAndDrop,
  type DragAndDropConfig,
  type UseDragAndDropResult,
  type CrossViewHandlers,
  type UseCrossViewDragAndDropResult,
} from './useDragAndDrop';

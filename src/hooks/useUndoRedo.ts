import { useEffect } from 'react';
import { useTaskStore } from '../store';

/**
 * Custom hook for undo/redo functionality with keyboard shortcuts
 *
 * Provides undo/redo operations and state, along with automatic
 * keyboard shortcut handling (Cmd+Z / Ctrl+Z and Cmd+Shift+Z / Ctrl+Shift+Z)
 *
 * @returns Object containing undo/redo functions and state
 */
export function useUndoRedo() {
  const { undo, redo, pastStates, futureStates } = useTaskStore.temporal.getState();

  const canUndo = pastStates.length > 0;
  const canRedo = futureStates.length > 0;

  // Keyboard shortcuts: Cmd+Z / Ctrl+Z and Cmd+Shift+Z / Ctrl+Shift+Z
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) {
          undo();
        }
      } else if (modifier && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        if (canRedo) {
          redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  return { undo, redo, canUndo, canRedo };
}

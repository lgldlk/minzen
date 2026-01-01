import { useState, useCallback } from 'react';

/**
 * Task Selection Hook
 *
 * Manages multi-select functionality for tasks.
 * Supports individual selection, select all, and clear operations.
 *
 * @example
 * ```tsx
 * const { selectedIds, toggleSelect, selectAll, clear, isSelected } = useTaskSelection()
 *
 * // Toggle individual task
 * <Checkbox onChange={() => toggleSelect(task.id)} checked={isSelected(task.id)} />
 *
 * // Select all visible tasks
 * <Button onClick={() => selectAll(allTaskIds)}>Select All</Button>
 *
 * // Clear selection
 * <Button onClick={clear}>Clear</Button>
 * ```
 */
export interface UseTaskSelectionResult {
  /** Set of currently selected task IDs */
  selectedIds: Set<string>;

  /** Toggle selection state of a single task */
  toggleSelect: (taskId: string) => void;

  /** Select all tasks from the provided list */
  selectAll: (taskIds: string[]) => void;

  /** Clear all selections */
  clear: () => void;

  /** Check if a task is selected */
  isSelected: (taskId: string) => boolean;

  /** Number of selected tasks */
  count: number;

  /** Whether any tasks are selected */
  hasSelection: boolean;
}

export function useTaskSelection(): UseTaskSelectionResult {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = useCallback((taskId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback((taskIds: string[]) => {
    setSelectedIds(new Set(taskIds));
  }, []);

  const clear = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isSelected = useCallback(
    (taskId: string): boolean => {
      return selectedIds.has(taskId);
    },
    [selectedIds]
  );

  return {
    selectedIds,
    toggleSelect,
    selectAll,
    clear,
    isSelected,
    count: selectedIds.size,
    hasSelection: selectedIds.size > 0,
  };
}

/**
 * Range Selection Hook
 *
 * Extends basic selection with shift-click range selection support.
 * Useful for lists where users can select multiple items by holding Shift.
 *
 * @example
 * ```tsx
 * const selection = useRangeSelection(allTaskIds)
 *
 * <TaskItem
 *   onClick={(e) => selection.handleClick(task.id, e.shiftKey)}
 *   selected={selection.isSelected(task.id)}
 * />
 * ```
 */
export interface UseRangeSelectionResult extends UseTaskSelectionResult {
  /** Handle click with shift-key support for range selection */
  handleClick: (taskId: string, shiftKey: boolean) => void;
}

export function useRangeSelection(allTaskIds: string[]): UseRangeSelectionResult {
  const baseSelection = useTaskSelection();
  const [lastSelectedId, setLastSelectedId] = useState<string | null>(null);

  const handleClick = useCallback(
    (taskId: string, shiftKey: boolean) => {
      if (!shiftKey || !lastSelectedId) {
        // Normal click - toggle single item
        baseSelection.toggleSelect(taskId);
        setLastSelectedId(taskId);
        return;
      }

      // Shift-click - select range
      const lastIndex = allTaskIds.indexOf(lastSelectedId);
      const currentIndex = allTaskIds.indexOf(taskId);

      if (lastIndex === -1 || currentIndex === -1) {
        // Fallback to normal selection if indices not found
        baseSelection.toggleSelect(taskId);
        setLastSelectedId(taskId);
        return;
      }

      // Select all items in range
      const start = Math.min(lastIndex, currentIndex);
      const end = Math.max(lastIndex, currentIndex);
      const rangeIds = allTaskIds.slice(start, end + 1);

      baseSelection.selectAll(rangeIds);
      setLastSelectedId(taskId);
    },
    [allTaskIds, lastSelectedId, baseSelection]
  );

  return {
    ...baseSelection,
    handleClick,
  };
}

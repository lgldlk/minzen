import { useSensor, useSensors, PointerSensor, KeyboardSensor, DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useCallback } from 'react';

/**
 * Drag and Drop Configuration
 */
export interface DragAndDropConfig {
  /** Activation constraint - minimum distance in pixels before drag starts (default: 8) */
  activationDistance?: number;
  /** Whether to enable keyboard dragging */
  enableKeyboard?: boolean;
}

/**
 * Drag and Drop Hook Result
 */
export interface UseDragAndDropResult {
  /** Sensors configuration for DndContext */
  sensors: ReturnType<typeof useSensors>;
  /** Handle drag end event with reordering logic */
  handleDragEnd: (
    event: DragEndEvent,
    items: Array<{ id: string; position: number }>,
    onReorder: (reorderedIds: string[]) => void
  ) => void;
}

/**
 * Drag and Drop Hook
 *
 * Provides pre-configured sensors and handlers for @dnd-kit integration.
 * Supports both pointer (mouse/touch) and keyboard dragging.
 *
 * @example
 * ```tsx
 * const { sensors, handleDragEnd } = useDragAndDrop({
 *   activationDistance: 8
 * })
 *
 * <DndContext
 *   sensors={sensors}
 *   onDragEnd={(e) => handleDragEnd(e, tasks, reorderTasks)}
 * >
 *   <SortableContext items={taskIds}>
 *     {tasks.map(task => <TaskItem key={task.id} task={task} />)}
 *   </SortableContext>
 * </DndContext>
 * ```
 */
export function useDragAndDrop(config: DragAndDropConfig = {}): UseDragAndDropResult {
  const { activationDistance = 8 } = config;

  // Configure sensors - always create both to satisfy React Hooks rules
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: activationDistance,
    },
  });

  const keyboardSensor = useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  });

  // Always call useSensors with both sensors to satisfy React Hooks rules
  const sensors = useSensors(pointerSensor, keyboardSensor);

  // Handle drag end with reordering logic
  const handleDragEnd = useCallback(
    (
      event: DragEndEvent,
      items: Array<{ id: string; position: number }>,
      onReorder: (reorderedIds: string[]) => void
    ) => {
      const { active, over } = event;

      if (!over || active.id === over.id) {
        return;
      }

      // Find indices
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      if (oldIndex === -1 || newIndex === -1) {
        return;
      }

      // Reorder items
      const reordered = [...items];
      const [movedItem] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, movedItem);

      // Call callback with new order
      onReorder(reordered.map((item) => item.id));
    },
    []
  );

  return {
    sensors,
    handleDragEnd,
  };
}

/**
 * Cross-View Drag and Drop Hook
 *
 * Extended version that supports dragging items between different views/lists.
 * Detects when items are dropped into different containers.
 *
 * @example
 * ```tsx
 * const { sensors, handleDragEnd } = useCrossViewDragAndDrop()
 *
 * <DndContext
 *   sensors={sensors}
 *   onDragEnd={(e) => handleDragEnd(e, {
 *     onSameView: (taskId, newIndex) => reorderTask(taskId, newIndex),
 *     onDifferentView: (taskId, targetView) => moveTaskToView(taskId, targetView)
 *   })}
 * >
 *   <Droppable id="inbox" data={{ view: 'inbox' }}>
 *     <TaskList tasks={inboxTasks} />
 *   </Droppable>
 *   <Droppable id="today" data={{ view: 'today' }}>
 *     <TaskList tasks={todayTasks} />
 *   </Droppable>
 * </DndContext>
 * ```
 */
/**
 * Data associated with a drop target
 */
export interface DropTargetData {
  type: 'view' | 'project' | 'area';
  view?: string;
  projectId?: string;
  areaId?: string;
}

export interface CrossViewHandlers {
  /** Called when item is reordered within the same view */
  onSameView?: (itemId: string, newIndex: number, items: Array<{ id: string }>) => void;
  /** Called when item is moved to a different view */
  onDifferentView?: (itemId: string, targetView: string, targetData: DropTargetData) => void;
  /** Called when item is dropped on a project/area */
  onAssignToContainer?: (itemId: string, containerId: string, containerType: 'project' | 'area') => void;
}

export interface UseCrossViewDragAndDropResult {
  sensors: ReturnType<typeof useSensors>;
  handleDragEnd: (event: DragEndEvent, handlers: CrossViewHandlers) => void;
}

export function useCrossViewDragAndDrop(config: DragAndDropConfig = {}): UseCrossViewDragAndDropResult {
  const { sensors } = useDragAndDrop(config);

  const handleDragEnd = useCallback((event: DragEndEvent, handlers: CrossViewHandlers) => {
    const { active, over } = event;

    if (!over) {
      return;
    }

    const activeData = active.data.current;
    const overData = over.data.current;

    // Check if dropped on a different view
    if (overData?.type === 'view' && overData.view !== activeData?.view) {
      handlers.onDifferentView?.(active.id as string, overData.view, overData as DropTargetData);
      return;
    }

    // Check if dropped on a project or area
    if (overData?.type === 'project' || overData?.type === 'area') {
      handlers.onAssignToContainer?.(active.id as string, over.id as string, overData.type);
      return;
    }

    // Same view reordering
    if (active.id !== over.id && activeData?.items) {
      const oldIndex = activeData.items.findIndex((item: { id: string }) => item.id === active.id);
      const newIndex = activeData.items.findIndex((item: { id: string }) => item.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        handlers.onSameView?.(active.id as string, newIndex, activeData.items);
      }
    }
  }, []);

  return {
    sensors,
    handleDragEnd,
  };
}

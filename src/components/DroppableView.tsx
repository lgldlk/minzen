import { useDroppable } from '@dnd-kit/core';
import { TaskStatus } from '../types';

/**
 * Droppable View Component
 *
 * Wraps view components to make them droppable targets for cross-view drag and drop.
 * Provides visual feedback when dragging tasks over different views.
 */
interface DroppableViewProps {
  id: string;
  status?: TaskStatus;
  children: React.ReactNode;
}

export const DroppableView: React.FC<DroppableViewProps> = ({ id, status, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: {
      type: 'view',
      view: status || id, // Use id (e.g., "project-123") if status is not provided
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 flex flex-col transition-all ${
        isOver ? 'bg-stone-100/50 ring-2 ring-nobel-gold ring-inset' : ''
      }`}
    >
      {children}
    </div>
  );
};

export default DroppableView;

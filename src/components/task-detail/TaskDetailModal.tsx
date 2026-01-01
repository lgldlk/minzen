/**
 * Task Detail Modal
 *
 * Main modal wrapper that orchestrates task editing.
 * Delegates rendering to sub-components.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useTaskStore } from '../../store';
import { Task, TaskStatus, Tag, ChecklistItem } from '../../types';
import TaskDetailHeader from './TaskDetailHeader';
import TaskDetailBody from './TaskDetailBody';
import TaskDetailFooter from './TaskDetailFooter';

interface TaskDetailModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, isOpen, onClose }) => {
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes || '');
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [dueDate, setDueDate] = useState<string>(task.dueDate ? task.dueDate.split('T')[0] : '');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedTags, setSelectedTags] = useState<Tag[]>(task.tags || []);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(task.checklistItems || []);
  const [showChecklist, setShowChecklist] = useState((task.checklistItems?.length || 0) > 0);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(task.projectId);

  const { updateTask, deleteTask, projects, tags, addTag } = useTaskStore();

  useEffect(() => {
    if (isOpen) {
      setTitle(task.title);
      setNotes(task.notes || '');
      setStatus(task.status);
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setSelectedProjectId(task.projectId);
      setShowDeleteConfirm(false);
      setSelectedTags(task.tags || []);
      setChecklistItems(task.checklistItems || []);
      setShowChecklist((task.checklistItems?.length || 0) > 0);
    }
  }, [isOpen, task]);

  const handleSave = () => {
    if (title.trim()) {
      updateTask(task.id, {
        title: title.trim(),
        notes: notes.trim() || undefined,
        status,
        dueDate: dueDate || undefined,
        projectId: selectedProjectId,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        checklistItems: checklistItems.length > 0 ? checklistItems : undefined,
      });
      onClose();
    }
  };

  const handleDelete = () => {
    if (showDeleteConfirm) {
      deleteTask(task.id);
      onClose();
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const handleToggleComplete = () => {
    updateTask(task.id, {
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : undefined,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSave();
    }
  };

  const handleAddTag = (tag: Omit<Tag, 'id'>) => {
    addTag(tag);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-40'
            style={{
              backgroundColor: 'rgba(28, 25, 23, 0.4)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl z-50 max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-premium-xl border border-stone-200'
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30,
            }}
            onKeyDown={handleKeyDown}
          >
            <div className='p-8'>
              <TaskDetailHeader
                title={title}
                completed={task.completed}
                tags={selectedTags}
                isOpen={isOpen}
                onTitleChange={setTitle}
                onToggleComplete={handleToggleComplete}
              />

              <TaskDetailBody
                taskId={task.id}
                notes={notes}
                status={status}
                dueDate={dueDate}
                selectedTags={selectedTags}
                checklistItems={checklistItems}
                showChecklist={showChecklist}
                selectedProjectId={selectedProjectId}
                tags={tags}
                projects={projects}
                onNotesChange={setNotes}
                onStatusChange={setStatus}
                onDueDateChange={setDueDate}
                onTagsChange={setSelectedTags}
                onChecklistChange={setChecklistItems}
                onShowChecklistChange={setShowChecklist}
                onProjectChange={setSelectedProjectId}
                onAddTag={handleAddTag}
              />

              <TaskDetailFooter
                createdAt={task.createdAt}
                completedAt={task.completedAt}
                showDeleteConfirm={showDeleteConfirm}
                canSave={title.trim().length > 0}
                onDelete={handleDelete}
                onCancel={onClose}
                onSave={handleSave}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TaskDetailModal;

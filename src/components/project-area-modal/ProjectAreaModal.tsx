/**
 * Project Area Modal
 *
 * Modal for creating/editing projects and areas.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { useTaskStore } from '../../store';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Project, Area } from '../../types';
import ProjectAreaForm from './ProjectAreaForm';
import ProjectAreaActions from './ProjectAreaActions';

type ModalMode = 'create-project' | 'create-area' | 'edit-project' | 'edit-area';

interface ProjectAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: ModalMode;
  editItem?: Project | Area;
  onViewChange?: (view: string) => void;
}

const ProjectAreaModal: React.FC<ProjectAreaModalProps> = ({ isOpen, onClose, mode, editItem, onViewChange }) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState<string | undefined>(undefined);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { addProject, updateProject, deleteProject, addArea, updateArea, deleteArea, areas } = useTaskStore();

  const isProject = mode === 'create-project' || mode === 'edit-project';
  const isEdit = mode === 'edit-project' || mode === 'edit-area';

  useEffect(() => {
    if (isOpen) {
      if (isEdit && editItem) {
        setTitle(editItem.title);
        if ('notes' in editItem) {
          setNotes(editItem.notes || '');
        }
        if ('areaId' in editItem) {
          setSelectedAreaId(editItem.areaId);
        }
      } else {
        setTitle('');
        setNotes('');
        setSelectedAreaId(undefined);
      }
      setShowDeleteConfirm(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isEdit, editItem]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!title.trim()) return;

    if (mode === 'create-project') {
      const newProjectId = addProject({
        title: title.trim(),
        notes: notes.trim() || undefined,
        areaId: selectedAreaId,
        completed: false,
      });

      // Auto-navigate to the new project
      if (onViewChange) {
        onViewChange(`project-${newProjectId}`);
      }
    } else if (mode === 'edit-project' && editItem) {
      updateProject(editItem.id, {
        title: title.trim(),
        notes: notes.trim() || undefined,
        areaId: selectedAreaId,
      });
    } else if (mode === 'create-area') {
      const newAreaId = addArea({
        title: title.trim(),
      });

      // Auto-navigate to the new area
      if (onViewChange) {
        onViewChange(`area-${newAreaId}`);
      }
    } else if (mode === 'edit-area' && editItem) {
      updateArea(editItem.id, {
        title: title.trim(),
      });
    }

    onClose();
  };

  const handleDelete = () => {
    if (!editItem) return;

    if (isProject) {
      deleteProject(editItem.id);
    } else {
      deleteArea(editItem.id);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const getTitle = () => {
    switch (mode) {
      case 'create-project':
        return '新建项目';
      case 'create-area':
        return '新建区域';
      case 'edit-project':
        return '编辑项目';
      case 'edit-area':
        return '编辑区域';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <div className='fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4'>
            <motion.div
              className='w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden pointer-events-auto'
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            >
              {/* Header */}
              <div className='flex items-center justify-between px-6 py-4 border-b border-stone-100'>
                <h2 className='font-serif text-xl font-bold text-stone-900'>{getTitle()}</h2>
                <button onClick={onClose} className='p-2 rounded-lg hover:bg-stone-100 transition-colors'>
                  <XMarkIcon className='w-5 h-5 text-stone-500' />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className='p-6'>
                <ProjectAreaForm
                  title={title}
                  notes={notes}
                  selectedAreaId={selectedAreaId}
                  isProject={isProject}
                  areas={areas}
                  inputRef={inputRef}
                  onTitleChange={setTitle}
                  onNotesChange={setNotes}
                  onAreaChange={setSelectedAreaId}
                  onKeyDown={handleKeyDown}
                />

                <ProjectAreaActions
                  isEdit={isEdit}
                  showDeleteConfirm={showDeleteConfirm}
                  canSubmit={title.trim().length > 0}
                  onDelete={handleDelete}
                  onToggleDeleteConfirm={() => setShowDeleteConfirm(!showDeleteConfirm)}
                  onCancel={onClose}
                />
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProjectAreaModal;

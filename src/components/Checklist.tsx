import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChecklistItem } from '../types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { nanoid } from 'nanoid';
import { useTranslation } from '../i18n';

interface ChecklistProps {
  items: ChecklistItem[];
  taskId: string;
  onChange: (items: ChecklistItem[]) => void;
}

const Checklist: React.FC<ChecklistProps> = ({ items, taskId, onChange }) => {
  const { t } = useTranslation();
  const [newItemTitle, setNewItemTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleAddItem = () => {
    if (newItemTitle.trim()) {
      const newItem: ChecklistItem = {
        id: nanoid(),
        taskId,
        title: newItemTitle.trim(),
        completed: false,
        position: items.length,
      };
      onChange([...items, newItem]);
      setNewItemTitle('');
    }
  };

  const handleToggleItem = (itemId: string) => {
    onChange(items.map((item) => (item.id === itemId ? { ...item, completed: !item.completed } : item)));
  };

  const handleDeleteItem = (itemId: string) => {
    onChange(items.filter((item) => item.id !== itemId));
  };

  const handleStartEdit = (item: ChecklistItem) => {
    setEditingId(item.id);
    setEditingTitle(item.title);
  };

  const handleSaveEdit = () => {
    if (editingId && editingTitle.trim()) {
      onChange(items.map((item) => (item.id === editingId ? { ...item, title: editingTitle.trim() } : item)));
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItem();
    }
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditingId(null);
      setEditingTitle('');
    }
  };

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className='space-y-3'>
      {/* Progress Header */}
      {items.length > 0 && (
        <div className='flex items-center gap-3'>
          <div className='flex-1 h-1.5 bg-stone-100 rounded-full overflow-hidden'>
            <motion.div
              className='h-full bg-nobel-gold rounded-full'
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </div>
          <span className='text-xs font-medium text-stone-500'>
            {completedCount}/{totalCount}
          </span>
        </div>
      )}

      {/* Checklist Items */}
      <div className='space-y-1'>
        <AnimatePresence mode='popLayout'>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className='group flex items-center gap-2 py-1'
            >
              {/* Checkbox */}
              <button
                onClick={() => handleToggleItem(item.id)}
                className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                  item.completed ? 'bg-nobel-gold border-nobel-gold' : 'border-stone-300 hover:border-nobel-gold'
                }`}
              >
                {item.completed && (
                  <svg className='w-3 h-3 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
                  </svg>
                )}
              </button>

              {/* Title */}
              {editingId === item.id ? (
                <input
                  type='text'
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  onBlur={handleSaveEdit}
                  onKeyDown={handleEditKeyDown}
                  className='flex-1 px-2 py-1 text-sm bg-stone-50 border border-stone-200 rounded outline-none focus:border-nobel-gold'
                  autoFocus
                />
              ) : (
                <span
                  onClick={() => handleStartEdit(item)}
                  className={`flex-1 text-sm cursor-text ${
                    item.completed ? 'text-stone-400 line-through' : 'text-stone-700'
                  }`}
                >
                  {item.title}
                </span>
              )}

              {/* Delete Button */}
              <button
                onClick={() => handleDeleteItem(item.id)}
                className='p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-50 text-stone-400 hover:text-alert-red transition-all'
              >
                <TrashIcon className='w-3.5 h-3.5' />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add New Item */}
      <div className='flex items-center gap-2'>
        <div className='w-4 h-4 flex-shrink-0' /> {/* Spacer for alignment */}
        <input
          type='text'
          value={newItemTitle}
          onChange={(e) => setNewItemTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('tasks.addChecklistItem')}
          className='flex-1 px-2 py-1.5 text-sm bg-transparent border-b border-dashed border-stone-200 outline-none focus:border-nobel-gold placeholder:text-stone-400'
        />
        {newItemTitle.trim() && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={handleAddItem}
            className='p-1 rounded bg-nobel-gold text-white'
          >
            <PlusIcon className='w-4 h-4' />
          </motion.button>
        )}
      </div>
    </div>
  );
};

export default Checklist;

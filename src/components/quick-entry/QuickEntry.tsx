/**
 * Quick Entry Modal
 *
 * Modal wrapper for quick task creation with natural language date parsing.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { useTaskStore } from '../../store';
import { Task, TaskStatus } from '../../types';
import { TagIcon, PlusIcon } from '@heroicons/react/24/outline';
import DatePicker from '../DatePicker';
import { parseTaskInput, type ParsedTaskInput } from '../../utils/nlpParser';
import { createTagObjects } from '../../utils/tagParser';
import QuickEntryForm from './QuickEntryForm';
import StatusPicker from './StatusPicker';

interface QuickEntryProps {
  isOpen: boolean;
  onClose: () => void;
  defaultStatus?: Task['status'];
  defaultProjectId?: string;
}

const QuickEntry: React.FC<QuickEntryProps> = ({ isOpen, onClose, defaultStatus = 'inbox', defaultProjectId }) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [dueDate, setDueDate] = useState<string>('');
  const [parsedData, setParsedData] = useState<ParsedTaskInput | null>(null);
  const [showParsedHint, setShowParsedHint] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const { addTask, projects, tags: existingTags } = useTaskStore();

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setStatus(defaultStatus);
      setSelectedProjectId(defaultProjectId);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen, defaultStatus, defaultProjectId]);

  // Natural language parsing (dates, tags, reminder times, priority, duration, recurrence)
  useEffect(() => {
    if (title.trim()) {
      const parsed = parseTaskInput(title);
      setParsedData(parsed);
      // Show hint if we found any parsed information
      setShowParsedHint(
        parsed.dueDate !== null ||
          parsed.tagNames.length > 0 ||
          parsed.reminderTime !== null ||
          parsed.priority !== null ||
          parsed.duration !== null ||
          parsed.recurrence !== null
      );
    } else {
      setParsedData(null);
      setShowParsedHint(false);
    }
  }, [title]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (parsedData && parsedData.title.trim()) {
      // Use parsed data if available, with manual overrides
      const finalDueDate = dueDate || parsedData.dueDate?.toISOString();
      const finalReminderTime = parsedData.reminderTime?.toISOString();

      // Create tag objects from parsed tag names
      const taskTags = createTagObjects(parsedData.tagNames, existingTags);

      addTask({
        title: parsedData.title,
        notes: notes.trim() || undefined,
        completed: false,
        status,
        dueDate: finalDueDate || undefined,
        reminderTime: finalReminderTime || undefined,
        projectId: selectedProjectId,
        tags: taskTags.length > 0 ? taskTags : undefined,
      });

      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setTitle('');
    setNotes('');
    setDueDate('');
    setParsedData(null);
    setShowParsedHint(false);
    setSelectedProjectId(undefined);
    setStatus(defaultStatus);
    setShowStatusPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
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
              className='w-full max-w-lg overflow-visible pointer-events-auto'
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{
                type: 'spring',
                stiffness: 350,
                damping: 25,
              }}
            >
              <div className='bg-white rounded-2xl shadow-2xl flex flex-col shadow-premium-xl'>
                <form onSubmit={handleSubmit} className='flex flex-col'>
                  {/* Top Section: Form Inputs */}
                  <QuickEntryForm
                    title={title}
                    notes={notes}
                    parsedDate={parsedData?.dueDate || null}
                    parsedTags={parsedData?.tagNames || []}
                    parsedReminderTime={parsedData?.reminderTime || null}
                    parsedPriority={parsedData?.priority || null}
                    parsedDuration={parsedData?.duration || null}
                    parsedRecurrence={parsedData?.recurrence || null}
                    showParsedHint={showParsedHint}
                    titleInputRef={inputRef}
                    onTitleChange={setTitle}
                    onNotesChange={setNotes}
                    onKeyDown={handleKeyDown}
                  />

                  {/* Bottom Section: Controls & Actions */}
                  <div className='px-4 py-3 bg-stone-50/50 flex items-center justify-between border-t border-stone-100'>
                    {/* Left: Attributes Toolbar */}
                    <div className='flex items-center gap-2'>
                      {/* Date Picker Button */}
                      <DatePicker
                        selected={dueDate ? new Date(dueDate) : null}
                        onChange={(date) => setDueDate(date ? date.toISOString() : '')}
                        placeholder='Date'
                      />

                      {/* Project Selector */}
                      {projects.length > 0 && (
                        <div className='relative'>
                          <select
                            value={selectedProjectId || ''}
                            onChange={(e) => setSelectedProjectId(e.target.value || undefined)}
                            className={`appearance-none bg-transparent pl-7 pr-3 py-1.5 rounded-md text-xs font-medium cursor-pointer focus:outline-none ${
                              selectedProjectId
                                ? 'bg-stone-100 text-stone-800'
                                : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
                            }`}
                          >
                            <option value=''>Inbox</option>
                            {projects.map((project) => (
                              <option key={project.id} value={project.id}>
                                {project.title}
                              </option>
                            ))}
                          </select>
                          <TagIcon className='w-4 h-4 text-stone-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none' />
                        </div>
                      )}

                      {/* Status Picker */}
                      <StatusPicker
                        status={status}
                        isOpen={showStatusPicker}
                        onChange={setStatus}
                        onToggle={() => setShowStatusPicker(!showStatusPicker)}
                      />
                    </div>

                    {/* Right: Action Button */}
                    <div className='flex items-center gap-3'>
                      <motion.button
                        type='submit'
                        disabled={!title.trim()}
                        className={`p-2 rounded-full transition-all ${
                          title.trim()
                            ? 'bg-stone-900 text-white shadow-lg cursor-pointer hover:bg-stone-800'
                            : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                        }`}
                        whileHover={title.trim() ? { scale: 1.05 } : {}}
                        whileTap={title.trim() ? { scale: 0.95 } : {}}
                      >
                        <PlusIcon className='w-5 h-5' />
                      </motion.button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default QuickEntry;

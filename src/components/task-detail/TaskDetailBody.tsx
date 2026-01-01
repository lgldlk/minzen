/**
 * Task Detail Body
 *
 * Main content section with notes, checklist, status, due date, tags, and project.
 */

import { motion } from 'framer-motion';
import { TaskStatus, Tag, ChecklistItem, Project } from '../../types';
import {
  InboxIcon,
  StarIcon,
  CalendarIcon,
  ClockIcon,
  ArchiveBoxIcon,
  ListBulletIcon,
} from '@heroicons/react/24/outline';
import DatePicker from '../DatePicker';
import TagManager from '../TagManager';
import Checklist from '../Checklist';
import CharacterCounter from '../common/CharacterCounter';

interface TaskDetailBodyProps {
  taskId: string;
  notes: string;
  status: TaskStatus;
  dueDate: string;
  selectedTags: Tag[];
  checklistItems: ChecklistItem[];
  showChecklist: boolean;
  selectedProjectId?: string;
  tags: Tag[];
  projects: Project[];
  onNotesChange: (notes: string) => void;
  onStatusChange: (status: TaskStatus) => void;
  onDueDateChange: (date: string) => void;
  onTagsChange: (tags: Tag[]) => void;
  onChecklistChange: (items: ChecklistItem[]) => void;
  onShowChecklistChange: (show: boolean) => void;
  onProjectChange: (projectId?: string) => void;
  onAddTag: (tag: Omit<Tag, 'id'>) => void;
}

const statusOptions: { id: TaskStatus; label: string; icon: React.ElementType }[] = [
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  { id: 'today', label: 'Today', icon: StarIcon },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarIcon },
  { id: 'anytime', label: 'Anytime', icon: ClockIcon },
  { id: 'someday', label: 'Someday', icon: ArchiveBoxIcon },
];

const TaskDetailBody: React.FC<TaskDetailBodyProps> = ({
  taskId,
  notes,
  status,
  dueDate,
  selectedTags,
  checklistItems,
  showChecklist,
  selectedProjectId,
  tags,
  projects,
  onNotesChange,
  onStatusChange,
  onDueDateChange,
  onTagsChange,
  onChecklistChange,
  onShowChecklistChange,
  onProjectChange,
  onAddTag,
}) => {
  return (
    <>
      {/* Notes */}
      <div className='mb-6'>
        <div className='font-sans text-xs font-semibold uppercase tracking-widest mb-2 text-stone-500'>Notes</div>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder='Add notes...'
          maxLength={2000}
          className='w-full font-sans text-base bg-transparent border rounded-lg p-3 outline-none resize-none transition-all focus:border-nobel-gold text-stone-700 border-stone-200 min-h-[100px]'
        />
        {notes.length > 0 && (
          <div className='mt-2'>
            <CharacterCounter currentLength={notes.length} maxLength={2000} warningThreshold={1600} />
          </div>
        )}
      </div>

      {/* Checklist */}
      <div className='mb-6'>
        <div className='flex items-center justify-between mb-3'>
          <div className='font-sans text-xs font-semibold uppercase tracking-widest text-stone-500'>Checklist</div>
          {!showChecklist && (
            <button
              onClick={() => onShowChecklistChange(true)}
              className='flex items-center gap-1.5 text-xs font-medium text-nobel-gold hover:text-nobel-gold-dark transition-colors'
            >
              <ListBulletIcon className='w-4 h-4' />
              添加检查清单
            </button>
          )}
        </div>
        {showChecklist && (
          <div className='bg-stone-50 rounded-lg p-4'>
            <Checklist items={checklistItems} taskId={taskId} onChange={onChecklistChange} />
          </div>
        )}
      </div>

      {/* Status Selector */}
      <div className='mb-6'>
        <div className='font-sans text-xs font-semibold uppercase tracking-widest mb-3 text-stone-500'>When</div>
        <div className='flex flex-wrap gap-2'>
          {statusOptions.map((option) => (
            <motion.button
              key={option.id}
              type='button'
              onClick={() => onStatusChange(option.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-sans text-sm font-medium transition-all border ${
                status === option.id
                  ? 'bg-nobel-gold/15 text-nobel-gold-dark border-nobel-gold'
                  : 'bg-stone-100 text-stone-600 border-transparent'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <option.icon className='w-4 h-4' />
              <span>{option.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Due Date & Tags Row */}
      <div className='flex flex-wrap gap-6 mb-6'>
        {/* Due Date */}
        <div>
          <div className='font-sans text-xs font-semibold uppercase tracking-widest mb-3 text-stone-500'>Due Date</div>
          <DatePicker
            selected={dueDate ? new Date(dueDate) : null}
            onChange={(date) => onDueDateChange(date ? date.toISOString() : '')}
            placeholder='Set due date'
          />
        </div>

        {/* Tags */}
        <div>
          <div className='font-sans text-xs font-semibold uppercase tracking-widest mb-3 text-stone-500'>Tags</div>
          <TagManager tags={tags} selectedTags={selectedTags} onTagsChange={onTagsChange} onAddTag={onAddTag} />
        </div>
      </div>

      {/* Project Selector */}
      {projects.length > 0 && (
        <div className='mb-6'>
          <div className='font-sans text-xs font-semibold uppercase tracking-widest mb-3 text-stone-500'>Project</div>
          <select
            value={selectedProjectId || ''}
            onChange={(e) => onProjectChange(e.target.value || undefined)}
            className={`px-4 py-2 rounded-lg font-sans text-sm font-medium transition-all border-none outline-none cursor-pointer ${
              selectedProjectId ? 'bg-nobel-gold/15 text-nobel-gold-dark' : 'bg-stone-100 text-stone-600'
            }`}
          >
            <option value=''>No project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
};

export default TaskDetailBody;

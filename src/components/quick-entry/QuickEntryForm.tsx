/**
 * Quick Entry Form Component
 *
 * Form with title, notes, and natural language date parsing.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { zhCN, enUS } from 'date-fns/locale';
import { SparklesIcon } from '@heroicons/react/24/outline';
import { useTranslation } from '../../i18n';
import CharacterCounter from '../common/CharacterCounter';
import { Priority } from '../../utils/priorityDetector';
import { Duration, formatDuration } from '../../utils/durationParser';
import { RecurrencePattern, formatRecurrence, getRecurrenceIcon } from '../../utils/recurrenceDetector';
import { getPriorityIcon } from '../../utils/priorityDetector';

interface QuickEntryFormProps {
  title: string;
  notes: string;
  parsedDate: Date | null;
  parsedTags: string[];
  parsedReminderTime: Date | null;
  parsedPriority: Priority | null;
  parsedDuration: Duration | null;
  parsedRecurrence: RecurrencePattern | null;
  showParsedHint: boolean;
  titleInputRef: React.RefObject<HTMLInputElement | null>;
  onTitleChange: (title: string) => void;
  onNotesChange: (notes: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

const QuickEntryForm: React.FC<QuickEntryFormProps> = ({
  title,
  notes,
  parsedDate,
  parsedTags,
  parsedReminderTime,
  parsedPriority,
  parsedDuration,
  parsedRecurrence,
  showParsedHint,
  titleInputRef,
  onTitleChange,
  onNotesChange,
  onKeyDown,
}) => {
  const { t, language } = useTranslation();
  const dateLocale = language === 'zh' ? zhCN : enUS;
  const dateFormat = language === 'zh' ? 'yyyy年M月d日 EEEE' : 'MMMM d, yyyy (EEEE)';
  const timeFormat = language === 'zh' ? 'ah:mm' : 'h:mm a';

  const titleMaxLength = 500;
  const notesMaxLength = 2000;

  // Helpful placeholder with example
  const titlePlaceholder = language === 'zh' ? '例如: 买牛奶 明天 3pm #购物' : 'e.g., Buy milk tomorrow 3pm #shopping';

  return (
    <div className='p-6 pb-2'>
      <input
        ref={titleInputRef}
        type='text'
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={titlePlaceholder}
        maxLength={titleMaxLength}
        className='w-full font-serif text-2xl text-text-primary placeholder:text-text-tertiary bg-transparent border-none outline-none mb-1'
        autoComplete='off'
      />

      {/* Title character counter */}
      {title.length > 0 && (
        <div className='mb-2'>
          <CharacterCounter currentLength={title.length} maxLength={titleMaxLength} warningThreshold={400} />
        </div>
      )}

      {/* Parsed Elements Hint */}
      <AnimatePresence>
        {showParsedHint &&
          (parsedDate ||
            parsedTags.length > 0 ||
            parsedReminderTime ||
            parsedPriority ||
            parsedDuration ||
            parsedRecurrence) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className='mb-3'
            >
              <div className='px-3 py-2 bg-accent-primary/10 border border-accent-primary/30 rounded-lg'>
                <div className='flex items-center gap-2 mb-2'>
                  <SparklesIcon className='w-4 h-4 text-accent-dark' />
                  <span className='text-xs font-medium text-accent-dark'>
                    {language === 'zh' ? '智能识别' : 'Smart Detection'}
                  </span>
                </div>
                <div className='space-y-1 text-sm'>
                  {parsedPriority && (
                    <div className='flex items-center gap-2'>
                      <span className='text-accent-primary'>{getPriorityIcon(parsedPriority)}</span>
                      <span className='text-accent-dark'>
                        {language === 'zh' ? '优先级: ' : 'Priority: '}
                        {parsedPriority.charAt(0).toUpperCase() + parsedPriority.slice(1)}
                      </span>
                    </div>
                  )}
                  {parsedDuration && (
                    <div className='flex items-center gap-2'>
                      <span className='text-accent-primary'>⏱️</span>
                      <span className='text-accent-dark'>
                        {language === 'zh' ? '预计时长: ' : 'Estimated: '}
                        {formatDuration(parsedDuration.minutes, language)}
                      </span>
                    </div>
                  )}
                  {parsedRecurrence && (
                    <div className='flex items-center gap-2'>
                      <span className='text-accent-primary'>{getRecurrenceIcon()}</span>
                      <span className='text-accent-dark'>
                        {language === 'zh' ? '重复: ' : 'Repeat: '}
                        {formatRecurrence(parsedRecurrence, language)}
                      </span>
                    </div>
                  )}
                  {parsedDate && (
                    <div className='flex items-center gap-2'>
                      <span className='text-accent-primary'>📅</span>
                      <span className='text-accent-dark'>{format(parsedDate, dateFormat, { locale: dateLocale })}</span>
                    </div>
                  )}
                  {parsedReminderTime && (
                    <div className='flex items-center gap-2'>
                      <span className='text-accent-primary'>🔔</span>
                      <span className='text-accent-dark'>
                        {language === 'zh' ? '提醒: ' : 'Reminder: '}
                        {format(parsedReminderTime, timeFormat, { locale: dateLocale })}
                      </span>
                    </div>
                  )}
                  {parsedTags.length > 0 && (
                    <div className='flex items-center gap-2 flex-wrap'>
                      <span className='text-accent-primary'>🏷️</span>
                      {parsedTags.map((tag) => (
                        <span key={tag} className='px-1.5 py-0.5 bg-accent-primary/20 rounded text-xs text-accent-dark'>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
      </AnimatePresence>

      <textarea
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={t('tasks.taskNotes')}
        maxLength={notesMaxLength}
        className='w-full font-sans text-sm text-text-secondary placeholder:text-text-tertiary bg-transparent border-none outline-none resize-none min-h-10'
        rows={1}
      />

      {/* Notes character counter */}
      {notes.length > 0 && (
        <div className='mt-2'>
          <CharacterCounter currentLength={notes.length} maxLength={notesMaxLength} warningThreshold={1600} />
        </div>
      )}
    </div>
  );
};

export default QuickEntryForm;

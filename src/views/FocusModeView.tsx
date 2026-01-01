/**
 * Focus Mode View
 *
 * Full-screen immersive interface for focusing on a single task
 * with Pomodoro timer and optional background sounds
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, CheckIcon, ChevronRightIcon, SpeakerWaveIcon, SpeakerXMarkIcon } from '@heroicons/react/24/outline';
import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import { FocusService, TaskScore } from '../services/FocusService';
import PomodoroTimer from '../components/PomodoroTimer';
import { Task } from '../types';

interface FocusModeViewProps {
  onClose: () => void;
}

const FocusModeView: React.FC<FocusModeViewProps> = ({ onClose }) => {
  const { language } = useTranslation();
  const { tasks, toggleTask } = useTaskStore();
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [recommendedTasks, setRecommendedTasks] = useState<TaskScore[]>([]);
  const [isSoundEnabled, setIsSoundEnabled] = useState(false);
  const [showTaskSelector, setShowTaskSelector] = useState(false);

  // Get recommended focus task on mount
  useEffect(() => {
    const focusTask = FocusService.getFocusTask(tasks);
    setCurrentTask(focusTask);

    const topTasks = FocusService.getTopFocusTasks(tasks, 5);
    setRecommendedTasks(topTasks);
  }, [tasks]);

  const handleCompleteTask = () => {
    if (currentTask) {
      toggleTask(currentTask.id);

      // Get next task
      const nextTask = FocusService.getFocusTask(tasks.filter((t) => t.id !== currentTask.id));
      setCurrentTask(nextTask);
    }
  };

  const handleSelectTask = (task: Task) => {
    setCurrentTask(task);
    setShowTaskSelector(false);
  };

  const handlePomodoroComplete = () => {
    // Optionally auto-complete task after pomodoro
    // For now, just show a subtle notification
  };

  if (!currentTask) {
    return (
      <div className='h-full flex flex-col items-center justify-center bg-gradient-to-br from-accent-primary/5 to-surface-primary p-8'>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className='text-center max-w-md'
        >
          <div className='text-6xl mb-6'>🎉</div>
          <h2 className='text-3xl font-serif font-semibold text-text-primary mb-4'>
            {language === 'zh' ? '太棒了！' : 'All Done!'}
          </h2>
          <p className='text-text-secondary mb-8'>
            {language === 'zh'
              ? '你已经完成了所有任务。好好休息一下吧！'
              : "You've completed all your tasks. Take a well-deserved break!"}
          </p>
          <motion.button
            onClick={onClose}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className='px-6 py-3 bg-accent-primary text-white rounded-lg hover:bg-accent-dark transition-colors font-medium'
          >
            {language === 'zh' ? '返回' : 'Go Back'}
          </motion.button>
        </motion.div>

        {/* Close button */}
        <button
          onClick={onClose}
          className='absolute top-6 right-6 p-2 rounded-lg hover:bg-surface-secondary transition-colors'
        >
          <XMarkIcon className='w-6 h-6 text-text-tertiary' />
        </button>
      </div>
    );
  }

  const quadrant = FocusService.categorizeTask(currentTask);
  const quadrantLabel = FocusService.getQuadrantLabel(quadrant, language);
  const quadrantEmoji = FocusService.getQuadrantEmoji(quadrant);

  return (
    <div className='h-full relative bg-gradient-to-br from-accent-primary/5 to-surface-primary overflow-hidden'>
      {/* Header */}
      <div className='absolute top-0 left-0 right-0 flex items-center justify-between p-6 z-10'>
        {/* Mode title */}
        <div className='flex items-center gap-3'>
          <div className='w-2 h-2 rounded-full bg-accent-primary animate-pulse' />
          <span className='text-sm font-medium text-text-secondary'>
            {language === 'zh' ? '专注模式' : 'Focus Mode'}
          </span>
        </div>

        {/* Controls */}
        <div className='flex items-center gap-2'>
          {/* Sound toggle */}
          <button
            onClick={() => setIsSoundEnabled(!isSoundEnabled)}
            className='p-2 rounded-lg hover:bg-surface-secondary transition-colors'
            title={language === 'zh' ? '背景音' : 'Background sound'}
          >
            {isSoundEnabled ? (
              <SpeakerWaveIcon className='w-5 h-5 text-text-secondary' />
            ) : (
              <SpeakerXMarkIcon className='w-5 h-5 text-text-tertiary' />
            )}
          </button>

          {/* Close button */}
          <button onClick={onClose} className='p-2 rounded-lg hover:bg-surface-secondary transition-colors'>
            <XMarkIcon className='w-6 h-6 text-text-tertiary' />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className='h-full flex flex-col items-center justify-center px-8 pb-8'>
        <div className='max-w-2xl w-full space-y-8'>
          {/* Eisenhower quadrant badge */}
          <div className='flex justify-center'>
            <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-primary/10 border border-accent-primary/30'>
              <span className='text-xl'>{quadrantEmoji}</span>
              <span className='text-sm font-medium text-accent-dark'>{quadrantLabel}</span>
            </div>
          </div>

          {/* Current task */}
          <motion.div
            key={currentTask.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className='glass-panel p-8 text-center'
          >
            <h1 className='text-3xl font-serif font-semibold text-text-primary mb-4'>{currentTask.title}</h1>

            {currentTask.notes && <p className='text-text-secondary mb-6 whitespace-pre-wrap'>{currentTask.notes}</p>}

            {/* Task metadata */}
            <div className='flex items-center justify-center gap-4 text-sm text-text-tertiary'>
              {currentTask.projectId && (
                <div className='flex items-center gap-1'>
                  <span>📁</span>
                  <span>{language === 'zh' ? '项目' : 'Project'}</span>
                </div>
              )}
              {currentTask.tags && currentTask.tags.length > 0 && (
                <div className='flex items-center gap-1'>
                  {currentTask.tags.map((tag) => (
                    <span key={typeof tag === 'string' ? tag : tag.id} className='text-accent-primary'>
                      #{typeof tag === 'string' ? tag : tag.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Pomodoro Timer */}
          <PomodoroTimer onComplete={handlePomodoroComplete} />

          {/* Action buttons */}
          <div className='flex items-center justify-center gap-4'>
            {/* Complete task */}
            <motion.button
              onClick={handleCompleteTask}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className='flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium'
            >
              <CheckIcon className='w-5 h-5' />
              <span>{language === 'zh' ? '完成任务' : 'Complete Task'}</span>
            </motion.button>

            {/* Switch task */}
            <motion.button
              onClick={() => setShowTaskSelector(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className='flex items-center gap-2 px-6 py-3 bg-surface-secondary text-text-primary rounded-lg hover:bg-surface-tertiary transition-colors font-medium'
            >
              <ChevronRightIcon className='w-5 h-5' />
              <span>{language === 'zh' ? '切换任务' : 'Switch Task'}</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Task selector modal */}
      <AnimatePresence>
        {showTaskSelector && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTaskSelector(false)}
              className='absolute inset-0 bg-black/50 backdrop-blur-sm z-20'
            />
            <div className='absolute inset-0 flex items-center justify-center z-30 p-8'>
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className='glass-panel max-w-2xl w-full max-h-[80vh] overflow-y-auto'
                onClick={(e) => e.stopPropagation()}
              >
                <div className='p-6'>
                  <h2 className='text-2xl font-serif font-semibold text-text-primary mb-4'>
                    {language === 'zh' ? '推荐任务' : 'Recommended Tasks'}
                  </h2>

                  <div className='space-y-2'>
                    {recommendedTasks.map(({ task, score, reasons }) => (
                      <button
                        key={task.id}
                        onClick={() => handleSelectTask(task)}
                        className='w-full text-left p-4 rounded-lg bg-surface-secondary hover:bg-surface-tertiary transition-colors'
                      >
                        <div className='flex items-start justify-between gap-4'>
                          <div className='flex-1'>
                            <div className='font-medium text-text-primary mb-1'>{task.title}</div>
                            <div className='text-sm text-text-tertiary'>{reasons.join(' • ')}</div>
                          </div>
                          <div className='text-sm font-semibold text-accent-primary'>{Math.round(score)}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FocusModeView;

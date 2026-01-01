/**
 * Pomodoro Timer Component
 *
 * 25 minutes work + 5 minutes break cycle
 */

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PlayIcon, PauseIcon, ArrowPathIcon } from '@heroicons/react/24/solid';
import { useTranslation } from '../i18n';

type TimerMode = 'work' | 'break';

interface PomodoroTimerProps {
  onComplete?: () => void;
  workDuration?: number; // in minutes
  breakDuration?: number; // in minutes
}

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ onComplete, workDuration = 25, breakDuration = 5 }) => {
  const { language } = useTranslation();
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(workDuration * 60); // in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  const totalTime = mode === 'work' ? workDuration * 60 : breakDuration * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  // Define handleTimerComplete before useEffect
  const handleTimerComplete = useCallback(() => {
    setIsRunning(false);

    if (mode === 'work') {
      setCompletedPomodoros((prev) => prev + 1);
      setMode('break');
      setTimeLeft(breakDuration * 60);
      if (onComplete) onComplete();
    } else {
      setMode('work');
      setTimeLeft(workDuration * 60);
    }
  }, [mode, workDuration, breakDuration, onComplete]);

  // Timer logic
  useEffect(() => {
    let interval: number | undefined;

    if (isRunning && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Timer completed
      handleTimerComplete();
    }

    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [isRunning, timeLeft, handleTimerComplete]);

  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setMode('work');
    setTimeLeft(workDuration * 60);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const modeLabel =
    mode === 'work' ? (language === 'zh' ? '专注时间' : 'Focus Time') : language === 'zh' ? '休息时间' : 'Break Time';

  return (
    <div className='flex flex-col items-center'>
      {/* Mode indicator */}
      <div className='mb-6 text-center'>
        <div className='text-sm font-medium text-text-secondary mb-1'>{modeLabel}</div>
        <div className='text-xs text-text-tertiary'>
          {language === 'zh' ? `已完成 ${completedPomodoros} 个番茄钟` : `${completedPomodoros} Pomodoros completed`}
        </div>
      </div>

      {/* Circular progress */}
      <div className='relative'>
        <svg width='240' height='240' className='transform -rotate-90'>
          {/* Background circle */}
          <circle
            cx='120'
            cy='120'
            r='110'
            fill='none'
            stroke='currentColor'
            strokeWidth='8'
            className='text-surface-secondary opacity-20'
          />
          {/* Progress circle */}
          <motion.circle
            cx='120'
            cy='120'
            r='110'
            fill='none'
            stroke='currentColor'
            strokeWidth='8'
            strokeLinecap='round'
            className={mode === 'work' ? 'text-accent-primary' : 'text-green-500'}
            initial={{ strokeDasharray: '0 691' }}
            animate={{
              strokeDasharray: `${(progress / 100) * 691} 691`,
            }}
            transition={{ duration: 0.3 }}
          />
        </svg>

        {/* Time display */}
        <div className='absolute inset-0 flex flex-col items-center justify-center'>
          <div className='text-6xl font-mono font-bold text-text-primary tabular-nums'>{formatTime(timeLeft)}</div>
          <div className='text-sm text-text-tertiary mt-2'>{language === 'zh' ? '分钟' : 'minutes'}</div>
        </div>
      </div>

      {/* Controls */}
      <div className='flex items-center gap-4 mt-8'>
        {/* Play/Pause button */}
        <motion.button
          onClick={toggleTimer}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
            isRunning ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-accent-primary hover:bg-accent-dark'
          }`}
        >
          {isRunning ? <PauseIcon className='w-8 h-8 text-white' /> : <PlayIcon className='w-8 h-8 text-white ml-1' />}
        </motion.button>

        {/* Reset button */}
        <motion.button
          onClick={resetTimer}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className='w-12 h-12 rounded-full bg-surface-secondary hover:bg-surface-tertiary flex items-center justify-center transition-colors'
          title={language === 'zh' ? '重置' : 'Reset'}
        >
          <ArrowPathIcon className='w-6 h-6 text-text-secondary' />
        </motion.button>
      </div>

      {/* Mode explanation */}
      <div className='mt-6 text-center text-sm text-text-tertiary max-w-xs'>
        {mode === 'work'
          ? language === 'zh'
            ? '保持专注，完成当前任务。休息时间即将到来。'
            : 'Stay focused on your task. Break time is coming soon.'
          : language === 'zh'
            ? '好好休息,放松一下。下一个专注时间段即将开始。'
            : 'Take a break and relax. Next focus session starts soon.'}
      </div>
    </div>
  );
};

export default PomodoroTimer;

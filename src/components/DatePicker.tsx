import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface DatePickerProps {
  selected: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({ selected, onChange, placeholder = 'Select date', className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(selected || new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (selected) {
      setCurrentMonth(selected);
    }
  }, [selected]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const jumpToToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    onChange(today);
    setIsOpen(false);
  };

  const handleDateClick = (day: Date) => {
    onChange(day);
    setIsOpen(false);
  };

  const clearDate = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <motion.button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all group ${
          selected
            ? 'bg-amber-100/50 text-nobel-gold-dark border border-nobel-gold/30'
            : 'text-stone-500 hover:bg-stone-100 border border-transparent'
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <CalendarIcon className='w-4 h-4' />
        <span className='font-sans'>{selected ? format(selected, 'MMM d, yyyy') : placeholder}</span>
        {selected && (
          <div
            role='button'
            onClick={clearDate}
            className='ml-1 p-0.5 rounded-full hover:bg-amber-200/50 text-nobel-gold-dark/70 hover:text-nobel-gold-dark'
          >
            <XMarkIcon className='w-3 h-3' />
          </div>
        )}
      </motion.button>

      {/* Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className='absolute top-full left-0 mt-2 z-50 p-4 bg-white rounded-xl shadow-premium-xl border border-stone-200 w-[280px]'
          >
            {/* Header */}
            <div className='flex items-center justify-between mb-4'>
              <button
                onClick={prevMonth}
                className='p-1 rounded-full hover:bg-stone-100 text-stone-500 transition-colors'
              >
                <ChevronLeftIcon className='w-4 h-4' />
              </button>
              <h3 className='font-serif font-bold text-stone-800 text-lg'>{format(currentMonth, 'MMMM yyyy')}</h3>
              <button
                onClick={nextMonth}
                className='p-1 rounded-full hover:bg-stone-100 text-stone-500 transition-colors'
              >
                <ChevronRightIcon className='w-4 h-4' />
              </button>
            </div>

            {/* Week Days */}
            <div className='grid grid-cols-7 mb-2'>
              {weekDays.map((day, i) => (
                <div key={i} className='text-center text-xs font-sans font-semibold text-stone-400'>
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className='grid grid-cols-7 gap-1 mb-3'>
              {days.map((day) => {
                const isSelected = selected && isSameDay(day, selected);
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isDayToday = isToday(day);

                return (
                  <button
                    key={day.toString()}
                    onClick={() => handleDateClick(day)}
                    className={`
                      relative w-8 h-8 rounded-full flex items-center justify-center text-sm font-sans transition-all
                      ${!isCurrentMonth ? 'text-stone-300' : 'text-stone-700'}
                      ${isSelected ? 'bg-nobel-gold text-white shadow-md font-semibold' : 'hover:bg-stone-100'}
                      ${isDayToday && !isSelected ? 'text-nobel-gold font-bold ring-1 ring-nobel-gold/30' : ''}
                    `}
                  >
                    {format(day, 'd')}
                  </button>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className='flex justify-between items-center pt-3 border-t border-stone-100'>
              <button
                onClick={jumpToToday}
                className='text-xs font-semibold text-nobel-gold hover:text-nobel-gold-dark transition-colors font-sans'
              >
                Today
              </button>
              <button
                onClick={() => onChange(null)}
                className='text-xs font-medium text-stone-400 hover:text-alert-red transition-colors font-sans'
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DatePicker;

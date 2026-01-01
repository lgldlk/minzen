import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useTaskStore } from '../store';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface SearchBarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Debounce delay for search (300ms)
const SEARCH_DEBOUNCE_DELAY = 300;

const SearchBar: React.FC<SearchBarProps> = ({ isOpen, onClose }) => {
  const [localQuery, setLocalQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const { setSearchQuery } = useTaskStore();

  useEffect(() => {
    if (isOpen) {
      setLocalQuery('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
    // Don't clear search query when closing - keep results visible
  }, [isOpen]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Debounced search query update
  const debouncedSetSearchQuery = useCallback(
    (value: string) => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = window.setTimeout(() => {
        setSearchQuery(value);
      }, SEARCH_DEBOUNCE_DELAY);
    },
    [setSearchQuery]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalQuery(value);
    debouncedSetSearchQuery(value);
  };

  const handleClear = () => {
    setLocalQuery('');
    setSearchQuery('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-40 bg-black/20 backdrop-blur-sm'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Search Modal */}
          <div className='fixed inset-x-0 top-0 z-50 flex justify-center pt-24 pointer-events-none'>
            <motion.div
              className='w-full max-w-xl pointer-events-auto mx-4'
              initial={{ opacity: 0, y: -20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
              <div className='bg-white rounded-2xl shadow-2xl overflow-hidden border border-stone-200'>
                {/* Search Input */}
                <div className='flex items-center gap-3 px-5 py-4'>
                  <MagnifyingGlassIcon className='w-5 h-5 text-stone-400 flex-shrink-0' />
                  <input
                    ref={inputRef}
                    type='text'
                    value={localQuery}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    placeholder='搜索任务...'
                    className='flex-1 font-sans text-base text-stone-900 placeholder:text-stone-400 bg-transparent border-none outline-none'
                    autoComplete='off'
                  />
                  {localQuery && (
                    <button onClick={handleClear} className='p-1 rounded-md hover:bg-stone-100 transition-colors'>
                      <XMarkIcon className='w-4 h-4 text-stone-400' />
                    </button>
                  )}
                </div>

                {/* Keyboard Hint */}
                <div className='px-5 pb-4 flex items-center gap-2 text-xs text-stone-400'>
                  <kbd className='px-1.5 py-0.5 bg-stone-100 rounded text-stone-500 font-mono'>ESC</kbd>
                  <span>关闭</span>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchBar;

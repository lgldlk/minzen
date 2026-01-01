import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { Tag } from '../types';
import { XMarkIcon, PlusIcon, TagIcon } from '@heroicons/react/24/outline';

interface TagManagerProps {
  tags: Tag[];
  selectedTags: Tag[];
  onTagsChange: (tags: Tag[]) => void;
  onAddTag?: (tag: Omit<Tag, 'id'>) => void;
}

const TAG_COLORS = [
  { name: 'red', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  { name: 'orange', bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  { name: 'yellow', bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
  { name: 'green', bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' },
  { name: 'blue', bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
  { name: 'purple', bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' },
  { name: 'pink', bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-200' },
];

export const getTagStyles = (colorName?: string) => {
  const color = TAG_COLORS.find((c) => c.name === colorName) || TAG_COLORS[4]; // default blue
  return color;
};

const TagManager: React.FC<TagManagerProps> = ({ tags, selectedTags, onTagsChange, onAddTag }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState('blue');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowColorPicker(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleToggleTag = (tag: Tag) => {
    const isSelected = selectedTags.some((t) => t.id === tag.id);
    if (isSelected) {
      onTagsChange(selectedTags.filter((t) => t.id !== tag.id));
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  const handleCreateTag = () => {
    if (newTagName.trim()) {
      const newTag: Omit<Tag, 'id'> = {
        name: newTagName.trim(),
        color: selectedColor,
      };
      onAddTag?.(newTag);
      setNewTagName('');
      setSelectedColor('blue');
      setShowColorPicker(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCreateTag();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className='relative' ref={containerRef}>
      {/* Trigger */}
      <motion.button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
          selectedTags.length > 0
            ? 'bg-stone-100 text-stone-800'
            : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <TagIcon className='w-4 h-4' />
        <span>{selectedTags.length > 0 ? `${selectedTags.length} 标签` : '标签'}</span>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className='absolute bottom-full left-0 mb-2 w-64 bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden z-50'
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
          >
            {/* Header */}
            <div className='px-4 py-3 border-b border-stone-100'>
              <h4 className='font-sans text-sm font-semibold text-stone-800'>标签</h4>
            </div>

            {/* Selected Tags */}
            {selectedTags.length > 0 && (
              <div className='px-4 py-2 border-b border-stone-100'>
                <div className='flex flex-wrap gap-1.5'>
                  {selectedTags.map((tag) => {
                    const styles = getTagStyles(tag.color);
                    return (
                      <span
                        key={tag.id}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${styles.bg} ${styles.text} ${styles.border} border`}
                      >
                        {tag.name}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleTag(tag);
                          }}
                          className='hover:opacity-70'
                        >
                          <XMarkIcon className='w-3 h-3' />
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Tags */}
            <div className='max-h-32 overflow-y-auto'>
              {tags
                .filter((t) => !selectedTags.some((st) => st.id === t.id))
                .map((tag) => {
                  const styles = getTagStyles(tag.color);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => handleToggleTag(tag)}
                      className='w-full px-4 py-2 text-left hover:bg-stone-50 transition-colors flex items-center gap-2'
                    >
                      <span className={`w-2 h-2 rounded-full ${styles.bg.replace('100', '400')}`} />
                      <span className='text-sm text-stone-700'>{tag.name}</span>
                    </button>
                  );
                })}
            </div>

            {/* Create New Tag */}
            <div className='px-4 py-3 border-t border-stone-100 bg-stone-50'>
              <div className='flex items-center gap-2'>
                <div className='relative flex-1'>
                  <input
                    ref={inputRef}
                    type='text'
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder='新标签名称...'
                    className='w-full px-3 py-1.5 text-sm bg-white border border-stone-200 rounded-md outline-none focus:border-nobel-gold'
                  />
                </div>

                {/* Color Picker Toggle */}
                <button
                  type='button'
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className={`w-6 h-6 rounded-full border-2 border-white shadow-sm ${getTagStyles(selectedColor).bg.replace('100', '400')}`}
                  title='选择颜色'
                />

                <motion.button
                  type='button'
                  onClick={handleCreateTag}
                  disabled={!newTagName.trim()}
                  className={`p-1.5 rounded-md transition-colors ${
                    newTagName.trim() ? 'bg-nobel-gold text-white' : 'bg-stone-200 text-stone-400'
                  }`}
                  whileHover={newTagName.trim() ? { scale: 1.05 } : {}}
                  whileTap={newTagName.trim() ? { scale: 0.95 } : {}}
                >
                  <PlusIcon className='w-4 h-4' />
                </motion.button>
              </div>

              {/* Color Picker */}
              <AnimatePresence>
                {showColorPicker && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className='mt-2 flex gap-1.5'
                  >
                    {TAG_COLORS.map((color) => (
                      <button
                        key={color.name}
                        type='button'
                        onClick={() => {
                          setSelectedColor(color.name);
                          setShowColorPicker(false);
                        }}
                        className={`w-6 h-6 rounded-full ${color.bg.replace('100', '400')} ${
                          selectedColor === color.name ? 'ring-2 ring-offset-1 ring-stone-400' : ''
                        }`}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TagManager;

import { motion } from 'framer-motion';
import { useState } from 'react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const Checkbox: React.FC<CheckboxProps> = ({ checked, onChange, disabled = false }) => {
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  return (
    <motion.button
      className='relative flex items-center justify-center w-6 h-6 rounded-full border-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2'
      style={{
        borderColor: checked ? 'var(--color-nobel-gold)' : 'var(--color-stone-400)',
        backgroundColor: checked ? 'var(--color-nobel-gold)' : 'transparent',
      }}
      onClick={handleClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      animate={{
        scale: isPressed ? 0.95 : 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 30,
      }}
    >
      {/* Checkmark */}
      <motion.svg
        width='14'
        height='14'
        viewBox='0 0 14 14'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
        initial={false}
        animate={{
          opacity: checked ? 1 : 0,
          scale: checked ? 1 : 0.5,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 25,
          duration: 0.2,
        }}
      >
        <motion.path
          d='M2 7L5.5 10.5L12 3.5'
          stroke='white'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
          initial={{ pathLength: 0 }}
          animate={{ pathLength: checked ? 1 : 0 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 20,
            duration: 0.3,
          }}
        />
      </motion.svg>

      {/* Bounce effect on completion - Nobel Gold Glow */}
      {checked && (
        <motion.div
          className='absolute inset-0 rounded-full'
          style={{
            backgroundColor: 'var(--color-nobel-gold)',
            opacity: 0.3,
          }}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.4, 1] }}
          transition={{
            duration: 0.4,
            times: [0, 0.5, 1],
            ease: 'easeOut',
          }}
        />
      )}
    </motion.button>
  );
};

export default Checkbox;

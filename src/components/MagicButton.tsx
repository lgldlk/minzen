import { motion } from 'framer-motion';
import { useState } from 'react';

interface MagicButtonProps {
  onClick: () => void;
  isDragging?: boolean;
}

const MagicButton: React.FC<MagicButtonProps> = ({ onClick, isDragging = false }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      className='fixed bottom-8 right-8 z-50 flex items-center justify-center text-white rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 shadow-premium-xl border-none'
      style={{
        background: 'linear-gradient(135deg, var(--color-nobel-gold) 0%, var(--color-nobel-gold-dark) 100%)',
      }}
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.05, boxShadow: '0 25px 50px -12px rgba(197, 160, 89, 0.35)' }}
      whileTap={{ scale: 0.95 }}
      animate={{
        width: isDragging ? '200px' : '64px',
        height: '64px',
        borderRadius: isDragging ? '32px' : '50%',
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 30,
      }}
    >
      {/* Plus Icon */}
      <motion.svg
        width='28'
        height='28'
        viewBox='0 0 24 24'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
        animate={{
          rotate: isHovered ? 90 : 0,
          opacity: isDragging ? 0 : 1,
        }}
        transition={{
          duration: 0.3,
          ease: [0.4, 0, 0.2, 1],
        }}
      >
        <path d='M12 5V19M5 12H19' stroke='white' strokeWidth='2.5' strokeLinecap='round' />
      </motion.svg>

      {/* Dragging State Text */}
      <motion.span
        className='text-sm font-semibold whitespace-nowrap font-sans absolute'
        initial={{ opacity: 0 }}
        animate={{ opacity: isDragging ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        Drop to add task
      </motion.span>

      {/* Ripple Effect on Hover */}
      {isHovered && !isDragging && (
        <motion.div
          className='absolute inset-0 rounded-full bg-whitepointer-events-none'
          initial={{ scale: 0, opacity: 0.3 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      )}
    </motion.button>
  );
};

export default MagicButton;

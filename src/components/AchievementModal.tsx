/**
 * Achievement Modal Component
 *
 * Displays unlocked achievements with celebration animation
 */

import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Achievement } from '../services/AchievementService';
import { useTranslation } from '../i18n';

interface AchievementModalProps {
  isOpen: boolean;
  achievements: Achievement[];
  onClose: () => void;
}

const AchievementModal: React.FC<AchievementModalProps> = ({ isOpen, achievements, onClose }) => {
  const { language } = useTranslation();

  if (achievements.length === 0) return null;

  const achievement = achievements[0]; // Show first achievement
  const title = language === 'zh' ? achievement.titleZh : achievement.titleEn;
  const description = language === 'zh' ? achievement.descriptionZh : achievement.descriptionEn;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className='fixed inset-0 bg-black/50 backdrop-blur-sm z-50'
          />

          {/* Modal */}
          <div className='fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none'>
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 20,
              }}
              className='glass-panel max-w-md w-full p-8 text-center pointer-events-auto'
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className='absolute top-4 right-4 p-1 rounded-lg hover:bg-surface-secondary transition-colors'
              >
                <XMarkIcon className='w-5 h-5 text-text-tertiary' />
              </button>

              {/* Celebration animation */}
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  repeatDelay: 2,
                }}
                className='text-8xl mb-6'
              >
                {achievement.icon}
              </motion.div>

              {/* Title */}
              <h2 className='text-2xl font-serif font-semibold text-text-primary mb-2'>
                {language === 'zh' ? '成就解锁！' : 'Achievement Unlocked!'}
              </h2>

              {/* Achievement name */}
              <div className='text-xl font-medium text-accent-primary mb-4'>{title}</div>

              {/* Description */}
              <p className='text-text-secondary mb-6'>{description}</p>

              {/* Multiple achievements indicator */}
              {achievements.length > 1 && (
                <p className='text-sm text-text-tertiary mb-4'>
                  {language === 'zh'
                    ? `还有 ${achievements.length - 1} 个成就已解锁`
                    : `+${achievements.length - 1} more achievement${achievements.length - 1 > 1 ? 's' : ''} unlocked`}
                </p>
              )}

              {/* Close button */}
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className='px-6 py-3 bg-accent-primary text-white rounded-lg hover:bg-accent-dark transition-colors font-medium'
              >
                {language === 'zh' ? '继续' : 'Continue'}
              </motion.button>

              {/* Confetti particles */}
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className='absolute w-2 h-2 rounded-full'
                  style={{
                    background: `hsl(${Math.random() * 360}, 70%, 60%)`,
                    left: '50%',
                    top: '20%',
                  }}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{
                    x: (Math.random() - 0.5) * 400,
                    y: Math.random() * 400,
                    opacity: 0,
                  }}
                  transition={{
                    duration: 1.5,
                    delay: Math.random() * 0.3,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AchievementModal;

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../../store';
import { ONBOARDING_STEPS, SAMPLE_TASKS } from '../../constants/sampleTasks';
import { XMarkIcon } from '@heroicons/react/24/outline';
import OnboardingStep from './OnboardingStep';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const OnboardingModal = ({ isOpen, onClose }: OnboardingModalProps) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [shouldLoadSamples, setShouldLoadSamples] = useState(true);
  const { setHasCompletedOnboarding, addTask } = useTaskStore();

  const currentStep = ONBOARDING_STEPS[currentStepIndex];
  const isLastStep = currentStepIndex === ONBOARDING_STEPS.length - 1;
  const isFirstStep = currentStepIndex === 0;

  const handleNext = () => {
    if (isLastStep) {
      handleComplete();
    } else {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (!isFirstStep) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    // Load sample tasks if user wants them
    if (shouldLoadSamples) {
      SAMPLE_TASKS.forEach((task) => {
        addTask(task);
      });
    }

    // Mark onboarding as completed
    setHasCompletedOnboarding(true);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleSkip}
            className='fixed inset-0 bg-stone-950/80 backdrop-blur-sm z-50'
          />

          {/* Modal */}
          <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className='bg-stone-50 dark:bg-stone-900 rounded-2xl shadow-premium-xl max-w-2xl w-full max-h-[90vh] overflow-hidden'
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className='relative px-8 pt-8 pb-4 border-b border-stone-200 dark:border-stone-800'>
                <button
                  onClick={handleSkip}
                  className='absolute top-4 right-4 p-2 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors'
                  aria-label='Skip onboarding'
                >
                  <XMarkIcon className='w-5 h-5 text-stone-500' />
                </button>

                <div className='flex items-center justify-between mb-4'>
                  <h2 className='text-2xl font-serif font-semibold text-stone-900 dark:text-stone-100'>
                    Getting Started
                  </h2>
                  <div className='flex gap-2'>
                    {ONBOARDING_STEPS.map((_, index) => (
                      <div
                        key={index}
                        className={`h-2 rounded-full transition-all ${
                          index === currentStepIndex
                            ? 'w-8 bg-nobel-gold'
                            : index < currentStepIndex
                              ? 'w-2 bg-nobel-gold/50'
                              : 'w-2 bg-stone-300 dark:bg-stone-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className='p-8 overflow-y-auto max-h-[calc(90vh-200px)]'>
                <AnimatePresence mode='wait'>
                  <motion.div
                    key={currentStepIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <OnboardingStep step={currentStep} />

                    {/* Sample tasks option on first step */}
                    {isFirstStep && (
                      <div className='mt-8 p-4 bg-stone-100 dark:bg-stone-800 rounded-lg'>
                        <label className='flex items-start gap-3 cursor-pointer group'>
                          <input
                            type='checkbox'
                            checked={shouldLoadSamples}
                            onChange={(e) => setShouldLoadSamples(e.target.checked)}
                            className='mt-1 w-4 h-4 rounded border-stone-300 dark:border-stone-600 text-nobel-gold focus:ring-nobel-gold focus:ring-offset-0'
                          />
                          <div className='flex-1'>
                            <p className='font-medium text-stone-900 dark:text-stone-100 group-hover:text-nobel-gold transition-colors'>
                              Load sample tasks
                            </p>
                            <p className='text-sm text-stone-600 dark:text-stone-400 mt-1'>
                              Add example tasks to help you learn the app features
                            </p>
                          </div>
                        </label>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className='px-8 py-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between'>
                <button
                  onClick={handleSkip}
                  className='px-4 py-2 text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors'
                >
                  Skip tour
                </button>

                <div className='flex gap-3'>
                  {!isFirstStep && (
                    <button
                      onClick={handleBack}
                      className='px-5 py-2 text-sm font-medium text-stone-700 dark:text-stone-300 bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 rounded-lg transition-colors'
                    >
                      Back
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    className='px-5 py-2 text-sm font-medium text-stone-50 bg-nobel-gold hover:bg-nobel-gold-dark rounded-lg transition-colors shadow-sm'
                  >
                    {isLastStep ? 'Get Started' : 'Next'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default OnboardingModal;

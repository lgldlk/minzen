import { OnboardingStep as OnboardingStepType } from '../../constants/sampleTasks';

interface OnboardingStepProps {
  step: OnboardingStepType;
}

const OnboardingStep = ({ step }: OnboardingStepProps) => {
  return (
    <div className='text-center'>
      {/* Illustration */}
      {step.illustration && <div className='text-6xl mb-6 animate-pulse-gentle'>{step.illustration}</div>}

      {/* Title */}
      <h3 className='text-2xl font-serif font-semibold text-stone-900 dark:text-stone-100 mb-4'>{step.title}</h3>

      {/* Description */}
      <p className='text-lg text-stone-600 dark:text-stone-400 leading-relaxed max-w-xl mx-auto'>{step.description}</p>

      {/* Action hint */}
      {step.action && (
        <div className='mt-8 p-4 bg-nobel-gold/10 border border-nobel-gold/20 rounded-lg'>
          <p className='text-sm font-medium text-nobel-gold-dark dark:text-nobel-gold mb-2'>{step.action.label}</p>
          <p className='text-sm text-stone-600 dark:text-stone-400'>{step.action.hint}</p>
        </div>
      )}
    </div>
  );
};

export default OnboardingStep;

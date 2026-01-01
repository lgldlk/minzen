import { motion } from 'framer-motion';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * EmptyState Component
 *
 * A reusable component for displaying empty states across different views.
 * Features a fade-in animation with an icon, title, description, and optional action button.
 *
 * @param icon - An emoji or icon character to display
 * @param title - The main heading for the empty state
 * @param description - A brief description or hint for the user
 * @param action - Optional action button with label and onClick handler
 */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className='text-center py-24'
    >
      <div className='text-7xl mb-6 opacity-40 grayscale'>{icon}</div>
      <h3 className='font-serif text-2xl font-semibold mb-3 text-text-primary'>{title}</h3>
      <p className='font-sans text-base text-text-secondary'>{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className='mt-6 px-6 py-2 bg-accent-gold text-text-primary font-medium rounded-lg hover:bg-opacity-90 transition-all'
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
}

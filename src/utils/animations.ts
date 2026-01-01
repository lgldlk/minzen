import { Variants } from 'framer-motion';

/**
 * Animation Presets
 *
 * Centralized animation configurations for Framer Motion to ensure
 * consistent animation behavior across the application.
 *
 * Usage:
 * ```tsx
 * <motion.div {...ANIMATIONS.fadeInFromTop}>
 *   Content
 * </motion.div>
 * ```
 */
export const ANIMATIONS = {
  /**
   * Fade in from top - commonly used for empty states and view content
   */
  fadeInFromTop: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
  },

  /**
   * Fade in from bottom - used for UI elements appearing from below
   */
  fadeInFromBottom: {
    initial: { opacity: 0, y: -30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
  },

  /**
   * Slide from left - used for panels and modal exits
   */
  slideFromLeft: {
    initial: { opacity: 0, x: -100 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -100 },
    transition: { type: 'spring', stiffness: 300, damping: 30 },
  },

  /**
   * Slide from right - used for panels and modals entering
   */
  slideFromRight: {
    initial: { opacity: 0, x: 100 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 100 },
    transition: { type: 'spring', stiffness: 300, damping: 30 },
  },

  /**
   * Scale hover effect - commonly used for interactive cards and buttons
   */
  scaleHover: {
    whileHover: { scale: 1.03, y: -2 },
    whileTap: { scale: 0.97 },
  },

  /**
   * Gentle scale hover - subtler hover effect
   */
  gentleScaleHover: {
    whileHover: { scale: 1.01 },
    whileTap: { scale: 0.99 },
  },

  /**
   * List item animation - used for items in lists
   */
  listItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, x: -100 },
    transition: { duration: 0.3 },
  },

  /**
   * Fade in - simple opacity animation
   */
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3 },
  },

  /**
   * Scale up - grows from center
   */
  scaleUp: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
    transition: { duration: 0.2 },
  },
} as const;

/**
 * Stagger Animation Variants
 *
 * Used for animating lists where items appear sequentially.
 *
 * Usage:
 * ```tsx
 * <motion.ul variants={STAGGER_VARIANTS.container} initial="initial" animate="animate">
 *   <motion.li variants={STAGGER_VARIANTS.item}>Item 1</motion.li>
 *   <motion.li variants={STAGGER_VARIANTS.item}>Item 2</motion.li>
 * </motion.ul>
 * ```
 */
export const STAGGER_VARIANTS: Variants = {
  container: {
    transition: {
      staggerChildren: 0.1,
    },
  },
  item: ANIMATIONS.listItem,
};

/**
 * Spring Physics Presets
 *
 * Commonly used spring configurations for natural-feeling animations.
 */
export const SPRING_CONFIGS = {
  /**
   * Bouncy spring - energetic and playful
   */
  bouncy: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 20,
  },

  /**
   * Smooth spring - balanced and natural
   */
  smooth: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 30,
  },

  /**
   * Stiff spring - quick and snappy
   */
  stiff: {
    type: 'spring' as const,
    stiffness: 500,
    damping: 35,
  },

  /**
   * Gentle spring - slow and fluid
   */
  gentle: {
    type: 'spring' as const,
    stiffness: 200,
    damping: 25,
  },
};

/**
 * Easing Functions
 *
 * Custom cubic-bezier easing curves for non-spring animations.
 */
export const EASINGS = {
  /**
   * Material Design standard easing
   */
  standard: [0.4, 0, 0.2, 1],

  /**
   * Ease out - starts fast, ends slow
   */
  easeOut: [0, 0, 0.2, 1],

  /**
   * Ease in - starts slow, ends fast
   */
  easeIn: [0.4, 0, 1, 1],

  /**
   * Ease in-out - slow at both ends
   */
  easeInOut: [0.4, 0, 0.6, 1],
} as const;

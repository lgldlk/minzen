import { Task } from '../types';

/**
 * Sample tasks for onboarding demonstration
 * These tasks showcase different features of the app
 */
export const SAMPLE_TASKS: Omit<Task, 'id' | 'createdAt' | 'completedAt'>[] = [
  {
    title: 'Welcome to Minzen!',
    notes: 'This is a sample task. Click on it to see more details, or double-click the title to edit inline.',
    status: 'inbox',
    completed: false,
    position: 0,
    tags: [
      { id: crypto.randomUUID(), name: 'welcome' },
      { id: crypto.randomUUID(), name: 'tutorial' },
    ],
  },
  {
    title: 'Try natural language: Buy milk tomorrow 3pm #shopping',
    notes: 'Type this in the quick entry to see automatic date and tag parsing!',
    status: 'inbox',
    completed: false,
    position: 1,
    tags: [{ id: crypto.randomUUID(), name: 'tutorial' }],
  },
  {
    title: 'Drag tasks to reorder them',
    notes: 'Click and hold the drag handle on the left to reorder tasks.',
    status: 'today',
    completed: false,
    position: 2,
    tags: [{ id: crypto.randomUUID(), name: 'tutorial' }],
    dueDate: new Date().toISOString(),
  },
  {
    title: 'Complete this task!',
    notes: 'Click the checkbox to mark this as done. Watch it move to the Logbook.',
    status: 'today',
    completed: false,
    position: 3,
    tags: [{ id: crypto.randomUUID(), name: 'tutorial' }],
    dueDate: new Date().toISOString(),
  },
  {
    title: 'Plan for next week',
    notes: 'Use the Upcoming view to see tasks scheduled for the future.',
    status: 'upcoming',
    completed: false,
    position: 4,
    tags: [{ id: crypto.randomUUID(), name: 'planning' }],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

/**
 * Onboarding steps configuration
 */
export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  illustration?: string;
  action?: {
    label: string;
    hint: string;
  };
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Minzen',
    description:
      "A beautiful, intelligent task manager built for focus and clarity. Let's take a quick tour to get you started.",
    illustration: '🧘',
  },
  {
    id: 'quick-entry',
    title: 'Quick Entry',
    description:
      'Press ⌘+K (Ctrl+K on Windows) to quickly add tasks. Try typing "Buy milk tomorrow 3pm #shopping" to see automatic parsing of dates and tags.',
    action: {
      label: 'Try it now',
      hint: 'Press ⌘+K to open Quick Entry',
    },
  },
  {
    id: 'views',
    title: 'Organize with GTD Views',
    description:
      'Tasks flow through different views: Inbox for capture, Today for focus, Upcoming for planning, Anytime and Someday for later.',
    illustration: '📋',
  },
  {
    id: 'features',
    title: 'Powerful Features',
    description:
      'Drag to reorder, ⌘+Z to undo, ⌘+F to search. Click any task for details. Use Projects and Areas to organize by context.',
    illustration: '✨',
  },
];

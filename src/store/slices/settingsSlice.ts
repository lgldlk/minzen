import { StateCreator } from 'zustand';
import { Language, Theme, ThemeCustomization } from '../../types';
import { STORAGE_KEYS } from '../../constants';
import { getTauriStore, isTauri } from '../../tauri';
import { PersistableState } from '../utils/persistenceHelper';

/**
 * Settings Slice State
 */
export interface SettingsSlice {
  language: Language;
  theme: Theme;
  themeCustomization: ThemeCustomization;
  hasCompletedOnboarding: boolean;

  // Settings operations
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  setThemeCustomization: (customization: Partial<ThemeCustomization>) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
}

/**
 * Create Settings Slice
 *
 * Handles user preferences for language and theme.
 * Changes are automatically persisted via the persistence slice.
 */
/**
 * Apply theme to DOM
 */
function applyTheme(theme: Theme) {
  if (theme === 'auto') {
    // Detect system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

/**
 * Apply theme customization to DOM
 */
function applyThemeCustomization(customization: ThemeCustomization) {
  const root = document.documentElement;

  // Apply accent color
  if (customization.accentColor) {
    root.style.setProperty('--color-accent-primary', customization.accentColor);
  }

  // Apply font size
  if (customization.fontSize) {
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
    };
    root.style.setProperty('--font-size-base', fontSizeMap[customization.fontSize]);
  }

  // Apply density
  if (customization.density) {
    const densityMap = {
      compact: '0.75',
      comfortable: '1',
      spacious: '1.25',
    };
    root.style.setProperty('--spacing-scale', densityMap[customization.density]);
  }
}

/**
 * Save settings to storage
 */
async function saveSettings(state: {
  language: Language;
  theme: Theme;
  themeCustomization: ThemeCustomization;
  hasCompletedOnboarding: boolean;
}) {
  try {
    const store = await getTauriStore();
    if (store && isTauri()) {
      await store.set('settings', state);
      await store.save();
    } else {
      // Fallback to localStorage
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state));
    }
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

export const createSettingsSlice: StateCreator<SettingsSlice & PersistableState, [], [], SettingsSlice> = (
  set,
  get
) => ({
  // Default to English and auto theme
  language: 'en',
  theme: 'auto',
  themeCustomization: {
    fontSize: 'medium',
    density: 'comfortable',
  },
  hasCompletedOnboarding: false,

  setLanguage: (language) => {
    set((state: SettingsSlice & PersistableState) => {
      const newState = { language };

      // Save settings
      saveSettings({
        language,
        theme: state.theme,
        themeCustomization: state.themeCustomization,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
      });

      return newState;
    });
  },

  setTheme: (theme) => {
    set((state: SettingsSlice & PersistableState) => {
      const newState = { theme };

      // Apply theme to DOM
      applyTheme(theme);

      // Save settings
      saveSettings({
        language: state.language,
        theme,
        themeCustomization: state.themeCustomization,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
      });

      return newState;
    });
  },

  setThemeCustomization: (customization) => {
    set((state: SettingsSlice & PersistableState) => {
      const newThemeCustomization = {
        ...state.themeCustomization,
        ...customization,
      };
      const newState = { themeCustomization: newThemeCustomization };

      // Apply customization to DOM
      applyThemeCustomization(newThemeCustomization);

      // Save settings
      saveSettings({
        language: state.language,
        theme: state.theme,
        themeCustomization: newThemeCustomization,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
      });

      return newState;
    });
  },

  toggleLanguage: () => {
    const currentLanguage = get().language;
    const newLanguage: Language = currentLanguage === 'en' ? 'zh' : 'en';
    get().setLanguage(newLanguage);
  },

  toggleTheme: () => {
    const currentTheme = get().theme;
    let newTheme: Theme;

    // Cycle through: auto -> light -> dark -> auto
    if (currentTheme === 'auto') {
      newTheme = 'light';
    } else if (currentTheme === 'light') {
      newTheme = 'dark';
    } else {
      newTheme = 'auto';
    }

    get().setTheme(newTheme);
  },

  setHasCompletedOnboarding: (completed) => {
    set((state: SettingsSlice & PersistableState) => {
      const newState = { hasCompletedOnboarding: completed };

      // Save settings
      saveSettings({
        language: state.language,
        theme: state.theme,
        themeCustomization: state.themeCustomization,
        hasCompletedOnboarding: completed,
      });

      return newState;
    });
  },
});

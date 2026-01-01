/**
 * Translation key types for type-safe translations
 */
export interface Translations {
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    confirm: string;
    close: string;
    add: string;
    search: string;
    settings: string;
    done: string;
    back: string;
    next: string;
    previous: string;
    loading: string;
    saving: string;
    saved: string;
    error: string;
    success: string;
    yes: string;
    no: string;
    justNow: string;
    minutesAgo: string;
    hoursAgo: string;
    daysAgo: string;
  };
  views: {
    inbox: string;
    today: string;
    upcoming: string;
    anytime: string;
    someday: string;
    logbook: string;
    search: string;
    dashboard: string;
    later: string;
  };
  tasks: {
    newTask: string;
    taskTitle: string;
    taskNotes: string;
    dueDate: string;
    reminder: string;
    status: string;
    priority: string;
    completed: string;
    incomplete: string;
    noTasks: string;
    addTask: string;
    deleteTask: string;
    completeTask: string;
    moveTask: string;
    moveToProject: string;
    moveToArea: string;
    editTask: string;
    taskDetails: string;
    addChecklist: string;
    checklistItem: string;
    addChecklistItem: string;
  };
  projects: {
    projects: string;
    newProject: string;
    projectName: string;
    projectNotes: string;
    deleteProject: string;
    editProject: string;
    noProjects: string;
    addToProject: string;
  };
  areas: {
    areas: string;
    newArea: string;
    areaName: string;
    deleteArea: string;
    editArea: string;
    noAreas: string;
  };
  tags: {
    tags: string;
    newTag: string;
    tagName: string;
    deleteTag: string;
    noTags: string;
    addTag: string;
  };
  shortcuts: {
    keyboardShortcuts: string;
    search: string;
    newTask: string;
    toggleTheme: string;
    settings: string;
    quickEntry: string;
    navigation: string;
    actions: string;
    help: string;
    escape: string;
    // Navigation shortcuts
    inboxView: string;
    todayView: string;
    upcomingView: string;
    anytimeView: string;
    somedayView: string;
    logbookView: string;
    // Task operations
    toggleComplete: string;
    deleteTask: string;
    editTask: string;
    multiSelect: string;
    // Editing shortcuts
    undo: string;
    redo: string;
    save: string;
    // Categories
    general: string;
    tasks: string;
    editing: string;
    // Helper text
    pressKeyForHelp: string;
  };
  actions: {
    undo: string;
    redo: string;
  };
  settings: {
    title: string;
    language: string;
    theme: string;
    appearance: string;
    preferences: string;
    lightTheme: string;
    darkTheme: string;
    autoTheme: string;
    chooseLanguage: string;
    chooseTheme: string;
    customization: string;
    accentColor: string;
    fontSize: string;
    density: string;
    small: string;
    medium: string;
    large: string;
    compact: string;
    comfortable: string;
    spacious: string;
    dataManagement: string;
    exportData: string;
    importData: string;
    exportJSON: string;
    exportCSV: string;
    importJSON: string;
    importing: string;
    exportSuccess: string;
    importSuccess: string;
    importError: string;
    importWarnings: string;
    importConfirm: string;
    dataWarning: string;
    currentData: string;
  };
  notifications: {
    taskCreated: string;
    taskUpdated: string;
    taskDeleted: string;
    taskCompleted: string;
    taskCreateFailed: string;
    taskUpdateFailed: string;
    projectCreated: string;
    projectUpdated: string;
    projectDeleted: string;
    projectCreateFailed: string;
    projectUpdateFailed: string;
    areaCreated: string;
    areaUpdated: string;
    areaDeleted: string;
    areaCreateFailed: string;
    areaUpdateFailed: string;
    tagCreated: string;
    tagUpdated: string;
    tagDeleted: string;
    tagCreateFailed: string;
    tagUpdateFailed: string;
    saveError: string;
    saveSuccess: string;
    operationRolledBack: string;
    validationError: string;
    unexpectedError: string;
  };
  dates: {
    today: string;
    tomorrow: string;
    yesterday: string;
    thisWeek: string;
    nextWeek: string;
    overdue: string;
    noDueDate: string;
    setDate: string;
    clearDate: string;
  };
  batch: {
    selectAll: string;
    deselectAll: string;
    selectedCount: string;
    batchActions: string;
    batchComplete: string;
    batchDelete: string;
    batchMove: string;
  };
  empty: {
    noTasksInbox: string;
    noTasksToday: string;
    noTasksUpcoming: string;
    noTasksAnytime: string;
    noTasksSomeday: string;
    noTasksCompleted: string;
    noSearchResults: string;
    startAdding: string;
  };
}

export type TranslationKey = keyof Translations;

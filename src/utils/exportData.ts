import { Task, Project, Area, Tag } from '../types';

export interface ExportData {
  version: string;
  exportDate: string;
  tasks: Task[];
  projects: Project[];
  areas: Area[];
  tags: Tag[];
}

/**
 * Export data to JSON format
 */
export function exportToJSON(tasks: Task[], projects: Project[], areas: Area[], tags: Tag[]): string {
  const exportData: ExportData = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    tasks,
    projects,
    areas,
    tags,
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Export data to CSV format (tasks only for simplicity)
 */
export function exportToCSV(tasks: Task[]): string {
  // CSV Headers
  const headers = [
    'ID',
    'Title',
    'Status',
    'Completed',
    'Due Date',
    'Created At',
    'Completed At',
    'Notes',
    'Project ID',
    'Area ID',
    'Tags',
    'Reminder Time',
  ];

  // Convert tasks to CSV rows
  const rows = tasks.map((task) => {
    return [
      task.id,
      `"${task.title.replace(/"/g, '""')}"`, // Escape quotes
      task.status,
      task.completed ? 'true' : 'false',
      task.dueDate || '',
      task.createdAt,
      task.completedAt || '',
      task.notes ? `"${task.notes.replace(/"/g, '""')}"` : '',
      task.projectId || '',
      task.areaId || '',
      task.tags ? task.tags.map((t) => t.name).join(';') : '',
      task.reminderTime || '',
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Download data as a file
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export all data to JSON file
 */
export function exportDataToFile(
  tasks: Task[],
  projects: Project[],
  areas: Area[],
  tags: Tag[],
  format: 'json' | 'csv' = 'json'
) {
  const timestamp = new Date().toISOString().split('T')[0];

  if (format === 'json') {
    const jsonContent = exportToJSON(tasks, projects, areas, tags);
    downloadFile(jsonContent, `minzen-backup-${timestamp}.json`, 'application/json');
  } else if (format === 'csv') {
    const csvContent = exportToCSV(tasks);
    downloadFile(csvContent, `minzen-tasks-${timestamp}.csv`, 'text/csv');
  }
}

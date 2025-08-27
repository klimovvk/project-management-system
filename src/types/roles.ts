export interface UserRole {
  id: string;
  name: string;
  permissions: string[];
  description?: string;
}

export interface User {
  id: string;
  name: string;
  roleId: string;
}

export const PERMISSIONS = {
  MEETING_CREATE: 'meeting.create',
  MEETING_EDIT: 'meeting.edit',
  MEETING_DELETE: 'meeting.delete',
  MEETING_VIEW: 'meeting.view',
  TASK_CREATE: 'task.create',
  TASK_EDIT: 'task.edit',
  TASK_DELETE: 'task.delete',
  TASK_VIEW: 'task.view',
  PROJECT_CREATE: 'project.create',
  PROJECT_EDIT: 'project.edit',
  PROJECT_DELETE: 'project.delete',
  PROJECT_VIEW: 'project.view'
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];
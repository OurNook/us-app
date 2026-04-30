export type Role = 'dominant' | 'submissive' | 'switch';

export type TaskStatus = 'pending' | 'complete' | 'failed' | 'excused';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
  assignedBy: Role;
}

export interface JournalEntry {
  id: string;
  content: string;
  mood?: number; // 1–5
  createdAt: string;
  isPrivate: boolean;
  authorRole: Role;
}

export interface DynamicProfile {
  id: string;
  displayName: string;
  role: Role;
  pronouns?: string;
  joinedAt: string;
}

export interface DynamicAgreement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

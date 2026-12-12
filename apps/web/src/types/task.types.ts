export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: "pending" | "in_progress" | "completed";
  created_at: string;
  workspaceId: number;
}

export interface TaskResponse {
  status: string;
  data: Task[];
  pagination: {
    page: number;
    limit: number;
    totalTasks: number;
    totalPages: number;
  };
}

export interface CreateTaskData {
    title: string;
    description?: string;
    workspaceId: number
}

export interface UpdateTaskData {
  title?: string,
  description?: string,
  status?: 'pending' | 'in_progress' | 'completed'
}

export interface WorkspaceTasksResponse {
  status: string;
  pagination: {
    page: number;
    limit: number;
    totalTasks: number;
    totalPages: number;
  },
  data: Task[];
}
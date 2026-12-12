import api from "./api";
import type {
  Task,
  TaskResponse,
  CreateTaskData,
  UpdateTaskData,
} from "../types/task.types";

export const getUserTasks = async (
  page = 1,
  limit = 10,
  status?: string,
  search?: string,
) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) {
    params.append("status", status);
  }

  if (search?.trim()) {
    params.append("search", search.trim());
  }

  const response = await api.get<TaskResponse>(`/tasks?${params.toString()}`);

  return response.data;
};

export const createTask = async (taskData: CreateTaskData): Promise<Task> => {
  const response = await api.post<{
    status: string;
    message: string;
    data: Task;
  }>("/tasks", taskData);

  return response.data.data;
};

export const updateTask = async (
  taskId: number,
  taskData: UpdateTaskData,
): Promise<Task> => {
  const response = await api.patch<{
    status: string;
    message: string;
    data: Task;
  }>(`/tasks/${taskId}`, taskData);

  return response.data.data;
};

export const deleteTask = async (taskId: number): Promise<Task> => {
  const response = await api.delete<{
    status: string;
    message: string;
    data: Task;
  }>(`/tasks/${taskId}`);

  return response.data.data;
};

export const getWorkspaceTasks = async (
  workspaceId: number,
  page = 1,
  limit = 10,
  status?: string,
) => {
  const params = new URLSearchParams();

  params.append("page", String(page));
  params.append("limit", String(limit));

  if (status) {
    params.append("status", status);
  }

  const response = await api.get(
    `/tasks/workspace/${workspaceId}?${params.toString()}`,
  );

  return response.data;
};

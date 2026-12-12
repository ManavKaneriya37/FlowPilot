import api from "./api";
import type {
  WorkspaceResponse,
  WorkspaceDetailsResponse,
  WorkspaceMembersResponse,
} from "../types/workspace.types";

export const getUserWorkspaces = async () => {
  const response = await api.get<WorkspaceResponse>("/workspaces/mine");

  return response.data.data;
};

export const createWorkspace = async (name: string) => {
  const response = await api.post("/workspaces", { name });

  return response.data.data;
};

export const getWorkspaceById = async (workspaceId: number) => {
  const response = await api.get<WorkspaceDetailsResponse>(
    `/workspaces/${workspaceId}`,
  );

  return response.data.data;
};

export const getWorkspaceMemebers = async (workspaceId: number) => {
  const response = await api.get<WorkspaceMembersResponse>(
    `/workspaces/${workspaceId}/members`,
  );

  return response.data.data;
};

export const addWorkspaceMember = async (
  workspaceId: number,
  userId: number,
  role: "admin" | "member",
) => {
  const response = await api.post(`/workspaces/${workspaceId}/members`, {
    newUserId: userId,
    role,
  });

  return response.data.data;
};

export const removeWorkspaceMember = async (
  workspaceId: number,
  memberUserId: number,
) => {
  const response = await api.delete(
    `/workspaces/${workspaceId}/members/${memberUserId}`,
  );

  return response.data;
};

export const updateWorkspaceMemberRole = async (
  workspaceId: number,
  memberUserId: number,
  role: "admin" | "member",
) => {
  const response = await api.patch(
    `/workspaces/${workspaceId}/members/${memberUserId}/role`,
    { role },
  );

  return response.data;
};

import api from "./api";
import type { WorkspaceResponse } from "../types/workspace.types";

export const getUserWorkspaces = async () => {
  const response = await api.get<WorkspaceResponse>("/workspaces/mine");

  return response.data.data;
};

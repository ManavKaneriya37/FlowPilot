export interface Workspace {
  id: number;
  name: string;
  created_at: string;
  role: "owner" | "admin" | "member";
}

export interface WorkspaceResponse {
  status: string;
  total: number;
  data: Workspace[];
}

export interface WorkspaceDetailsResponse {
  status: string;
  data: Workspace;
}

export interface WorkspaceMemeber {
  user_id: number;
  name: string;
  email: string;
  role: "owner" | "admin" | "member";
  joined_at: string;
}

export interface WorkspaceMembersResponse {
  status: string;
  data: WorkspaceMemeber[];
}

export interface AddWorkspaceMemberRequest {
  userId: number;
  role: "admin" | "member";
}

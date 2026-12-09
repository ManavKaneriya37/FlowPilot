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

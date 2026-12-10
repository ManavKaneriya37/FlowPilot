export interface DashboardStats {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  total_workspaces: number;
}

export interface DashboardStatsResponse {
  status: string;
  data: DashboardStats;
}

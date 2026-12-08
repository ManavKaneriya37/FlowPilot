import pool from "../config/db";

export const getDashboardStats = async (userId: number) => {
  const result = await pool.query(
    `
            SELECT COUNT(t.id)::int AS total_tasks,
            COUNT(t.id) FILTER ( WHERE t.status = 'completed' )::int as completed_tasks,
            COUNT(t.id) FILTER ( WHERE t.status = 'pending' )::int as pending_tasks,
            COUNT(t.id) FILTER ( WHERE t.status = 'in_progress')::int as in_progress_tasks

            FROM tasks t
            INNER JOIN workspace_members wm
                ON t.workspace_id = wm.workspace_id
            WHERE wm.user_id = $1
        `,
    [userId],
  );

  const workspaceResult = await pool.query(
    `
        SELECT COUNT(*)::int as total_workspaces
        FROM workspace_members
        WHERE user_id = $1
    `,
    [userId],
  );

  return {
    ...result.rows[0],
    total_workspaces: workspaceResult.rows[0].total_workspaces,
  };
};

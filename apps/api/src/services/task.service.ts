import pool from "../config/db.js";

export const getUserTasks = async (
  userId: number,
  page: number,
  limit: number,
  status?: string,
  search?: string,
) => {
  const offset = (page - 1) * limit;

  const searchTerm = search?.trim() || null;

  const [tasksResult, countResult] = await Promise.all([
    pool.query(
      `SELECT t.*
       FROM tasks t
       INNER JOIN workspace_members wm
         ON t.workspace_id = wm.workspace_id
       WHERE wm.user_id = $1
         AND ($2::text IS NULL OR t.status = $2)
         AND ($3::text IS NULL OR t.title ILIKE '%' || $3 || '%')
       ORDER BY t.created_at DESC, t.id DESC
       LIMIT $4 OFFSET $5`,
      [userId, status ?? null, searchTerm, limit, offset],
    ),

    pool.query(
      `SELECT COUNT(*)
       FROM tasks t
       INNER JOIN workspace_members wm
         ON t.workspace_id = wm.workspace_id
       WHERE wm.user_id = $1
         AND ($2::text IS NULL OR t.status = $2)
         AND ($3::text IS NULL OR t.title ILIKE '%' || $3 || '%')`,
      [userId, status ?? null, searchTerm],
    ),
  ]);

  return {
    tasks: tasksResult.rows,
    totalTasks: Number(countResult.rows[0].count),
  };
};

export const getUserTaskById = async (taskId: number, userId: number) => {
  const result = await pool.query(
    `SELECT t.*
     FROM tasks t
     INNER JOIN workspace_members wm
       ON t.workspace_id = wm.workspace_id
     WHERE t.id = $1
       AND wm.user_id = $2`,
    [taskId, userId],
  );

  return result.rows[0] ?? null;
};

export const createTask = async (
  title: string,
  workspaceId: number,
  userId: number,
  description?: string,
) => {
  const result = await pool.query(
    `INSERT INTO tasks (title, workspace_id, description)
     SELECT $1, $2, $3
     WHERE EXISTS (
       SELECT 1
       FROM workspace_members
       WHERE workspace_id = $2
         AND user_id = $4
     )
     RETURNING *`,
    [title, workspaceId, description ?? null, userId],
  );

  return result.rows[0] ?? null;
};

export const updateTask = async (
  id: number,
  userId: number,
  title?: string,
  description?: string | null,
  status?: string,
) => {
  const result = await pool.query(
    `UPDATE tasks t
   SET
     title = CASE WHEN $3 THEN $4 ELSE t.title END,
     description = CASE WHEN $5 THEN $6 ELSE t.description END,
     status = CASE WHEN $7 THEN $8 ELSE t.status END
   WHERE t.id = $1
     AND EXISTS (
       SELECT 1
       FROM workspace_members wm
       WHERE wm.workspace_id = t.workspace_id
         AND wm.user_id = $2
     )
   RETURNING t.*`,
    [
      id,
      userId,
      title !== undefined,
      title ?? null,
      description !== undefined,
      description ?? null,
      status !== undefined,
      status ?? null,
    ],
  );

  return result.rows[0] ?? null;
};

export const deleteTask = async (id: number, userId: number) => {
  const result = await pool.query(
    `DELETE FROM tasks t
     WHERE t.id = $1
       AND EXISTS (
         SELECT 1
         FROM workspace_members wm
         WHERE wm.workspace_id = t.workspace_id
           AND wm.user_id = $2
           AND wm.role IN ('owner', 'admin')
       )
     RETURNING t.*`,
    [id, userId],
  );

  return result.rows[0] ?? null;
};

export const getWorkspaceTasks = async (
  workspaceId: number,
  page: number,
  limit: number,
  status?: string,
) => {
  const offset = (page - 1) * limit;

  const [tasksResult, countResult] = await Promise.all([
    pool.query(
      `SELECT *
       FROM tasks
       WHERE workspace_id = $1
         AND ($2::text IS NULL OR status = $2)
       ORDER BY created_at DESC, id DESC
       LIMIT $3 OFFSET $4`,
      [workspaceId, status ?? null, limit, offset],
    ),

    pool.query(
      `SELECT COUNT(*)
       FROM tasks
       WHERE workspace_id = $1
         AND ($2::text IS NULL OR status = $2)`,
      [workspaceId, status ?? null],
    ),
  ]);

  return {
    tasks: tasksResult.rows,
    totalTasks: Number(countResult.rows[0].count),
  };
};

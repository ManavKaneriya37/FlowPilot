import pool from "../config/db";

export const getTasks = async (
  page: number,
  limit: number,
  status?: string,
) => {
  const offset = (page - 1) * limit;
  const statusFilter = status ?? null;

  const [tasksResult, countResult] = await Promise.all([
    pool.query(
      ` SELECT * FROM tasks
        WHERE ($1::text IS NULL OR status = $1)
        ORDER BY created_at DESC, id DESC
        LIMIT $2 OFFSET $3
      `,
      [statusFilter, limit, offset],
    ),

    pool.query(
      "SELECT COUNT(*) FROM TASKS WHERE ($1::text IS NULL OR status = $1);",
      [statusFilter],
    ),
  ]);

  return {
    tasks: tasksResult.rows,
    totalTasks: Number(countResult.rows[0].count),
  };
};

export const createTask = async (title: string, description?: string) => {
  const result = await pool.query(
    `INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *`,
    [title, description ?? null],
  );

  return result.rows[0];
};

export const getTaskById = async (id: number) => {
  const result = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);

  return result.rows[0] ?? null;
};

export const updateTask = async (
  id: number,
  title?: string,
  description?: string | null,
  status?: string,
) => {
  const result = await pool.query(
    `UPDATE tasks
     SET
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        status = COALESCE($4, status)
      WHERE ID = $1
      RETURNING *
    `,
    [id, title ?? null, description ?? null, status ?? null],
  );

  return result.rows[0] ?? null;
};

export const deleteTask = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM tasks WHERE id = $1 RETURNING *",
    [id],
  );

  return result.rows[0] ?? null;
};

export const getWorkspaceTasks = async (
  workspaceId: number,
  status?: string,
) => {
  const resut = await pool.query(
    `
      SELECT * FROM tasks
      WHERE workspace_id = $1
       AND ($2::text IS NULL OR status = $2)
      ORDER BY created_at DESC, id DESC
    `,
    [workspaceId, status ?? null],
  );

  return resut.rows;
};

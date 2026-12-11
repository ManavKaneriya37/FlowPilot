import pool from "../config/db";

export const createWorkspace = async (name: string, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const workspaceResult = await client.query(
      `
        INSERT INTO workspaces (name, created_by)
        VALUES ($1, $2)
        RETURNING *;
            `,
      [name, userId],
    );

    const workspace = workspaceResult.rows[0];

    await client.query(
      `
        INSERT INTO workspace_members
        (user_id, workspace_id, role)
        VALUES ($1, $2, $3)
            `,
      [userId, workspace.id, "owner"],
    );

    await client.query("COMMIT");

    return workspace;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getUserWorkspaces = async (userId: number) => {
  const result = await pool.query(
    `
            SELECT
                w.id,
                w.name,
                w.created_at,
                wm.role
            FROM workspaces w
            INNER JOIN workspace_members wm
            ON w.id = wm.workspace_id
            WHERE wm.user_id = $1
            ORDER BY w.created_at DESC
        `,
    [userId],
  );

  return result.rows;
};

export const getWorkspaceById = async (workspaceId: number, userId: number) => {
  const result = await pool.query(
    `
      SELECT
        w.id,
        w.name,
        w.created_at,
        wm.role
      FROM workspaces w
      INNER JOIN workspace_members wm
        ON w.id = wm.workspace_id
      WHERE w.id = $1
        AND wm.user_id = $2
    `,
    [workspaceId, userId],
  );

  return result.rows[0] ?? null;
};

export const isWorkspaceMember = async (
  userId: number,
  workspaceId: number,
) => {
  const result = await pool.query(
    `
        SELECT EXISTS (
            SELECT 1 FROM workspace_members 
            WHERE user_id = $1
            AND workspace_id = $2                    
        ) AS is_member
    `,
    [userId, workspaceId],
  );

  return result.rows[0].is_member;
};

export const getWorkspaceMembers = async (workspaceId: number) => {
  const result = await pool.query(
    `
        SELECT
            u.id as user_id,
            u.name,
            u.email,
            wm.role,
            wm.joined_at
        FROM workspace_members wm
        INNER JOIN users u
            ON wm.user_id = u.id
        WHERE wm.workspace_id = $1
        ORDER BY
            CASE wm.role
                WHEN 'owner' THEN 1
                WHEN 'admin' THEN 2
                ELSE 3
            END,
        wm.joined_at ASC
        `,
    [workspaceId],
  );

  return result.rows;
};

export const addWorkspaceMember = async (
  workspaceId: number,
  userId: number,
  role: "admin" | "member",
) => {
  const result = await pool.query(
    `
        INSERT INTO workspace_members 
            (workspace_id, user_id, role) 
        VALUES ($1, $2, $3) RETURNING *;
    `,
    [workspaceId, userId, role],
  );

  return result.rows[0];
};

export const removeWorkspaceMember = async (
  workspaceId: number,
  userId: number,
) => {
  const result = await pool.query(
    `
       DELETE FROM workspace_members
       WHERE workspace_id = $1
            AND user_id = $2
            AND role != 'owner'
        RETURNING * 
    `,
    [workspaceId, userId],
  );

  return result.rows[0] ?? null;
};

export const updateWorkspaceMemberRole = async (
  workspaceId: number,
  userId: number,
  role: "admin" | "member",
) => {
  const result = await pool.query(
    `
        UPDATE workspace_members
        SET role = $3
        WHERE workspace_id = $1
            AND user_id = $2
            AND role != 'owner'
        RETURNING *
    `,
    [workspaceId, userId, role],
  );

  return result.rows[0] ?? null;
};

export const getWorkspaceMemberRole = async (
  userId: number,
  workspaceId: number,
) => {
  const result = await pool.query(
    `
        SELECT role
        FROM workspace_members
        WHERE user_id = $1
            AND workspace_id = $2
    `,
    [userId, workspaceId],
  );

  return result.rows[0]?.role ?? null;
};

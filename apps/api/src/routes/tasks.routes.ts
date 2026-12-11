import { Router } from "express";
import {
  createTask,
  updateTask,
  deleteTask,
  getWorkspaceTasks,
  getUserTasks,
  getUserTaskById,
} from "../services/task.service.js";
import {
  isWorkspaceMember,
  getWorkspaceMemberRole,
} from "../services/workspace.service.js";
import authMiddleware, { AuthRequest } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const status = req.query.status;

    const { search } = req.query;

    if (
      !Number.isInteger(page) ||
      page <= 0 ||
      !Number.isInteger(limit) ||
      limit <= 0 ||
      limit > 100
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid pagination parameters",
      });
    }

    if (
      status !== undefined &&
      (typeof status !== "string" ||
        !["pending", "in_progress", "completed"].includes(status))
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task status",
      });
    }

    if (search !== undefined && typeof search !== "string") {
      return res.status(400).json({
        status: "error",
        message: "Invalid search parameter",
      });
    }

    const result = await getUserTasks(
      userId,
      page,
      limit,
      typeof status === "string" ? status : undefined,
      search,
    );

    res.status(200).json({
      status: "success",
      pagination: {
        page,
        limit,
        totalTasks: result.totalTasks,
        totalPages: Math.ceil(result.totalTasks / limit),
      },
      data: result.tasks,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { title, workspaceId, description } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 200
    ) {
      return res.status(400).json({
        status: "error",
        message: "Title must contain 1–200 characters",
      });
    }

    if (
      typeof workspaceId !== "number" ||
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid workspace id",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Description must be a string",
      });
    }

    const task = await createTask(
      title.trim(),
      workspaceId,
      req.userId!,
      description ?? undefined,
    );

    if (!task) {
      return res.status(403).json({
        status: "error",
        message: "You don't have access to this workspace",
      });
    }

    res.status(201).json({
      status: "success",
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const id = Number(req.params.id);
    const userId = req.userId!;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task ID",
      });
    }

    // Retrieve task
    const task = await getUserTaskById(id, userId);

    if (!task) {
      return res.status(404).json({
        status: "error",
        message: "Task not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: task,
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const id = Number(req.params.id);
    const userId = req.userId!;

    const { title, description, status } = req.body;

    if (
      title === undefined &&
      description === undefined &&
      status === undefined
    ) {
      return res.status(400).json({
        status: "error",
        message: "At least one field is required to update the task",
      });
    }

    // Validate task ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task ID",
      });
    }

    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim() || title.trim().length > 200)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Title must contain 1–200 characters",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Description must be a string or null",
      });
    }

    if (
      status !== undefined &&
      (typeof status !== "string" ||
        !["pending", "in_progress", "completed"].includes(status))
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task status",
      });
    }

    const updatedTask = await updateTask(
      id,
      userId,
      title?.trim(),
      description,
      status,
    );

    if (!updatedTask) {
      return res.status(404).json({
        status: "error",
        message: "Task not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const id = Number(req.params.id);
    const userId = req.userId!;

    // Validate task ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task ID",
      });
    }

    const deletedTask = await deleteTask(id, userId);

    if (!deletedTask) {
      return res.status(404).json({
        status: "error",
        message: "Task not found or you don't have permission to delete it",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task deleted successfully",
      data: deletedTask,
    });
  } catch (error) {
    next(error);
  }
});

router.get(
  "/workspace/:workspaceId",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const userId = req.userId!;
      const { status } = req.query;

      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;

      if (
        !Number.isInteger(page) ||
        page <= 0 ||
        !Number.isInteger(limit) ||
        limit <= 0 ||
        limit > 100
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid pagination parameters",
        });
      }

      if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
        return res.status(400).json({
          status: "error",
          message: "Valid workspace ID is required",
        });
      }

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
          status: "error",
          message: "Valid user ID is required",
        });
      }

      if (
        status !== undefined &&
        (typeof status !== "string" ||
          !["pending", "in_progress", "completed"].includes(status))
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid task status",
        });
      }

      const isMember = await isWorkspaceMember(userId, workspaceId);

      if (!isMember) {
        return res.status(403).json({
          status: "error",
          message: "You don't have access to this workspace",
        });
      }

      const result = await getWorkspaceTasks(
        workspaceId,
        page,
        limit,
        typeof status === "string" ? status : undefined,
      );

      res.status(200).json({
        status: "success",
        pagination: {
          page,
          limit,
          totalTasks: result.totalTasks,
          totalPages: Math.ceil(result.totalTasks / limit),
        },
        data: result.tasks,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;

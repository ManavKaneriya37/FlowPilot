import { Router } from "express";
import {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  getWorkspaceTasks,
} from "../services/task.service.js";
import { isWorkspaceMember } from "../services/workspace.service.js";
import { workerData } from "node:worker_threads";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const status = req.query.status as string | undefined;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid pagination parameters",
      });
    }

    if (
      status !== undefined &&
      !["pending", "in_progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task status",
      });
    }

    const result = await getTasks(page, limit, status);

    const totalPages = Math.ceil(result.totalTasks / limit);

    res.status(200).json({
      status: "success",
      data: result.tasks,
      pagination: {
        currentPage: page,
        limit,
        totalTasks: result.totalTasks,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (typeof title != "string" || title.trim().length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Title is required",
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

    const task = await createTask(title.trim(), description ?? undefined);

    res.status(201).json({
      status: "status",
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task ID",
      });
    }

    const task = await getTaskById(id);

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

router.patch("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, description, status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task ID",
      });
    }

    if (
      title === undefined &&
      description === undefined &&
      status === undefined
    ) {
      return res.status(400).json({
        status: "error",
        message: "At least one field is required",
      });
    }

    if (
      title !== undefined &&
      (typeof title !== "string" || title.trim().length === 0)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Title must be a non-empty string",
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
      !["pending", "in_progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task status",
      });
    }

    const task = await updateTask(id, title?.trim(), description, status);

    if (!task) {
      return res.status(404).json({
        status: "error",
        message: "Task not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid task ID",
      });
    }

    const task = await deleteTask(id);

    if (!task) {
      return res.status(404).json({
        status: "error",
        message: "Task not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/workspace/:workspaceId", async (req, res, next) => {
  try {
    const workspaceId = Number(req.params.workspaceId);
    const userId = Number(req.query.userId)
    const { status } = req.query;

    if (!Number.isInteger(workspaceId) || workspaceId <= 1) {
      return res.status(400).json({
        status: "error",
        message: "Valid workspace ID is required",
      });
    }

    if(!Number.isInteger(userId) || userId <= 0)
    {
      return res.status(400).json({
        status: "error",
        message: "Valid user ID is required"
      })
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

    if(!isMember)
    {
      return res.status(403).json({
        status: "error",
        message: "You don't have access to this workspace"
      })
    }

    const tasks = await getWorkspaceTasks(
      workspaceId,
      typeof status === "string" ? status : undefined,
    );

    res.status(200).json({
      status: "success",
      total: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
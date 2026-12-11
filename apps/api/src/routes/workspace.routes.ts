import { Router } from "express";
const router = Router();
import {
  addWorkspaceMember,
  createWorkspace,
  getUserWorkspaces,
  getWorkspaceMembers,
  isWorkspaceMember,
  removeWorkspaceMember,
  updateWorkspaceMemberRole,
  getWorkspaceMemberRole,
  getWorkspaceById,
} from "../services/workspace.service";

import authMiddleware, { AuthRequest } from "../middlewares/auth.middleware.js";

router.get("/mine", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;

    const workspaces = await getUserWorkspaces(userId);

    res.status(200).json({
      status: "success",
      total: workspaces.length,
      data: workspaces,
    });
  } catch (error) {
    next(error);
  }
});

router.get(
  "/:workspaceId/members",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const userId = req.userId!;

      if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
        return res.status(400).json({
          status: "error",
          message: "Invalid workspace ID",
        });
      }

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
          status: "error",
          message: "Invalid user ID",
        });
      }

      const isMember = await isWorkspaceMember(userId, workspaceId);

      if (!isMember) {
        return res.status(403).json({
          status: "error",
          message: "You don't have access to this workspace",
        });
      }

      const members = await getWorkspaceMembers(workspaceId);

      res.status(200).json({
        status: "success",
        total: members.length,
        data: members,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/:workspaceId/members",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const { newUserId, role } = req.body;
      const userId = req.userId!;

      if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
        return res.status(400).json({
          status: "error",
          message: "Invalid workspace ID",
        });
      }

      if (
        !Number.isInteger(userId) ||
        userId <= 0 ||
        !Number.isInteger(newUserId) ||
        newUserId <= 0
      ) {
        return res.status(400).json({
          status: "error",
          message: "Valid user ID are required",
        });
      }

      if (!["admin", "member"].includes(role)) {
        return res.status(400).json({
          status: "error",
          message: "Role must be admin or member",
        });
      }

      const requesterRole = await getWorkspaceMemberRole(userId, workspaceId);

      if (!["owner", "admin"].includes(requesterRole)) {
        return res.status(403).json({
          status: "error",
          message: "You are not allowed to add members",
        });
      }

      const newMember = await addWorkspaceMember(workspaceId, newUserId, role);

      res.status(201).json({
        status: "success",
        message: "Member added successfully",
        data: newMember,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:workspaceId",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const userId = req.userId!;

      if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
        return res.status(400).json({
          status: "error",
          message: "Invalid workspace ID",
        });
      }

      const workspace = await getWorkspaceById(workspaceId, userId);

      if (!workspace) {
        return res.status(404).json({
          status: "error",
          message: "Workspace not found",
        });
      }

      res.status(200).json({
        status: "success",
        data: workspace,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.post("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { name } = req.body;
    const userId = req.userId!;

    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Workspace name is required",
      });
    }

    const workspace = await createWorkspace(name.trim(), userId);

    res.status(201).json({
      status: "success",
      message: "Workspace created successfully",
      data: workspace,
    });
  } catch (error) {
    next(error);
  }
});

router.delete(
  "/:workspaceId/members/:memberUserId",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const memberUserId = Number(req.params.memberUserId);
      const requesterId = req.userId!;

      if (
        !Number.isInteger(workspaceId) ||
        workspaceId <= 0 ||
        !Number.isInteger(memberUserId) ||
        memberUserId <= 0
      ) {
        return res.status(400).json({
          status: "error",
          message: "Valid IDs are required",
        });
      }

      if (requesterId === memberUserId) {
        return res.status(400).json({
          status: "error",
          message: "You cannot remove yourself",
        });
      }

      const requesterRole = await getWorkspaceMemberRole(
        requesterId,
        workspaceId,
      );

      if (!["owner", "admin"].includes(requesterRole)) {
        return res.status(403).json({
          status: "error",
          message: "You are not allowed to remove members",
        });
      }

      if (requesterRole === "admin") {
        const targetRole = await getWorkspaceMemberRole(
          memberUserId,
          workspaceId,
        );

        if (targetRole !== "member") {
          return res.status(403).json({
            status: "error",
            message: "Admins can only remove regular members",
          });
        }
      }

      const removedMember = await removeWorkspaceMember(
        workspaceId,
        memberUserId,
      );

      if (!removedMember) {
        return res.status(404).json({
          status: "error",
          message: "Workspace member not found",
        });
      }

      res.status(200).json({
        status: "success",
        message: "Member removed successfully",
        data: removedMember,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:workspaceId/members/:memberUserId/role",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const memberUserId = Number(req.params.memberUserId);
      const requesterId = req.userId!;
      const { role } = req.body;

      if (
        !Number.isInteger(workspaceId) ||
        workspaceId <= 0 ||
        !Number.isInteger(memberUserId) ||
        memberUserId <= 0
      ) {
        return res.status(400).json({
          status: "error",
          message: "Valid IDs are required",
        });
      }

      if (!["admin", "member"].includes(role)) {
        return res.status(400).json({
          status: "error",
          message: "Role must be admin or member",
        });
      }

      const requesterRole = await getWorkspaceMemberRole(
        requesterId,
        workspaceId,
      );

      if (requesterRole !== "owner") {
        return res.status(403).json({
          status: "error",
          message: "Only the workspace owner can change the member roles",
        });
      }

      const updatedMember = await updateWorkspaceMemberRole(
        workspaceId,
        memberUserId,
        role,
      );

      if (!updatedMember) {
        return res.status(404).json({
          status: "error",
          message: "Member not found or cannot update owner role",
        });
      }

      res.status(200).json({
        status: "success",
        message: "Member role updated successfully",
        data: updatedMember,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;

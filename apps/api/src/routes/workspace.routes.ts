import { Router } from "express";
const router = Router();
import {
  addWorkspaceMember,
  createWorkspace,
  getUserWorkspace,
  getWorkspaceMembers,
  isWorkspaceMember,
  removeWorkspaceMember,
  updateWorkspaceMemberRole,
  getWorkspaceMemberRole,
} from "../services/workspace.service";


router.post("/", async (req, res, next) => {
  try {
    const { name, userId } = req.body;

    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Workspace name is required",
      });
    }

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Valid user ID is required.",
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

router.get("/user/:userId", async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(500).json({
        status: "error",
        message: "Valid user ID is required",
      });
    }

    const workspaces = await getUserWorkspace(userId);

    res.status(200).json({
      status: "success",
      total: workspaces.length,
      data: workspaces,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:workspaceId/members", async (req, res, next) => {
  try {
    const workspaceId = Number(req.params.workspaceId);
    const userId = Number(req.query.userId);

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
});

router.post("/:workspaceId/members", async (req, res, next) => {
  try {
    const workspaceId = Number(req.params.workspaceId);
    const { userId, newUserId, role } = req.body;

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
});

router.delete("/:workspaceId/members/:memberUserId", async (req, res, next) => {
  try {
    const workspaceId = Number(req.params.workspaceId);
    const memberUserId = Number(req.params.memberUserId);
    const requesterId = Number(req.query.userId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(memberUserId) ||
      memberUserId <= 0 ||
      !Number.isInteger(requesterId) ||
      requesterId <= 0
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
});

router.patch(
  "/:workspaceId/members/:memberUserId/role",
  async (req, res, next) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const memberUserId = Number(req.params.memberUserId);
      const requesterId = Number(req.query.userId);
      const { role } = req.body;

      if (
        !Number.isInteger(workspaceId) ||
        workspaceId <= 0 ||
        !Number.isInteger(memberUserId) ||
        memberUserId <= 0 ||
        !Number.isInteger(requesterId) ||
        requesterId <= 0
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
        status: "error",
        message: "Member role updated successfully",
        data: updatedMember,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;

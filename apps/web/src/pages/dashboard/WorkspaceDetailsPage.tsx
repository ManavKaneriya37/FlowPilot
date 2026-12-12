import { useParams, useNavigate } from "react-router-dom";
import { LoaderCircle, Plus, Trash2, RefreshCw, Pencil } from "lucide-react";

import { useEffect, useState } from "react";
import {
  getWorkspaceById,
  getWorkspaceMemebers,
  addWorkspaceMember,
  removeWorkspaceMember,
  updateWorkspaceMemberRole,
} from "../../services/workspace.service";
import type { Workspace, WorkspaceMemeber } from "../../types/workspace.types";

import {
  getWorkspaceTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../../services/task.service";
import type { Task } from "../../types/task.types";

function WorkspaceDetailsPage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();

  const parsedWorkspaceId = Number(workspaceId);

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const canManageTasks =
    workspace?.role === "owner" || workspace?.role === "admin";
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);
  const [error, setError] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [taskStatusFilter, setTaskStatusFilter] = useState("");
  const [taskPage, setTaskPage] = useState(1);
  const [totalTaskPages, setTotalTaskPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);
  const [tasksError, setTasksError] = useState("");

  const [members, setMembers] = useState<WorkspaceMemeber[]>([]);
  const [memberUserId, setMemberUserId] = useState("");
  const [memberRole, setMemberRole] = useState<"admin" | "member">("member");
  const [membersError, setMembersError] = useState("");
  const [membersRetry, setMembersRetry] = useState(0);

  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  const [addingMember, setAddingMember] = useState(false);
  const [addMemberError, setAddMemberError] = useState("");

  const [updatingRoleId, setUpdatingRoleId] = useState<number | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<number | null>(null);

  const isValidWorkspaceId =
    Number.isInteger(parsedWorkspaceId) && parsedWorkspaceId > 0;

  const [taskRetry, setTaskRetry] = useState(0);

  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");

  const [creatingTask, setCreatingTask] = useState(false);
  const [createTaskError, setCreateTaskError] = useState("");
  const [createTaskSuccess, setCreateTaskSuccess] = useState("");

  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskDescription, setEditTaskDescription] = useState("");

  const [updatingTask, setUpdatingTask] = useState(false);
  const [editTaskError, setEditTaskError] = useState("");
  const [editTaskSuccess, setEditTaskSuccess] = useState("");
  const [editTaskStatus, setEditTaskStatus] = useState<
    "pending" | "in_progress" | "completed"
  >("pending");

  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deleteTaskError, setDeleteTaskError] = useState("");

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getWorkspaceById(parsedWorkspaceId);
        setWorkspace(data);
      } catch (error) {
        console.error("Failed to fetch workspace:", error);
        setError("Unable to load workspace details.");
      } finally {
        setLoading(false);
      }
    };

    if (isValidWorkspaceId) {
      fetchWorkspace();
    } else {
      setLoading(false);
    }
  }, [parsedWorkspaceId, isValidWorkspaceId]);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setMembersLoading(true);
        setMembersError("");

        const membersData = await getWorkspaceMemebers(parsedWorkspaceId);
        setMembers(membersData);
      } catch (error) {
        console.error("Failed to fetch workspace members:", error);
        setMembers([]);
        setMembersError("Unable to load workspace members. Please try again.");
      } finally {
        setMembersLoading(false);
      }
    };

    if (isValidWorkspaceId) {
      fetchMembers();
    } else {
      setMembersLoading(false);
    }
  }, [parsedWorkspaceId, isValidWorkspaceId, membersRetry]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setTasksLoading(true);
        setTasksError("");

        const result = await getWorkspaceTasks(
          parsedWorkspaceId,
          taskPage,
          10,
          taskStatusFilter || undefined,
        );

        setTasks(result.data);
        setTotalTaskPages(result.pagination.totalPages);
        setTotalTasks(result.pagination.totalTasks);
      } catch (error) {
        console.error("Failed to fetch workspace tasks:", error);
        setTasksError("Failed to load workspace tasks. Please try again.");
        setTasks([]);
        setTotalTasks(0);
        setTotalTaskPages(1);
      } finally {
        setTasksLoading(false);
      }
    };

    if (isValidWorkspaceId) {
      fetchTasks();
    } else {
      setTasksLoading(false);
    }
  }, [
    parsedWorkspaceId,
    isValidWorkspaceId,
    taskStatusFilter,
    taskPage,
    taskRetry,
  ]);

  useEffect(() => {
    if (!createTaskSuccess) return;

    const timer = setTimeout(() => {
      setCreateTaskSuccess("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [createTaskSuccess]);

  useEffect(() => {
    if (!showCreateTaskModal) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !creatingTask) {
        setShowCreateTaskModal(false);
        setNewTaskTitle("");
        setNewTaskDescription("");
        setCreateTaskError("");
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showCreateTaskModal, creatingTask]);

  useEffect(() => {
    if (!editTaskSuccess) return;

    const timer = setTimeout(() => {
      setEditTaskSuccess("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [editTaskSuccess]);

  useEffect(() => {
    if (!showEditTaskModal) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !updatingTask) {
        setShowEditTaskModal(false);
        setEditingTask(null);
        setEditTaskTitle("");
        setEditTaskDescription("");
        setEditTaskError("");
        setEditTaskSuccess("");
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showEditTaskModal, updatingTask]);

  const handleAddMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const userId = Number(memberUserId);

    if (!Number.isInteger(userId) || userId <= 0) {
      setAddMemberError("Please enter a valid user ID.");
      return;
    }

    try {
      setAddingMember(true);
      setAddMemberError("");

      await addWorkspaceMember(parsedWorkspaceId, userId, memberRole);

      setMembersRetry((prev) => prev + 1);

      setMemberUserId("");
      setMemberRole("member");
      setShowAddMemberModal(false);
    } catch (error) {
      console.error("Failed to add workspace member:", error);
      setAddMemberError(
        "Unable to add member. Check the user ID and permissions.",
      );
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (memberUserId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this member?",
    );

    if (!confirmed) return;

    try {
      setRemovingMemberId(memberUserId);

      await removeWorkspaceMember(parsedWorkspaceId, memberUserId);

      setMembersRetry((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to remove member:", error);
      alert("Unable to remove member. Please try again.");
    } finally {
      setRemovingMemberId(null);
    }
  };

  const handleUpdateMemberRole = async (
    memberUserId: number,
    role: "admin" | "member",
  ) => {
    try {
      setUpdatingRoleId(memberUserId);

      await updateWorkspaceMemberRole(parsedWorkspaceId, memberUserId, role);

      setMembersRetry((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to update member role:", error);
      alert("Unable to update member role. Please try again.");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleCreateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) {
      setCreateTaskError("Task title is required.");
      return;
    }

    try {
      setCreatingTask(true);
      setCreateTaskError("");
      setCreateTaskSuccess("");

      await createTask({
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        workspaceId: parsedWorkspaceId,
      });

      setCreateTaskSuccess("Task created successfully!");

      setNewTaskTitle("");
      setNewTaskDescription("");
      setShowCreateTaskModal(false);

      setTaskPage(1);
      setTaskStatusFilter("");
      setTaskRetry((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to create task:", error);
      setCreateTaskError("Failed to create task. Please try again.");
    } finally {
      setCreatingTask(false);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingTask) return;

    if (!editTaskTitle.trim()) {
      setEditTaskError("Task title cannot be empty or contain only spaces.");
      return;
    }

    if (editTaskTitle.trim().length > 150) {
      setEditTaskError("Task title cannot exceed 150 characters.");
      return;
    }

    if (editTaskDescription.trim().length > 1000) {
      setEditTaskError("Task description cannot exceed 1000 characters.");
      return;
    }

    try {
      setUpdatingTask(true);
      setEditTaskError("");

      await updateTask(editingTask.id, {
        title: editTaskTitle.trim(),
        description: editTaskDescription.trim(),
        status: editTaskStatus,
      });

      setShowEditTaskModal(false);
      setEditingTask(null);
      setEditTaskTitle("");
      setEditTaskDescription("");

      setEditTaskSuccess("Task updated successfully!");

      setTaskRetry((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to update task:", error);
      setEditTaskError("Failed to update task. Please try again.");
    } finally {
      setUpdatingTask(false);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;
    setDeleteTaskError("");

    try {
      setDeletingTaskId(taskId);

      await deleteTask(taskId);

      setTaskRetry((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to delete task:", error);
      setDeleteTaskError("Failed to delete task. Please try again.");
    } finally {
      setDeletingTaskId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-400">
        <p className="font-medium">Unable to load workspace</p>
        <p className="mt-2 text-sm">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/30"
        >
          Reload Page
        </button>

        <button
          type="button"
          onClick={() => navigate("/workspaces")}
          className="ml-3 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
        >
          Back to Workspaces
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Workspace Details</h1>
        <p className="mt-2 text-slate-400">
          Manage your workspace and collaborate with your team.
        </p>
      </div>

      {!isValidWorkspaceId ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          Invalid workspace ID.
        </div>
      ) : loading ? (
        <p className="text-slate-400">Loading workspace details...</p>
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      ) : workspace ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-2xl font-semibold">{workspace.name}</h2>

          <div className="mt-5 space-y-3 text-sm text-slate-400">
            <p>
              Workspace ID: <span className="text-white">{workspace.id}</span>
            </p>

            <p>
              Your Role:{" "}
              <span className="capitalize text-white">{workspace.role}</span>
            </p>

            <p>
              Created:{" "}
              <span className="text-white">
                {new Date(workspace.created_at).toLocaleDateString()}
              </span>
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between mb-4 gap-3">
          <h1 className="text-xl font-semibold">Workspace Members</h1>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMembersRetry((prev) => prev + 1)}
              disabled={membersLoading}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 cursor-pointer px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={membersLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            {(workspace?.role === "owner" || workspace?.role === "admin") && (
              <button
                type="button"
                disabled={membersLoading}
                onClick={() => setShowAddMemberModal(true)}
                className="flex cursor-pointer items-center  justify-center gap-2 rounded-lg bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <Plus size={18} />
                Add Member
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {membersLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoaderCircle size={24} className="animate-spin text-blue-400" />
              <span className="ml-3 text-sm text-slate-400">
                Loading members...
              </span>
            </div>
          ) : membersError ? (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">{membersError}</p>
              <button
                type="button"
                onClick={() => setMembersRetry((prev) => prev + 1)}
                className="mt-3 rounded-lg bg-red-500/20 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/30"
              >
                Try Again
              </button>
            </div>
          ) : members.length === 0 ? (
            <p className="text-sm text-slate-400">No members found.</p>
          ) : (
            members.map((member) => (
              <div
                key={member.user_id}
                className="flex flex-col gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-white">{member.name}</p>
                  <p className="text-sm text-slate-400">{member.email}</p>
                </div>

                <div className="flex items-center gap-3">
                  {workspace?.role === "owner" && member.role !== "owner" ? (
                    <select
                      disabled={updatingRoleId === member.user_id}
                      value={member.role}
                      onChange={(e) =>
                        handleUpdateMemberRole(
                          member.user_id,
                          e.target.value as "admin" | "member",
                        )
                      }
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm capitalize text-blue-400">
                      {member.role}
                    </span>
                  )}

                  {(workspace?.role === "owner" ||
                    workspace?.role === "admin") &&
                    member.role !== "owner" && (
                      <button
                        type="button"
                        disabled={removingMemberId === member.user_id}
                        onClick={() => handleRemoveMember(member.user_id)}
                        className="rounded-lg p-2 text-red-400 cursor-pointer transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Remove member"
                      >
                        {removingMemberId === member.user_id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Workspace Tasks</h2>
            <p className="mt-1 text-sm text-slate-400">
              Tasks assigned to this workspace.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Showing {tasks.length} of {totalTasks} tasks
              {" • "}
              Page {taskPage} of {totalTaskPages}
            </p>
          </div>

          <div className="flex gap-4">
            <select
              value={taskStatusFilter}
              onChange={(e) => {
                setTaskStatusFilter(e.target.value);
                setTaskPage(1);
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 cursor-pointer px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <button
              type="button"
              disabled={deletingTaskId !== null}
              onClick={() => {
                setNewTaskTitle("");
                setNewTaskDescription("");
                setCreateTaskError("");
                setCreateTaskSuccess("");
                setShowCreateTaskModal(true);
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <Plus size={18} />
              Create Task
            </button>
          </div>
        </div>
        {createTaskSuccess && (
          <div className="w-full px-3 py-2 my-4 bg-emerald-700 rounded-xl">
            <p className="my-3 text-sm text-white">{createTaskSuccess}</p>
          </div>
        )}

        {editTaskSuccess && (
          <div className="w-full px-3 py-2 my-4 bg-emerald-700 rounded-xl">
            <p className="my-3 text-sm text-white">{editTaskSuccess}</p>
          </div>
        )}
        {deleteTaskError && (
          <p className="mt-2 text-sm text-red-400">{deleteTaskError}</p>
        )}

        {tasksLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400">
            <LoaderCircle size={18} className="animate-spin" />
            Loading workspace tasks...
          </div>
        ) : tasksError ? (
          <div>
            <p className="py-4 text-center text-sm text-red-400">
              {tasksError}
            </p>

            <div className="text-center">
              <button
                onClick={() => setTaskRetry((prev) => prev + 1)}
                disabled={tasksLoading}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 cursor-pointer text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={tasksLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-slate-400">
            No tasks found in this workspace.
          </p>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-lg border border-slate-800 p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="font-medium text-white">{task.title}</h3>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={deletingTaskId !== null}
                      onClick={() => {
                        setEditingTask(task);
                        setEditTaskTitle(task.title);
                        setEditTaskDescription(task.description || "");
                        setEditTaskStatus(task.status);
                        setEditTaskError("");
                        setEditTaskSuccess("");
                        setShowEditTaskModal(true);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    {canManageTasks && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        disabled={deletingTaskId !== null}
                        className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingTaskId === task.id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}

                        {deletingTaskId === task.id ? "Deleting..." : "Delete"}
                      </button>
                    )}

                    <span
                      className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${
                        task.status === "completed"
                          ? "bg-green-500/10 text-green-400"
                          : task.status === "in_progress"
                            ? "bg-blue-500/10 text-blue-400"
                            : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                </div>

                {task.description && (
                  <p className="mt-2 text-sm text-slate-400">
                    {task.description}
                  </p>
                )}

                <p className="mt-3 text-xs text-slate-500">
                  Created: {new Date(task.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {totalTaskPages > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
            <button
              onClick={() => setTaskPage((prev) => Math.max(1, prev - 1))}
              disabled={taskPage === 1 || tasksLoading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-400">
              Page {taskPage} of {totalTaskPages}
            </span>

            <button
              onClick={() =>
                setTaskPage((prev) => Math.min(totalTaskPages, prev + 1))
              }
              disabled={taskPage === totalTaskPages || tasksLoading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showAddMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Add Workspace Member</h2>

            <p className="mt-2 text-sm text-slate-400">
              Enter the user ID and select their role.
            </p>

            {addMemberError && (
              <p className="my-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {addMemberError}
              </p>
            )}

            <form className="mt-6 space-y-4" onSubmit={handleAddMember}>
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  User ID
                </label>

                <input
                  type="number"
                  min="1"
                  required
                  value={memberUserId}
                  onChange={(e) => setMemberUserId(e.target.value)}
                  placeholder="Enter user ID"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Member Role
                </label>

                <select
                  value={memberRole}
                  onChange={(e) =>
                    setMemberRole(e.target.value as "admin" | "member")
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none focus:border-blue-500"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  disabled={addingMember}
                  onClick={() => {
                    setShowAddMemberModal(false);
                    setMemberUserId("");
                    setMemberRole("member");
                    setAddMemberError("");
                  }}
                  className="rounded-lg border border-slate-700 px-4 py-2 cursor-pointer text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={addingMember}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm cursor-pointer font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {addingMember ? "Adding..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCreateTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleCreateTask}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold text-white">
              Create Workspace Task
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Add a new task to this workspace.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Task Title
                </label>

                <input
                  type="text"
                  required
                  minLength={1}
                  maxLength={150}
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Enter task title"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                />
                <p className="mt-1 text-right text-xs text-slate-500">
                  {newTaskTitle.length}/150 characters
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Description
                </label>

                <textarea
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  placeholder="Enter task description (optional)"
                  rows={4}
                  maxLength={1000}
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                />
                <p className="mt-1 text-right text-xs text-slate-500">
                  {newTaskDescription.length}/1000 characters
                </p>
              </div>
            </div>

            {createTaskError && (
              <p className="mt-3 text-sm text-red-400">{createTaskError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={creatingTask}
                onClick={() => {
                  setShowCreateTaskModal(false);
                  setNewTaskTitle("");
                  setNewTaskDescription("");
                  setCreateTaskError("");
                  setCreateTaskSuccess("");
                }}
                className="rounded-lg border border-slate-700 px-4 py-2 cursor-pointer text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creatingTask || !newTaskTitle.trim()}
                className="flex items-center gap-2 rounded-lg bg-blue- cursor-pointer px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creatingTask ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Task"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {showEditTaskModal && editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleUpdateTask}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold text-white">
              Edit Workspace Task
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Update your task details.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Task Title
                </label>

                <input
                  type="text"
                  required
                  maxLength={150}
                  value={editTaskTitle}
                  onChange={(e) => setEditTaskTitle(e.target.value)}
                  placeholder="Enter task title"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                />
                <p className="mt-1 text-right text-xs text-slate-500">
                  {editTaskTitle.length}/150 characters
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Description
                </label>

                <textarea
                  value={editTaskDescription}
                  onChange={(e) => setEditTaskDescription(e.target.value)}
                  placeholder="Enter task description (optional)"
                  rows={4}
                  maxLength={1000}
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                />
                <p className="mt-1 text-right text-xs text-slate-500">
                  {editTaskDescription.length}/1000 characters
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Task Status
                </label>

                <select
                  value={editTaskStatus}
                  onChange={(e) =>
                    setEditTaskStatus(
                      e.target.value as "pending" | "in_progress" | "completed",
                    )
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {editTaskError && (
              <p className="mt-3 text-sm text-red-400">{editTaskError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                disabled={updatingTask}
                type="button"
                onClick={() => {
                  setShowEditTaskModal(false);
                  setEditingTask(null);
                  setEditTaskTitle("");
                  setEditTaskDescription("");
                  setEditTaskStatus("pending");
                  setEditTaskError("");
                  setEditTaskSuccess("");
                }}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                disabled={updatingTask || !editTaskTitle.trim()}
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updatingTask ? (
                  <span className="flex items-center gap-2">
                    <LoaderCircle size={16} className="animate-spin" />
                    Saving...
                  </span>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default WorkspaceDetailsPage;

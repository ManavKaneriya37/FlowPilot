import { useEffect, useState } from "react";
import {
  getUserTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../../services/task.service";
import type { Task } from "../../types/task.types";
import { getUserWorkspaces } from "../../services/workspace.service";
import type { Workspace } from "../../types/workspace.types";


function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [updateError, setUpdateError] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editError, setEditError] = useState("");

  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await getUserTasks(
          currentPage,
          10,
          statusFilter || undefined,
          debouncedSearch || undefined,
        );
        setTasks(response.data);
        setTotalPages(response.pagination.totalPages);
        setTotalTasks(response.pagination.totalTasks);
      } catch {
        setError("Unable to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [currentPage, deletingTaskId, statusFilter, debouncedSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const data = await getUserWorkspaces();
        setWorkspaces(data);
      } catch (error) {
        setCreateError("Unable to load workspaces");
      }
    };

    fetchWorkspaces();
  }, []);

  const handleCreateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setCreating(true);
    setCreateError("");
    setSuccessMessage("");

    try {
      await createTask({
        title,
        description,
        workspaceId: Number(workspaceId),
      });

      setTitle("");
      setDescription("");
      setWorkspaceId("");

      const updatedTasks = await getUserTasks(currentPage, 10);
      setTasks(updatedTasks.data);
      setCurrentPage(1);

      setSuccessMessage("Task created successfully");
    } catch (error) {
      setCreateError("Unable to create task. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (
    taskId: number,
    newStatus: Task["status"],
  ) => {
    setUpdatingTaskId(taskId);
    setUpdateError("");

    try {
      const updatedTask = await updateTask(taskId, {
        status: newStatus,
      });

      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? updatedTask : task)),
      );
    } catch (error) {
      setUpdateError("Unable to update task status");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleEditClick = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditError("");
  };

  const handleSaveEdit = async (taskId: number) => {
    if (!editTitle.trim()) {
      setEditError("Task title is required.");
      return;
    }

    setUpdatingTaskId(taskId);
    setEditError("");

    try {
      const updatedTask = await updateTask(taskId, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });

      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? updatedTask : task)),
      );

      setEditingTaskId(null);
      setSuccessMessage("Task updated successfully.");
    } catch {
      setEditError("Unable to update task. Please try again.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    setDeletingTaskId(taskId);
    setDeleteError("");

    try {
      await deleteTask(taskId);

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      );
    } catch (error) {
      setDeleteError("Unable to delete task. You may not have permission.");
    } finally {
      setDeletingTaskId(null);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <p className="mt-2 text-slate-400">
          Manage and track your workspace tasks.
        </p>
      </div>

      <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-5 text-xl font-semibold">Create New Task</h2>

        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Task Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
              maxLength={200}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your task"
              rows={3}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Select Workspace
            </label>

            <select
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="">Choose a workspace</option>

              {workspaces.map((workspace) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>
          </div>

          {createError && <p className="text-sm text-red-400">{createError}</p>}

          {successMessage && (
            <p className="text-sm text-green-400">{successMessage}</p>
          )}

          <button
            type="submit"
            disabled={creating || workspaces.length === 0}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Task"}
          </button>
        </form>
      </div>

      {loading && <p className="text-slate-400">Loading tasks...</p>}

      {error && <p className="text-red-400">{error}</p>}
      {updateError && (
        <p className="mb-4 text-sm text-red-400">{updateError}</p>
      )}

      {deleteError && (
        <p className="mb-4 text-sm text-red-400">{deleteError}</p>
      )}

      {!loading && !error && tasks.length === 0 && (
        <p className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
          No tasks found. Create your first task!
        </p>
      )}

      <div className="mb-4">
        <label className="mb-2 block text-sm text-slate-300">
          Search tasks
        </label>

        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search tasks by title..."
          className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
        />
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-sm text-slate-300">
          Filter by status
        </label>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white outline-none focus:border-blue-500"
        >
          <option value="">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {!loading && !error && tasks.length > 0 && (
        <div className="space-y-3">
          {tasks?.map((task) => (
            <div
              key={task.id}
              className="group rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-slate-600"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold">{task.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {task.description || "No description"}
                  </p>
                </div>

                <div className="flex gap-6">
                  <button
                    type="button"
                    onClick={() => handleEditClick(task)}
                    className="rounded-lg border border-blue-500/30 px-3 py-2 text-sm text-blue-400 hover:bg-blue-500/10 flex gap-3 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    disabled={deletingTaskId === task.id}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50 flex gap-3 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                  >
                    {deletingTaskId === task.id ? "Deleting..." : "Delete"}
                  </button>

                  <select
                    value={task.status}
                    disabled={updatingTaskId === task.id}
                    onChange={(e) =>
                      handleStatusChange(
                        task.id,
                        e.target.value as Task["status"],
                      )
                    }
                    className="w-fit rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm capitalize outline-none focus:border-blue-500 disabled:opacity-50"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              {editingTaskId === task.id && (
                <div className="mt-5 space-y-4 border-t border-slate-800 pt-5">
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Task Title
                    </label>

                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={200}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Description
                    </label>

                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  {editError && (
                    <p className="text-sm text-red-400">{editError}</p>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(task.id)}
                      disabled={updatingTaskId === task.id}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                      {updatingTaskId === task.id
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingTaskId(null);
                        setEditError("");
                      }}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && !error && totalTasks > 0 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-400">Total Tasks: {totalTasks}</p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-300">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage >= totalPages}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TasksPage;

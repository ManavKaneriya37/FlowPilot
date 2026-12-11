import React, { useEffect, useState } from "react";

import {
  getUserWorkspaces,
  createWorkspace,
} from "../../services/workspace.service";
import type { Workspace } from "../../types/workspace.types";

import { Link } from "react-router-dom";

function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [createError, setCreateError] = useState("");

  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const data = await getUserWorkspaces();
        setWorkspaces(data);
      } catch (error) {
        console.error("Failed to fetch workspaces:", error);
        setError("Unable to load workspaces.");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspaces();
  }, []);

  const handleCreateWorkspace = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = workspaceName.trim();

    if (!trimmedName) {
      setCreateError("Workspace name is required");
      return;
    }

    try {
      setCreating(true);
      setCreateError("");

      await createWorkspace(trimmedName);

      const updatedWorkspaces = await getUserWorkspaces();
      setWorkspaces(updatedWorkspaces);
      setSuccessMessage("Workspace created successfully!");

      setWorkspaceName("");
      setShowCreateModal(false);
    } catch (error) {
      console.error("Failed to create workspace:", error);
      setCreateError("Unable to create workspace. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setWorkspaceName("");
    setCreateError("");
  };

  const filteredWorkspaces = workspaces.filter((workspace) =>
    workspace.name.toLowerCase().includes(search.toLowerCase().trim()),
  );

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workspaces</h1>
          <p className="mt-2 text-slate-400">
            Organize your projects and collaborate with your team.
          </p>
          <p className="my-3 text-sm text-slate-400">
            {workspaces.length}{" "}
            {workspaces.length === 1 ? "workspace" : "workspaces"} total
          </p>
        </div>

        <button
          type="submit"
          disabled={creating}
          onClick={() => setShowCreateModal(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 cursor-pointer text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {creating ? "Creating..." : "Create Workspace"}
        </button>
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search workspaces..."
          className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      {successMessage && (
        <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {successMessage}
        </div>
      )}

      {loading && <p className="text-slate-400">Loading workspaces...</p>}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && workspaces.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
          <h2 className="text-lg font-semibold">No workspaces yet</h2>
          <p className="mt-2 text-sm text-slate-400">
            Create your first workspace to start organizing your work.
          </p>
        </div>
      )}

      {!loading && !error && filteredWorkspaces.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredWorkspaces?.map((workspace) => (
            <Link
              to={`/workspaces/${workspace.id}`}
              key={workspace.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="text-lg font-semibold">{workspace.name}</h2>

              <span className="mt-3 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs capitalize text-blue-400">
                {workspace.role}
              </span>

              <p className="mt-4 text-xs text-slate-500">
                Created: {new Date(workspace.created_at).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}

      {!loading &&
        !error &&
        workspaces.length > 0 &&
        filteredWorkspaces.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
            <p className="text-slate-300">No matching workspaces found.</p>
            <p className="mt-2 text-sm text-slate-500">
              Try searching with a different name.
            </p>
          </div>
        )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <h2 className="text-xl font-semibold">Create Workspace</h2>

            <p className="mt-2 text-sm text-slate-400">
              Give your workspace a name to get started.
            </p>

            <form className="mt-6" onSubmit={handleCreateWorkspace}>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Workspace Name
              </label>

              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="e.g. FlowPilot Development"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              />

              {createError && (
                <p className="mt-2 text-sm text-red-400">{createError}</p>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={creating}
                  onClick={handleCloseCreateModal}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 cursor-pointer px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
                >
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkspacesPage;

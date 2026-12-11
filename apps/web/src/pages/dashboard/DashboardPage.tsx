import { useEffect, useState } from "react";
import {
  CheckSquare,
  Clock,
  CircleCheck,
  LoaderCircle,
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { getDashboardStats } from "../../services/dashboard.service";
import type { DashboardStats } from "../../types/dashboard.types";

import { getUserWorkspaces } from "../../services/workspace.service";
import type { Workspace } from "../../types/workspace.types";

import { getUserTasks } from "../../services/task.service";
import type { Task } from "../../types/task.types";

import { Link } from "react-router-dom";
import { Plus, Bot } from "lucide-react";

function DashboardPage() {
  const { user } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspacesLoading, setWorkspacesLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
        setLastRefreshed(new Date());
      } catch {
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    const fetchRecentTasks = async () => {
      try {
        const result = await getUserTasks(1, 5);
        setRecentTasks(result.data);
      } catch (error) {
        console.error("Failed to fetch recent tasks: ", error);
        setRecentTasks([]);
      } finally {
        setTasksLoading(false);
      }
    };

    const fetchWorkspaces = async () => {
      try {
        const data = await getUserWorkspaces();
        setWorkspaces(data);
      } catch (error) {
        console.error("Failed to fetch workspaces:", error);
        setWorkspaces([]);
      } finally {
        setWorkspacesLoading(false);
      }
    };

    fetchStats();
    fetchRecentTasks();
    fetchWorkspaces();
  }, []);

  const handleRefresh = async () => {
    if (refreshing) return;

    try {
      setRefreshing(true);
      setError("");

      const [statsData, tasksResult, workspacesData] = await Promise.all([
        getDashboardStats(),
        getUserTasks(1, 5),
        getUserWorkspaces(),
      ]);

      setStats(statsData);
      setRecentTasks(tasksResult.data);
      setWorkspaces(workspacesData);
      setLastRefreshed(new Date());
    } catch (error) {
      console.error("Dashboard refresh failed:", error);
      setError("Unable to refresh dashboard data.");
    } finally {
      setRefreshing(false);
    }
  };

  const cards = [
    {
      title: "Total Tasks",
      value: stats?.total_tasks,
      icon: CheckSquare,
    },
    {
      title: "Pending Tasks",
      value: stats?.pending_tasks,
      icon: Clock,
    },
    {
      title: "In Progress",
      value: stats?.in_progress_tasks,
      icon: LoaderCircle,
    },
    {
      title: "Completed Tasks",
      value: stats?.completed_tasks,
      icon: CircleCheck,
    },
    {
      title: "Workspaces",
      value: stats?.total_workspaces,
      icon: BriefcaseBusiness,
    },
  ];

  const completionRate =
    stats && stats.total_tasks > 0
      ? Math.round((stats.completed_tasks / stats.total_tasks) * 100)
      : 0;

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-slate-400">Welcome back, {user?.name}!</p>
          {lastRefreshed && (
            <p className="mt-1 text-xs text-slate-500">
              Last refreshed: {lastRefreshed.toLocaleTimeString()}
            </p>
          )}
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 cursor-pointer px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loading && <p className="text-slate-400">Loading statistics...</p>}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <p className="font-medium text-red-400">{error}</p>
          <p className="mt-1 text-sm text-red-300/70">
            Please refresh the page or try again later.
          </p>
        </div>
      )}

      {!loading && !error && stats && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-slate-400">{card.title}</p>

                  <Icon size={20} className="text-blue-400" />
                </div>

                <p className="text-3xl font-bold">{card.value ?? 0}</p>
              </div>
            );
          })}
        </div>
      )}

      {!loading && !error && stats && (
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Task Completion</h2>
              <p className="mt-1 text-sm text-slate-400">
                Overall task completion progress
              </p>
            </div>

            <span className="text-2xl font-bold text-blue-400">
              {completionRate}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {stats.completed_tasks} of {stats.total_tasks} tasks completed
          </p>
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/tasks"
            className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-blue-500/50 hover:bg-slate-800"
          >
            <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
              <Plus size={22} />
            </div>

            <div>
              <h3 className="font-medium">Manage Tasks</h3>
              <p className="mt-1 text-sm text-slate-400">
                Create and organize your tasks
              </p>
            </div>
          </Link>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 opacity-75">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
              <Bot size={20} />
            </div>

            <h3 className="font-semibold">AI Assistant</h3>

            <p className="mt-1 text-sm text-slate-400">
              Explore your AI workspace
            </p>

            <span className="mt-3 inline-block rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
              Coming Soon
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Your Workspaces</h2>
            <p className="mt-1 text-sm text-slate-400">
              {workspaces.length}{" "}
              {workspaces.length === 1 ? "workspace" : "workspaces"} available
            </p>
          </div>

          <Link
            to="/workspaces"
            className="text-sm text-blue-400 hover:text-blue-300 px-4 py-2 border rounded-xl border-gray-700 hover:bg-gray-900 transition"
          >
            View all
          </Link>
        </div>

        {workspacesLoading ? (
          <p className="text-sm text-slate-400">Loading workspaces...</p>
        ) : workspaces.length === 0 ? (
          <div>
            <p className="text-slate-300">
              You haven't joined any workspaces yet.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Workspaces help you organize tasks and collaborate with your team.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {workspaces.slice(0, 3).map((workspace) => (
              <Link
                to={`/workspaces/${workspace.id}`}
                key={workspace.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="font-semibold">{workspace.name}</h3>

                <span className="mt-3 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs capitalize text-blue-400">
                  {workspace.role}
                </span>

                <p className="mt-3 text-xs text-slate-500">
                  Created {new Date(workspace.created_at).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Recent Tasks</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your latest task activities
          </p>
        </div>

        {tasksLoading ? (
          <p className="text-slate-400">Loading tasks...</p>
        ) : recentTasks.length === 0 ? (
          <div className="py-8 text-center">
            <CheckSquare className="mx-auto mb-3 h-10 w-10 text-slate-600" />
            <p className="text-slate-300">No tasks yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first task to get started.
            </p>
            <Link
              to="/tasks"
              className="mt-4 inline-block text-sm text-blue-400 hover:text-blue-300"
            >
              Create a task
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTasks?.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-medium">{task?.title}</h3>

                  <p className="mt-1 text-sm text-slate-400">
                    {new Date(task?.created_at).toLocaleDateString()}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;

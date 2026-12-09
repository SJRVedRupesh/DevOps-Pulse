"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Layers,
  Plug,
} from "lucide-react";
import api, { getErrorMessage } from "@/services/api";

interface DashboardData {
  stats: {
    totalIntegrations: number;
    activeIntegrations: number;
    openAlerts: number;
    criticalAlerts: number;
    recentActivityCount: number;
    unreadNotifications: number;
  };
  integrationStatuses: Array<{
    slug: string;
    name: string;
    category: string;
    status: string;
  }>;
  recentAlerts: Array<{
    id: string;
    title: string;
    message: string;
    severity: string;
    status: string;
    createdAt: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    description: string;
    createdAt: string;
  }>;
}

export default function DashboardOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<{ success: boolean; data: DashboardData }>("/api/v1/dashboard")
      .then((res) => setData(res.data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-[#0b1528] p-6">
        <h2 className="text-lg font-semibold text-white">Cannot load dashboard</h2>
        <p className="mt-1 text-sm text-rose-300">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-[#0b1528]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-400">Welcome to</p>
        <h1 className="text-2xl font-semibold text-white">DevOps Pulse Overview</h1>
        <p className="mt-1 text-sm text-slate-400">
          Centralized workspace for integrations, alerts, notifications, and activity logs.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
              <Plug className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Integrations</p>
              <p className="text-2xl font-bold text-white">{data.stats.totalIntegrations}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Configured Tools</p>
              <p className="text-2xl font-bold text-white">{data.stats.activeIntegrations}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Open Alerts</p>
              <p className="text-2xl font-bold text-white">{data.stats.openAlerts}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Unread Notifications</p>
              <p className="text-2xl font-bold text-white">{data.stats.unreadNotifications}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Recent Alerts</h2>
              <Link
                href="/dashboard/alerts"
                className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {data.recentAlerts.length === 0 ? (
              <p className="text-sm text-slate-400">
                No alerts recorded yet. Create one in Alerts to test the workflow.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.recentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070e1d] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{alert.title}</p>
                      <p className="truncate text-xs text-slate-400">{alert.message}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs text-slate-200">
                      {alert.severity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Recent Activity</h2>
              <Link
                href="/dashboard/activity"
                className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {data.recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070e1d] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Activity className="h-4 w-4 shrink-0 text-cyan-400" />
                    <p className="truncate text-sm text-slate-200">{item.description}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Integration Status</h2>
            <Link
              href="/dashboard/integrations"
              className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.integrationStatuses.map((item) => (
              <div
                key={item.slug}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070e1d] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.category}</p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs ${
                    item.status === "CONFIGURED"
                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                  }`}
                >
                  {item.status === "CONFIGURED"
                    ? "Configured"
                    : item.status === "DISCONNECTED"
                      ? "Disconnected"
                      : "Not Connected"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0b1528] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Get started with Integrations</h3>
            <p className="text-xs text-slate-400">
              Add configuration placeholders for AWS, Terraform, Docker, Kubernetes, and CI/CD.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/integrations"
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
        >
          Add Integration
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

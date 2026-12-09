"use client";

import { useEffect, useState } from "react";
import { Server } from "lucide-react";
import api, { getErrorMessage } from "@/services/api";

interface HealthInfo {
  service: string;
  status: string;
  uptimeSeconds: number;
  timestamp: string;
}

export default function SettingsPage() {
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<{ data: HealthInfo }>("/api/v1/health")
      .then((res) => setHealth(res.data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Simple workspace configuration and backend connectivity overview.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0b1528] p-5">
        <div className="flex items-center gap-3">
          <Server className="h-5 w-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-white">Backend API Status</h2>
        </div>
        {error ? (
          <p className="mt-3 text-sm text-rose-300">{error}</p>
        ) : health ? (
          <div className="mt-3 space-y-1 text-sm text-slate-300">
            <p>Service: {health.service}</p>
            <p>Status: {health.status}</p>
            <p>Uptime: {health.uptimeSeconds}s</p>
            <p>Last Checked: {new Date(health.timestamp).toLocaleString()}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-400">Checking backend...</p>
        )}
      </div>
    </div>
  );
}

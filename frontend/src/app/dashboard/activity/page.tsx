"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import api, { getErrorMessage } from "@/services/api";

interface ActivityEntry {
  id: string;
  action: string;
  description: string;
  category: string;
  createdAt: string;
}

export default function ActivityPage() {
  const [items, setItems] = useState<ActivityEntry[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<{ data: { items: ActivityEntry[] } }>("/api/v1/activity")
      .then((res) => setItems(res.data.data.items))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Activity Logs</h1>
        <p className="mt-1 text-sm text-slate-400">
          Timeline of recent integration, alert, and system events.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0b1528] p-4"
          >
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-cyan-400" />
              <div>
                <p className="text-sm font-medium text-white">{item.description}</p>
                <p className="text-xs text-slate-400">
                  {item.action} · {item.category}
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-500">
              {new Date(item.createdAt).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

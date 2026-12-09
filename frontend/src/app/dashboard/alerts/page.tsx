"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CheckCheck, Plus, Trash2 } from "lucide-react";
import api, { getErrorMessage } from "@/services/api";

interface Alert {
  id: string;
  title: string;
  message: string;
  severity: string;
  status: string;
  createdAt: string;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("MEDIUM");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ data: { items: Alert[] } }>("/api/v1/alerts");
      setAlerts(res.data.data.items);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/api/v1/alerts", { title, message, severity });
      setTitle("");
      setMessage("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Alerts</h1>
        <p className="mt-1 text-sm text-slate-400">
          Create, acknowledge, and resolve application alerts.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleCreate}
        className="grid gap-4 rounded-xl border border-slate-800 bg-[#0b1528] p-5 md:grid-cols-4"
      >
        <input
          required
          placeholder="Alert title"
          className="h-10 rounded-lg border border-slate-700 bg-[#050b18] px-3 text-sm text-white placeholder:text-slate-500"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          required
          placeholder="Alert description"
          className="h-10 rounded-lg border border-slate-700 bg-[#050b18] px-3 text-sm text-white placeholder:text-slate-500"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <select
          className="h-10 rounded-lg border border-slate-700 bg-[#050b18] px-3 text-sm text-white"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
        >
          <Plus className="h-4 w-4" />
          Create Alert
        </button>
      </form>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#0b1528]/60 p-8 text-center text-sm text-slate-400">
            No alerts found.
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0b1528] p-4"
            >
              <div>
                <p className="font-semibold text-white">
                  {alert.title}{" "}
                  <span className="ml-2 rounded bg-slate-800 px-2 py-0.5 text-xs text-amber-300">
                    {alert.severity}
                  </span>
                  <span className="ml-2 rounded bg-slate-800 px-2 py-0.5 text-xs text-cyan-300">
                    {alert.status}
                  </span>
                </p>
                <p className="mt-1 text-sm text-slate-400">{alert.message}</p>
              </div>
              <div className="flex gap-2">
                {alert.status === "OPEN" ? (
                  <button
                    type="button"
                    onClick={() =>
                      void api.post(`/api/v1/alerts/${alert.id}/acknowledge`).then(load)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Acknowledge
                  </button>
                ) : null}
                {alert.status !== "RESOLVED" ? (
                  <button
                    type="button"
                    onClick={() =>
                      void api.post(`/api/v1/alerts/${alert.id}/resolve`).then(load)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-emerald-300 hover:bg-slate-800"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Resolve
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() =>
                    void api.delete(`/api/v1/alerts/${alert.id}`).then(load)
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs text-white hover:bg-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

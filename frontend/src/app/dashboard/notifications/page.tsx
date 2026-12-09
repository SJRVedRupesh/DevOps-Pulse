"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import api, { getErrorMessage } from "@/services/api";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get<{
        data: { items: Notification[]; unreadCount: number };
      }>("/api/v1/notifications");
      setItems(res.data.data.items);
      setUnreadCount(res.data.data.unreadCount);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Notifications</h1>
          <p className="mt-1 text-sm text-slate-400">Unread: {unreadCount}</p>
        </div>

        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={() => void api.post("/api/v1/notifications/read-all").then(load)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </button>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
              item.isRead
                ? "border-slate-800 bg-[#0b1528]/60"
                : "border-cyan-500/30 bg-cyan-500/5"
            }`}
          >
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 h-4 w-4 text-cyan-400" />
              <div>
                <p className="text-sm font-medium text-white">{item.title}</p>
                <p className="text-xs text-slate-400">{item.message}</p>
              </div>
            </div>
            {!item.isRead ? (
              <button
                type="button"
                onClick={() =>
                  void api.patch(`/api/v1/notifications/${item.id}/read`).then(load)
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
              >
                <Check className="h-3.5 w-3.5" />
                Mark Read
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

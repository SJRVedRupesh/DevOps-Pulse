"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Unplug } from "lucide-react";
import api, { getErrorMessage } from "@/services/api";

interface Provider {
  slug: string;
  name: string;
  category: string;
  description: string;
}

interface Integration {
  id: string;
  providerName: string;
  category: string;
  name: string;
  environment: string;
  status: string;
  description: string;
}

export default function IntegrationsPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [items, setItems] = useState<Integration[]>([]);
  const [providerSlug, setProviderSlug] = useState("aws");
  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState("production");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const [pRes, iRes] = await Promise.all([
        api.get<{ data: { providers: Provider[] } }>("/api/v1/integrations/providers"),
        api.get<{ data: { items: Integration[] } }>("/api/v1/integrations"),
      ]);
      setProviders(pRes.data.data.providers);
      setItems(iRes.data.data.items);
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/api/v1/integrations", {
        providerSlug,
        name,
        environment,
        description,
      });
      setName("");
      setDescription("");
      await load();
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  };

  const handleDisconnect = async (id: string) => {
    await api.post(`/api/v1/integrations/${id}/disconnect`);
    await load();
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/api/v1/integrations/${id}`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Integrations</h1>
        <p className="mt-1 text-sm text-slate-400">
          Add and manage configuration records for your DevOps tools.
        </p>
      </div>

      {message ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {message}
        </div>
      ) : null}

      <form
        onSubmit={handleCreate}
        className="grid gap-4 rounded-xl border border-slate-800 bg-[#0b1528] p-5 md:grid-cols-4"
      >
        <select
          className="h-10 rounded-lg border border-slate-700 bg-[#050b18] px-3 text-sm text-white"
          value={providerSlug}
          onChange={(e) => setProviderSlug(e.target.value)}
        >
          {providers.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} ({p.category})
            </option>
          ))}
        </select>

        <input
          required
          placeholder="Configuration name"
          className="h-10 rounded-lg border border-slate-700 bg-[#050b18] px-3 text-sm text-white placeholder:text-slate-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="h-10 rounded-lg border border-slate-700 bg-[#050b18] px-3 text-sm text-white"
          value={environment}
          onChange={(e) => setEnvironment(e.target.value)}
        >
          <option value="production">Production</option>
          <option value="staging">Staging</option>
          <option value="development">Development</option>
        </select>

        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
        >
          <Plus className="h-4 w-4" />
          Add Integration
        </button>
      </form>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#0b1528]/60 p-8 text-center text-sm text-slate-400">
            No integrations configured yet. Add one above to get started.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0b1528] p-4"
            >
              <div>
                <p className="font-semibold text-white">
                  {item.name}{" "}
                  <span className="ml-2 rounded bg-slate-800 px-2 py-0.5 text-xs text-cyan-300">
                    {item.providerName}
                  </span>
                  <span className="ml-2 rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {item.environment}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-400">Status: {item.status}</p>
              </div>

              <div className="flex gap-2">
                {item.status !== "DISCONNECTED" ? (
                  <button
                    type="button"
                    onClick={() => void handleDisconnect(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    <Unplug className="h-3.5 w-3.5" />
                    Disconnect
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs text-white hover:bg-rose-500"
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

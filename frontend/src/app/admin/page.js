"use client";

import { useState, useEffect } from "react";

const API_URL = "https://staff-attendance-system-l9i8.onrender.com";

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusStyle(status) {
  if (status === "open") return { bg: "rgba(240,185,92,0.15)", color: "var(--accent)", label: "Clocked in" };
  if (status === "closed") return { bg: "rgba(127,176,105,0.15)", color: "var(--success)", label: "Closed" };
  return { bg: "rgba(224,120,86,0.15)", color: "var(--danger)", label: "Incomplete" };
}

export default function AdminLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/logs`);
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Failed to load logs", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold">Attendance logs</h1>
          <p className="text-[var(--text-muted)] text-sm">All clock-in and clock-out records</p>
        </div>
        <button
          onClick={fetchLogs}
          className="bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--ring)] rounded-xl px-4 py-2 text-sm transition-colors"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-[var(--text-muted)] text-sm">Loading...</p>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[var(--ring)] rounded-2xl">
          <p className="text-[var(--text-muted)] text-sm">No records yet.</p>
        </div>
      ) : (
        <div className="bg-[var(--surface)] border border-[var(--ring)] rounded-2xl overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead>
              <tr className="border-b border-[var(--ring)] text-left text-[var(--text-muted)] text-xs uppercase tracking-wider">
                <th className="px-5 py-3 font-medium">Staff</th>
                <th className="px-5 py-3 font-medium">Clock in</th>
                <th className="px-5 py-3 font-medium">Clock out</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const style = statusStyle(log.status);
                return (
                  <tr key={log.id} className="border-b border-[var(--ring)] last:border-0">
                    <td className="px-5 py-3 font-display font-medium">
                      {log.staff?.name || "Unknown"}
                    </td>
                    <td className="px-5 py-3 font-mono text-[var(--text-muted)]">
                      {formatTime(log.clock_in)}
                    </td>
                    <td className="px-5 py-3 font-mono text-[var(--text-muted)]">
                      {formatTime(log.clock_out)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: style.bg, color: style.color }}
                      >
                        {style.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
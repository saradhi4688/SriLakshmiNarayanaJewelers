"use client";

import { useEffect, useState } from "react";
import { Activity, ShieldAlert, KeyRound, DatabaseBackup, Zap } from "lucide-react";

export default function AuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial fetch of logs 
  useEffect(() => {
    fetch("/api/audit")
      .then(res => res.json())
      .then(data => {
        if (data.logs) {
          setLogs(data.logs);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Listen to the live stream
  useEffect(() => {
    const eventSource = new EventSource("/api/realtime");

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "AUDIT_LOG_STREAM") {
          const newLog = {
            ...data.payload,
            isNew: true // Flag to trigger glow animation
          };
          
          setLogs((prev) => [newLog, ...prev].slice(0, 50)); // Keep last 50
          
          // Remove glow after 3 seconds
          setTimeout(() => {
            setLogs((current) => 
              current.map(log => log.id === newLog.id ? { ...log, isNew: false } : log)
            );
          }, 3000);
        }
      } catch (err) {
        console.error("SSE parse error", err);
      }
    };

    return () => eventSource.close();
  }, []);

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'LOGIN': return <KeyRound className="w-4 h-4 text-emerald-500" />;
      case 'LOGOUT': return <KeyRound className="w-4 h-4 text-muted-foreground" />;
      case 'CREATE': return <DatabaseBackup className="w-4 h-4 text-blue-500" />;
      case 'UPDATE': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'DELETE': return <ShieldAlert className="w-4 h-4 text-destructive" />;
      default: return <Activity className="w-4 h-4 text-accent" />;
    }
  };

  if (loading) return <div className="animate-pulse">Loading Audit Stream...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-3">
          Live Audit Stream
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
        </h1>
        <p className="text-muted-foreground mt-1">Real-time immutable ledger of all system activity.</p>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-secondary text-secondary-foreground border-b border-border">
              <tr>
                <th className="px-6 py-3 font-medium">Timestamp</th>
                <th className="px-6 py-3 font-medium">Actor</th>
                <th className="px-6 py-3 font-medium">Action</th>
                <th className="px-6 py-3 font-medium">Entity</th>
                <th className="px-6 py-3 font-medium">Details (JSON)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <Activity className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    Listening for live events...
                  </td>
                </tr>
              )}
              {logs.map((log, index) => (
                <tr 
                  key={log.id || index} 
                  className={`transition-all duration-1000 ${
                    log.isNew ? 'bg-amber-100/50 shadow-[inset_0_0_15px_rgba(212,175,55,0.3)]' : 'hover:bg-muted/30'
                  }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                    {new Date(log.created_at || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{log.user_name}</div>
                    <div className="text-xs text-muted-foreground uppercase">{log.user_role}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getActionIcon(log.action_type)}
                      <span className="font-semibold">{log.action_type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-muted rounded text-xs font-mono">
                      {log.entity_type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="max-w-xs overflow-hidden text-ellipsis font-mono text-[10px] text-muted-foreground bg-muted p-2 rounded">
                      {log.new_value ? JSON.stringify(log.new_value).substring(0, 60) + '...' : 
                       log.previous_value ? JSON.stringify(log.previous_value).substring(0, 60) + '...' : 'No payload'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

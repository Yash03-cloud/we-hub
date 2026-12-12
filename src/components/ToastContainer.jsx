import React from "react";
import { useSafety } from "../context/SafetyContext";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export default function ToastContainer() {
  const { toasts } = useSafety();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const styles =
          toast.type === "error"
            ? "bg-red-600 text-white border-red-400"
            : toast.type === "info"
            ? "bg-indigo-600 text-white border-indigo-400"
            : "bg-emerald-600 text-white border-emerald-400";

        const Icon =
          toast.type === "error"
            ? AlertTriangle
            : toast.type === "info"
            ? Info
            : CheckCircle2;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border backdrop-blur-md transition-all ${styles}`}
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium flex-1">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}

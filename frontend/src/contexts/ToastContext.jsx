import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info", duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  const toast = {
    success: (msg) => addToast(msg, "success"),
    error: (msg) => addToast(msg, "error"),
    info: (msg) => addToast(msg, "info"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto px-5 py-3 rounded-xl text-sm font-medium shadow-2xl"
            style={{
              animation: "fade-in-up 0.3s ease both",
              background:
                t.type === "success" ? "rgba(52,211,153,0.15)" :
                t.type === "error"   ? "rgba(239,68,68,0.15)" :
                "rgba(255,255,255,0.08)",
              border:
                t.type === "success" ? "1px solid rgba(52,211,153,0.4)" :
                t.type === "error"   ? "1px solid rgba(239,68,68,0.4)" :
                "1px solid rgba(255,255,255,0.12)",
              color:
                t.type === "success" ? "#6ee7b7" :
                t.type === "error"   ? "#fca5a5" :
                "#fff",
              backdropFilter: "blur(16px)",
            }}
          >
            {t.type === "success" ? "✓ " : t.type === "error" ? "✕ " : ""}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

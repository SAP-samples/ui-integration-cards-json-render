import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { JSONUIProvider, Renderer } from "@json-render/react";
import { buildRegistry } from "./catalog";
import spec from "./spec.json";

/** Transient toast: appears on message, auto-dismisses after 3.5s. */
function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(onDone, 3500);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [message, onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#333",
        color: "#fff",
        padding: "10px 20px",
        borderRadius: 6,
        fontSize: 14,
        boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
        zIndex: 9999,
        maxWidth: 480,
        textAlign: "center",
      }}
    >
      {message}
    </div>
  );
}

export default function App() {
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => setToast(msg), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const handleNavigate = useCallback((_id: string | null, params: Record<string, unknown>) => {
    const title = (params["title"] as string) || JSON.stringify(params);
    showToast(`Opened artwork: ${title}`);
  }, [showToast]);

  const handleAgentLog = useCallback((line: string) => {
    showToast(line);
  }, [showToast]);

  const registry = useMemo(
    () => buildRegistry({ onNavigate: handleNavigate, onAgentLog: handleAgentLog }),
    [handleNavigate, handleAgentLog]
  );

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <JSONUIProvider registry={registry} initialState={spec.state}>
        <Renderer spec={spec} registry={registry} />
      </JSONUIProvider>
      {toast && <Toast message={toast} onDone={dismissToast} />}
    </div>
  );
}

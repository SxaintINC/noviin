/* eslint-disable react-refresh/only-export-components -- the provider and its hook intentionally share a file */
// ── TOASTS ────────────────────────────────────────────────────────────────────
// Success and error feedback in the top-right corner: white card, shadow, a
// colour bar on the left edge. `useToast().push({...})` from anywhere inside
// <ToastProvider>; each toast clears itself after five seconds.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle, Info, Warning, X } from "@phosphor-icons/react";

import "./ui.css";

type ToastTone = "success" | "error" | "info";

type Toast = {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
};

type ToastApi = {
  push: (toast: { tone?: ToastTone; title: string; message?: string }) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback<ToastApi["push"]>(({ tone = "success", title, message }) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, tone, title, message }]);
  }, []);

  const api = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="ui-toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  const Icon = toast.tone === "success" ? CheckCircle : toast.tone === "error" ? Warning : Info;

  return (
    <div className={`ui-toast ui-toast--${toast.tone}`} role="alert">
      <Icon size={18} weight="fill" aria-hidden style={{ marginTop: 1, color: "var(--text-muted)" }} />
      <div style={{ minWidth: 0 }}>
        <div className="ui-toast__title">{toast.title}</div>
        {toast.message ? <div className="ui-toast__text">{toast.message}</div> : null}
      </div>
      <button type="button" className="ui-toast__close" onClick={onDismiss} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}

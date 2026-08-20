import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col space-y-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({
  toast,
  onDismiss
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.duration || 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  const icons = {
    info: <Info className="h-4 w-4 text-cyan-400" />,
    success: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-400" />,
    error: <AlertCircle className="h-4 w-4 text-rose-400" />
  };

  const borderColors = {
    info: 'border-cyan-800/60 bg-cyan-950/40',
    success: 'border-emerald-800/60 bg-emerald-950/40',
    warning: 'border-amber-800/60 bg-amber-950/40',
    error: 'border-rose-800/60 bg-rose-950/40'
  };

  return (
    <div
      className={`pointer-events-auto flex items-start space-x-3 rounded-xl border p-3.5 shadow-xl backdrop-blur-md transition-all animate-slideUp ${
        borderColors[toast.type]
      }`}
    >
      <div className="shrink-0 mt-0.5">{icons[toast.type]}</div>
      <div className="flex-1 pr-2">
        <h5 className="text-xs font-bold text-white">{toast.title}</h5>
        {toast.message && <p className="mt-0.5 text-[11px] text-slate-300">{toast.message}</p>}
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="rounded p-0.5 text-slate-400 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

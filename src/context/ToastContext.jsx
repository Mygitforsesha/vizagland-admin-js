import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { AlertTriangle, CheckCircle, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

const TOAST_VARIANTS = {
  success: {
    className: 'bg-white border-success-200',
    Icon: CheckCircle,
    iconClassName: 'text-success-600',
  },
  error: {
    className: 'bg-white border-error-200',
    Icon: XCircle,
    iconClassName: 'text-error-600',
  },
  warning: {
    className: 'bg-white border-warning-200',
    Icon: AlertTriangle,
    iconClassName: 'text-warning-600',
  },
  info: {
    className: 'bg-white border-primary-200',
    Icon: Info,
    iconClassName: 'text-primary-600',
  },
};

function normalizeToastType(type) {
  if (type && Object.hasOwn(TOAST_VARIANTS, type)) {
    return type;
  }

  return TOAST_TYPES.INFO;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = TOAST_TYPES.INFO) => {
    const id = Date.now() + Math.random();
    const normalizedType = normalizeToastType(type);

    setToasts((prev) => [...prev, { id, message, type: normalizedType }]);

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          const variant = TOAST_VARIANTS[toast.type];
          const Icon = variant.Icon;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${variant.className}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${variant.iconClassName}`} />
              <p className="text-sm text-neutral-800 flex-1">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded hover:bg-neutral-100 text-neutral-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
}

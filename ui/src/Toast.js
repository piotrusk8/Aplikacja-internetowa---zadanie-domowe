import React, { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback((toast) => {
    const id = ++idCounter;
    setToasts((t) => [...t, { ...toast, id }]);
    if (toast.type !== "confirm") {
      setTimeout(() => remove(id), toast.duration || 3500);
    }
    return id;
  }, [remove]);

  const value = {
    success: (msg) => push({ type: "success", message: msg }),
    error: (msg) => push({ type: "error", message: msg }),
    info: (msg) => push({ type: "info", message: msg }),
    // Potwierdzenie usuwania - zwraca Promise<boolean>
    confirm: (message) =>
      new Promise((resolve) => {
        const id = push({ type: "confirm", message, resolve });
        // dodajemy referencje do akcji
        setToasts((t) =>
          t.map((x) =>
            x.id === id
              ? {
                  ...x,
                  onYes: () => { remove(id); resolve(true); },
                  onNo: () => { remove(id); resolve(false); },
                }
              : x
          )
        );
      }),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div>{t.message}</div>
            {t.type === "confirm" && (
              <div className="toast-actions">
                <button className="btn btn-danger btn-sm" onClick={t.onYes}>
                  Tak, usun
                </button>
                <button className="btn btn-ghost btn-sm" onClick={t.onNo}>
                  Anuluj
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

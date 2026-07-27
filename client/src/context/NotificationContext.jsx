/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo } from "react";
import { Toaster, toast } from "sonner";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const notify = useCallback((message, options = {}) => {
    const { type = "success", description, ...toastOptions } = options;
    const showToast = toast[type] || toast;
    return showToast(message, {
      description,
      duration: 3200,
      ...toastOptions,
    });
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        richColors
        closeButton
        expand
        toastOptions={{
          style: {
            fontFamily: '"DM Sans", sans-serif',
            fontSize: "14px",
          },
        }}
      />
    </NotificationContext.Provider>
  );
}

export const useNotification = () => useContext(NotificationContext);

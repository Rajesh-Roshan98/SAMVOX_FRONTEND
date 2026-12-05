/**
 * Global Application Notification & Toast Viewport
 * Automatically synchronizes appearance with the active application theme.
 */

import { Toaster } from "sonner";
import { useTheme } from "@/hooks/useTheme";

export function ToastProvider({ children }) {
  const { resolvedTheme } = useTheme();

  return (
    <>
      {children}
      <Toaster
        theme={resolvedTheme}
        position="bottom-right"
        offset={{ bottom: 20, right: 20 }}
        mobileOffset={{ bottom: 16, right: 12 }}
        closeButton
        richColors
        expand={false}
        duration={4000}
        visibleToasts={5}
        toastOptions={{
          style: {
            fontFamily: "inherit",
          },
          className: "samvox-toast-item",
        }}
      />
    </>
  );
}
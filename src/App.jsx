/**
 * Root Application Assembly
 * Wraps QueryProvider, ThemeProvider, and ToastProvider around AppRouter.
 */

import { QueryProvider } from "@/app/providers/QueryProvider";
import { ThemeProvider } from "@/app/providers/ThemeProvider";
import { ToastProvider } from "@/app/providers/ToastProvider";
import AppRouter from "@/app/router/AppRouter";

export function App() {
  return (
    <QueryProvider>
      <ThemeProvider>
        <ToastProvider>
          <AppRouter />
        </ToastProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}

export default App;
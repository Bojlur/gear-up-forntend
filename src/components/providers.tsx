"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, useTheme } from "next-themes";
import { useState, type ReactNode } from "react";
import { Toaster, toast } from "sonner";
import { ApiError, errorMessage } from "@/lib/api-error";
import { keys } from "@/lib/query-keys";

declare module "@tanstack/react-query" {
  interface Register {
    /** Set `inlineError` when the component shows the error itself. */
    mutationMeta: { inlineError?: boolean };
  }
}

function createClient() {
  const onExpired = (error: unknown) => {
    if (!(error instanceof ApiError) || error.status !== 401) return false;
    client.setQueryData(keys.me, null);
    const here = window.location.pathname + window.location.search;
    if (!here.startsWith("/auth")) {
      toast.error("Your session has ended. Please log in again.", { id: "session" });
      window.location.assign(`/auth/login?next=${encodeURIComponent(here)}`);
    }
    return true;
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (error) => void onExpired(error) }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) => {
        if (mutation.meta?.inlineError) return;
        if (!onExpired(error)) toast.error(errorMessage(error));
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retry network and server faults, never a 4xx.
        retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
  return client;
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster position="top-center" richColors closeButton theme={resolvedTheme === "dark" ? "dark" : "light"} />;
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={client}>
        {children}
        <ThemedToaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

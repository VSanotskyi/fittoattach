import type { ReactNode } from "react";

export function ToolMain({ children }: { children: ReactNode }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-3xl px-5 py-12 sm:px-12 sm:py-20"
    >
      {children}
    </main>
  );
}

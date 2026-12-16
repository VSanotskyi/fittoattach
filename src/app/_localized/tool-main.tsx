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

export function ToolHeading({
  title,
  description,
  active,
  children,
}: {
  title: string;
  description: string;
  active: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="border-l-4 border-primary pl-5 sm:pl-8">
      <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
        {title}
      </h1>
      {!active && (
        <>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
            {description}
          </p>
          {children}
        </>
      )}
    </div>
  );
}

"use client";

import { createContext, useContext, type ComponentProps } from "react";

export const HasLocalFiles = createContext(false);

export function WorkspaceLink(props: ComponentProps<"a">) {
  const busy = useContext(HasLocalFiles);
  return <a {...props} target={busy ? "_blank" : undefined} rel="noopener" />;
}

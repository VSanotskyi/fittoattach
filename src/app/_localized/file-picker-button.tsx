import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type Props = Omit<ComponentProps<"button">, "type"> & { hasFiles: boolean };

export function FilePickerButton({ hasFiles, ...props }: Props) {
  return (
    <Button
      {...props}
      type="button"
      data-file-picker=""
      size="touch"
      variant={hasFiles ? "secondary" : "default"}
    />
  );
}

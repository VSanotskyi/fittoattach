import { useId, useState } from "react";
import { Lock, LockOpen, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { defaultResize, type Resize } from "@/lib/image-processing/resize";
import type { Locale } from "./locales";
import { cropLabels } from "./crop-labels";
import type { resizeCopy } from "./resize-copy";

type Settings = {
  mode: "percent" | "width" | "height" | "exact";
  width: string;
  height: string;
  percent: string;
  fit: "fit" | "stretch";
};
const initial: Settings = {
  mode: "percent",
  percent: String(defaultResize.value),
  width: "1080",
  height: "1080",
  fit: "fit",
};
const sizes = [
  ["profile", 400, 400],
  ["Instagram Post", 1080, 1080],
  ["Instagram Story", 1080, 1920],
  ["Full HD", 1920, 1080],
  ["4K", 3840, 2160],
] as const;
function request(s: Settings): Resize | null {
  const valid = (value: string, max = 8192) =>
    /^\d+$/.test(value) && Number(value) > 0 && Number(value) <= max;
  if (s.mode !== "exact")
    return valid(s[s.mode], s.mode === "percent" ? 400 : 8192)
      ? { mode: s.mode, value: Number(s[s.mode]) }
      : null;
  if (
    !valid(s.width) ||
    !valid(s.height) ||
    Number(s.width) * Number(s.height) > 16000000
  )
    return null;
  return { mode: s.fit, width: Number(s.width), height: Number(s.height) };
}

export function ResizeControls({
  locale,
  copy: t,
  onChange,
}: {
  locale: Locale;
  copy: (typeof resizeCopy)[Locale];
  onChange: (value: Resize | null) => void;
}) {
  const id = useId();
  const c = cropLabels[locale];
  const [steps, setSteps] = useState([initial]);
  const [index, setIndex] = useState(0);
  const [typing, setTyping] = useState(false);
  const current = steps[index];
  const invalid = request(current) === null;

  function update(next: Settings, input = false) {
    const before = steps.slice(0, index + (input && typing ? 0 : 1)).slice(-30);
    setTyping(input);
    setSteps([...before, next]);
    setIndex(before.length);
    onChange(request(next));
  }
  function move(delta: number) {
    setTyping(false);
    setIndex(index + delta);
    onChange(request(steps[index + delta]));
  }
  function input(key: "width" | "height" | "percent") {
    const label = key === "percent" ? t.percent + " (%)" : c[key] + " (px)";
    return (
      <Field className="min-w-0 gap-1">
        <FieldLabel htmlFor={id + key}>{label}</FieldLabel>
        <Input
          id={id + key}
          inputMode="numeric"
          value={current[key]}
          aria-invalid={invalid}
          aria-describedby={invalid ? id + "error" : undefined}
          onBlur={() => {
            setTyping(false);
          }}
          onChange={(e) => update({ ...current, [key]: e.target.value }, true)}
        />
      </Field>
    );
  }
  const options = {
    percent: t.percent,
    width: c.width,
    height: c.height,
    exact: t.exact,
  };
  const preset =
    current.mode === "exact"
      ? sizes.find(
          ([, w, h]) =>
            String(w) === current.width && String(h) === current.height,
        )
      : undefined;
  return (
    <FieldGroup className="my-4 gap-3 border-y border-border py-4">
      <div className="flex items-end gap-1">
        <Field className="min-w-0 flex-1 gap-1">
          <FieldLabel htmlFor={id}>{t.mode}</FieldLabel>
          <Select
            value={preset?.[0] ?? current.mode}
            onValueChange={(v) => {
              const size = sizes.find(([name]) => name === v);
              if (size)
                update({
                  ...current,
                  mode: "exact",
                  fit: "fit",
                  width: String(size[1]),
                  height: String(size[2]),
                });
              else if (Object.hasOwn(options, v))
                update({ ...current, mode: v as Settings["mode"] });
            }}
          >
            <SelectTrigger id={id} className="w-full min-w-0">
              <SelectValue>{options[current.mode]}</SelectValue>
            </SelectTrigger>
            <SelectContent position="popper" align="start">
              <SelectGroup>
                {Object.entries(options).map(([key, label]) => (
                  <SelectItem value={key} key={key}>
                    {label}
                  </SelectItem>
                ))}
                {sizes.map(([name, w, h]) => (
                  <SelectItem value={name} key={name}>
                    {name === "profile" ? t.profile : name} · {w} × {h}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Button
          size="icon-touch"
          variant="ghost"
          disabled={!index}
          aria-label={c.undo + " · " + t.menu}
          title={c.undo}
          onClick={() => move(-1)}
        >
          <Undo2 />
        </Button>
        <Button
          size="icon-touch"
          variant="ghost"
          disabled={index === steps.length - 1}
          aria-label={c.redo + " · " + t.menu}
          title={c.redo}
          onClick={() => move(1)}
        >
          <Redo2 />
        </Button>
      </div>
      {current.mode === "exact" ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            {input("width")}
            {input("height")}
          </div>
          <ToggleGroup
            variant="outline"
            size="touch"
            type="single"
            aria-label={c.ratio}
            value={current.fit}
            onValueChange={(fit) => {
              if (fit === "fit" || fit === "stretch")
                update({ ...current, fit });
            }}
          >
            <ToggleGroupItem value="fit">
              <Lock data-icon="inline-start" />
              {t.fit}
            </ToggleGroupItem>
            <ToggleGroupItem value="stretch">
              <LockOpen data-icon="inline-start" />
              {t.stretch}
            </ToggleGroupItem>
          </ToggleGroup>
          <p className="text-sm text-muted-foreground">
            {current.fit === "fit" ? t.pad : t.distort}
          </p>
        </>
      ) : (
        input(current.mode)
      )}
      {invalid && (
        <p role="alert" className="text-sm text-destructive" id={id + "error"}>
          {t.invalid}
        </p>
      )}
    </FieldGroup>
  );
}

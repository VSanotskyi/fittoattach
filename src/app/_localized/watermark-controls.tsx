import { useId, useRef } from "react";
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  CircleDot,
  ImagePlus,
  Repeat,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Mark } from "@/lib/image-processing/watermark";
import type { Locale } from "./locales";
import { watermarkCopy } from "./watermark-copy";

const directions = [
  ArrowUpLeft,
  ArrowUp,
  ArrowUpRight,
  ArrowLeft,
  CircleDot,
  ArrowRight,
  ArrowDownLeft,
  ArrowDown,
  ArrowDownRight,
];

const ranges = [
  ["size", 10, 80, "%"],
  ["transparency", 0, 95, "%"],
  ["angle", -180, 180, "°"],
] as const;

export function WatermarkControls({
  locale,
  mark,
  onChange,
  onLogo,
  disabled,
}: {
  locale: Locale;
  mark: Mark;
  onChange: (patch: Partial<Mark>, group?: string) => void;
  onLogo: (file: File) => void;
  disabled: boolean;
}) {
  const t = watermarkCopy[locale];
  const picker = useRef<HTMLInputElement>(null);
  const colorId = useId();
  return (
    <FieldGroup className="min-w-0 gap-3">
      <ToggleGroup
        type="single"
        size="touch"
        variant="outline"
        value={mark.logo ? "logo" : "text"}
        disabled={disabled}
        onValueChange={(value) => {
          if (value === "text") onChange({ logo: undefined });
          if (value === "logo") picker.current?.click();
        }}
      >
        <ToggleGroupItem value="text">
          <Type data-icon="inline-start" aria-hidden />
          {t.text}
        </ToggleGroupItem>
        <ToggleGroupItem value="logo">
          <ImagePlus data-icon="inline-start" aria-hidden />
          {t.logo}
        </ToggleGroupItem>
      </ToggleGroup>
      <Input
        ref={picker}
        className="hidden"
        type="file"
        aria-label={t.chooseLogo}
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) onLogo(file);
        }}
      />
      {mark.logo ? (
        <Button
          type="button"
          size="touch"
          variant="outline"
          disabled={disabled}
          onClick={() => picker.current?.click()}
        >
          <ImagePlus data-icon="inline-start" aria-hidden />
          {t.chooseLogo}
        </Button>
      ) : (
        <Field data-disabled={disabled || undefined}>
          <Input
            aria-label={t.text}
            placeholder={t.placeholder}
            value={mark.text}
            maxLength={80}
            disabled={disabled}
            onChange={(event) => onChange({ text: event.target.value }, "text")}
          />
          <div className="flex items-center gap-3">
            <FieldLabel htmlFor={colorId}>{t.color}</FieldLabel>
            <Input
              id={colorId}
              type="color"
              className="w-16"
              value={mark.color}
              disabled={disabled}
              onChange={(event) =>
                onChange({ color: event.target.value }, "color")
              }
            />
          </div>
        </Field>
      )}
      <div className="grid items-start gap-3 @[19rem]/field-group:grid-cols-[minmax(0,1fr)_auto]">
        <FieldGroup className="gap-1">
          {ranges.map(([key, min, max, unit]) => (
            <Field
              key={key}
              className="gap-0"
              data-disabled={disabled || undefined}
            >
              <div className="flex justify-between gap-2 text-sm font-medium">
                {t[key]}{" "}
                <span className="tabular-nums">
                  {mark[key]}
                  {unit}
                </span>
              </div>
              <Slider
                aria-label={t[key]}
                min={min}
                max={max}
                value={[mark[key]]}
                disabled={disabled}
                onValueChange={([value]) => onChange({ [key]: value }, key)}
              />
            </Field>
          ))}
        </FieldGroup>
        <Field
          className="items-center"
          data-disabled={disabled || mark.repeat || undefined}
        >
          <span className="text-center text-sm font-medium">{t.position}</span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="icon-touch"
            className="grid justify-center grid-cols-[repeat(3,2.75rem)]"
            aria-label={t.position}
            disabled={disabled || mark.repeat}
            value={String(
              directions.findIndex(
                (_, i) =>
                  mark.x === (i % 3) / 2 && mark.y === Math.floor(i / 3) / 2,
              ),
            )}
            onValueChange={(value) => {
              if (!value) return;
              const index = Number(value);
              onChange({ x: (index % 3) / 2, y: Math.floor(index / 3) / 2 });
            }}
          >
            {directions.map((Icon, i) => (
              <ToggleGroupItem
                key={i}
                value={String(i)}
                aria-label={t.positions[i]}
                title={t.positions[i]}
              >
                <Icon aria-hidden />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
      </div>
      <Button
        type="button"
        size="touch"
        variant={mark.repeat ? "default" : "outline"}
        aria-pressed={mark.repeat}
        disabled={disabled}
        onClick={() => onChange({ repeat: !mark.repeat })}
      >
        <Repeat data-icon="inline-start" aria-hidden />
        {t.repeat}
      </Button>
    </FieldGroup>
  );
}

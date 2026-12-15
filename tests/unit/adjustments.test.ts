import { it, expect, vi } from "vitest";
import {
  neutral,
  adjustColors,
} from "../../src/lib/image-processing/adjustments";

it.each([
  [{ brightness: 50 }, [164, 114, 64, 127]],
  [{ contrast: -100 }, [128, 128, 128, 127]],
  [{ saturation: -100 }, [57, 57, 57, 127]],
  [{ warmth: 50 }, [125, 50, 0, 127]],
  [{ warmth: -50 }, [75, 50, 25, 127]],
])("adjusts %o without modifying alpha", (change, expected) => {
  const data = new Uint8ClampedArray([100, 50, 0, 127]);
  const ctx = {
    canvas: { width: 1, height: 1 },
    getImageData: () => ({ data }),
    putImageData: vi.fn(),
  };
  adjustColors(ctx as unknown as CanvasRenderingContext2D, {
    ...neutral,
    ...change,
  });
  expect([...data]).toEqual(expected);
  expect(ctx.putImageData).toHaveBeenCalledOnce();
});

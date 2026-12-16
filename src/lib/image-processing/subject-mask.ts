export const maskEdge = 320;
const area = maskEdge * maskEdge;

// U²-NetP expects RGB planes normalized using ImageNet channel statistics.
export function modelInput(pixels: Uint8ClampedArray) {
  const tensor = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    tensor[i] = (pixels[i * 4] / 255 - 0.485) / 0.229;
    tensor[i + area] = (pixels[i * 4 + 1] / 255 - 0.456) / 0.224;
    tensor[i + 2 * area] = (pixels[i * 4 + 2] / 255 - 0.406) / 0.225;
  }
  return tensor;
}

export function subjectMask(scores: Float32Array) {
  if (scores.length !== area) throw Error("Invalid mask dimensions");
  const rgba = new Uint8ClampedArray(area * 4);
  let foreground = false,
    background = false;
  for (let i = 0; i < area; i++) {
    const score = scores[i];
    if (!Number.isFinite(score)) throw Error("Invalid mask value");
    // Retain soft edges but discard faint noise in clear areas.
    rgba[4 * i + 3] = (255 * (score - 0.03)) / 0.94;
    if (score > 0.6) foreground = true;
    if (score < 0.4) background = true;
  }
  return foreground && background ? rgba : null;
}

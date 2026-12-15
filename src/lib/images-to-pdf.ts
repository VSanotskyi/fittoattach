import { inspectImage } from "./image-processing/inspect";

export type Layout = {
  paper: "A4" | "A5" | "Letter" | "original";
  orientation: "auto" | "portrait" | "landscape";
  margin: number;
};
const points = 72 / 25.4;
const sizes = {
  A4: [210 * points, 297 * points],
  A5: [148 * points, 210 * points],
  Letter: [612, 792],
};

export function placement(
  width: number,
  height: number,
  { paper, orientation, margin }: Layout,
) {
  const pad = margin * points;
  // At native size use 96 CSS pixels per inch and add margins outside the image.
  const [short, long] =
    paper === "original"
      ? [
          Math.min(width, height) * 0.75 + 2 * pad,
          Math.max(width, height) * 0.75 + 2 * pad,
        ]
      : sizes[paper];
  const landscape =
    orientation === "auto" ? width > height : orientation === "landscape";
  const [w, h] = landscape ? [long, short] : [short, long];
  const scale = Math.min((w - 2 * pad) / width, (h - 2 * pad) / height);
  if (!(scale > 0) || !Number.isFinite(scale))
    throw new Error("Invalid layout");
  return {
    w,
    h,
    x: (w - width * scale) / 2,
    y: (h - height * scale) / 2,
    width: width * scale,
    height: height * scale,
  };
}

// Reserve space for catalog, page objects, drawing commands and cross references.
export function pageBudget(bytes: number, count: number) {
  return Math.floor((bytes - 1024) / Math.max(count, 1)) - 1024;
}

// A fixed PDF 1.4 object graph. Only canvas-encoded JPEGs enter binary streams.
// All syntax is ASCII, so offsets are byte positions even for multi-page files.
export async function imagesToPdf(
  images: Blob[],
  layout: Layout,
  limit: number,
  signal: AbortSignal,
) {
  if (!images.length) throw new Error("Empty document");
  const parts: BlobPart[] = [];
  let offset = 0;
  const offsets: number[] = [];
  function write(part: string | Blob) {
    parts.push(part);
    offset += typeof part === "string" ? part.length : part.size;
  }
  function object(body: string, stream?: Blob | string) {
    offsets.push(offset);
    write(offsets.length + " 0 obj\n<< " + body);
    if (stream) {
      const length = typeof stream === "string" ? stream.length : stream.size;
      write(" /Length " + length + " >>\nstream\n");
      write(stream);
      write("\nendstream");
    } else write(" >>");
    write("\nendobj\n");
  }
  write("%PDF-1.4\n");
  write(new Blob([new Uint8Array([37, 226, 227, 207, 211, 10])]));
  object("/Type /Catalog /Pages 2 0 R");
  object(
    `/Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => 3 + i * 3 + " 0 R").join(" ")}]`,
  );
  for (const image of images) {
    signal.throwIfAborted();
    const info = inspectImage(new Uint8Array(await image.arrayBuffer()));
    signal.throwIfAborted();
    if (typeof info === "string" || info.mime !== "image/jpeg")
      throw new Error("Expected JPEG");
    const { width, height } = info;
    const box = placement(width, height, layout);
    const id = offsets.length + 1;
    object(
      `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${box.w.toFixed(4)} ${box.h.toFixed(4)}] /Resources << /XObject << /Photo ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R`,
    );
    object(
      `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,
      image,
    );
    const matrix = [box.width, 0, 0, box.height, box.x, box.y]
      .map((n) => n.toFixed(4))
      .join(" ");
    object("", `q ${matrix} cm /Photo Do Q`);
  }
  const xref = offset;
  const size = offsets.length + 1;
  write(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for (const position of offsets)
    write(String(position).padStart(10, "0") + " 00000 n \n");
  write(
    `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  const file = new File(parts, "fit-to-attach.pdf", {
    type: "application/pdf",
  });
  if (file.size > limit) throw new Error("Document exceeds limit");
  return file;
}

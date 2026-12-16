import { degrees, PDFDocument, type PDFPage } from "pdf-lib";
import { pdfError, readSource, savePdf } from "./pdf-edit";
import { pageLimit, pdfByteLimit } from "./pdf-pages";

// Page numbers match the one-based numbers shown by PDF.js.
export type MergePage = { file: File; number: number; rotation?: number };
export async function mergePdfs(
  pages: readonly MergePage[],
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  if (!pages.length || pages.length > pageLimit) return "pages";
  const groups = new Map<File, Map<number, number>>();
  let bytes = 0;
  for (const [position, { file, number }] of pages.entries()) {
    if (!Number.isInteger(number) || number < 1 || number > pageLimit)
      return "pages";
    let group = groups.get(file);
    if (!group) {
      bytes += file.size;
      if (bytes > pdfByteLimit) return "large";
      group = new Map();
      groups.set(file, group);
    }
    if (group.has(number)) return "pages";
    group.set(number, position);
  }

  try {
    const output = await PDFDocument.create();
    const ordered: PDFPage[] = [];
    for (const [file, positions] of groups) {
      signal.throwIfAborted();
      const source = await readSource(file, signal);
      if (typeof source === "string") return source;
      const numbers = [...positions.keys()];
      if (numbers.some((n) => n > source.getPageCount())) return "pages";
      // Copy once per source so pages share embedded fonts and images.
      const copies = await output.copyPages(
        source,
        numbers.map((n) => n - 1),
      );
      let index = 0;
      for (const position of positions.values())
        ordered[position] = copies[index++];
    }
    signal.throwIfAborted();
    for (const [index, page] of ordered.entries()) {
      const rotation = pages[index].rotation ?? 0;
      if (rotation)
        page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      output.addPage(page);
    }
    return await savePdf(output, "merged.pdf", signal);
  } catch (error) {
    return pdfError(error, signal);
  }
}

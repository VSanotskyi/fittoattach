import { PDFDocument } from "pdf-lib";
import { pdfError, readSource, savePdf } from "./pdf-edit";
import { pdfByteLimit } from "./pdf-pages";
import { pageGroups } from "./pdf-ranges";

export async function splitPdf(
  file: File,
  ranges: string,
  signal: AbortSignal,
) {
  try {
    const source = await readSource(file, signal);
    if (typeof source === "string") return source;
    const groups = pageGroups(ranges, source.getPageCount());
    if (!groups) return "ranges";
    const results = [];
    let bytes = 0;
    for (const group of groups) {
      const output = await PDFDocument.create();
      signal.throwIfAborted();
      const pages = await output.copyPages(
        source,
        group.map((n) => n - 1),
      );
      for (const page of pages) output.addPage(page);
      const suffix =
        group.length === 1 ? group[0] : group[0] + "-" + group.at(-1);
      const result = await savePdf(output, "pages-" + suffix + ".pdf", signal);
      if (typeof result === "string") return result;
      // A shared resource can be copied into every part.
      bytes += result.file.size;
      if (bytes > pdfByteLimit) return "large";
      results.push(result);
    }
    return results;
  } catch (error) {
    return pdfError(error, signal);
  }
}

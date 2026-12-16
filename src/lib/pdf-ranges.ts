import { pageLimit } from "./pdf-pages";

// One PDF per comma-separated group. Each source page belongs to at most one output.
export function pageGroups(input: string, count: number) {
  if (!Number.isInteger(count) || count < 1 || count > pageLimit) return;
  const used = new Set<number>();
  const groups: number[][] = [];
  for (const segment of input.split(",")) {
    const match = /^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/.exec(segment.trim());
    if (!match) return;
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (!start || start > end || end > count) return;
    const pages = [];
    for (let n = start; n <= end; n++) {
      if (used.has(n)) return;
      used.add(n);
      pages.push(n);
    }
    groups.push(pages);
  }
  return groups;
}

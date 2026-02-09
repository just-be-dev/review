import type { ReviewComment } from "../types.ts";

export function groupCommentsByLine(
  comments: ReviewComment[],
): Map<number, ReviewComment[]> {
  const map = new Map<number, ReviewComment[]>();

  for (const comment of comments) {
    const line = comment.line ?? comment.original_line;
    if (line == null) continue;

    const existing = map.get(line);
    if (existing) {
      existing.push(comment);
    } else {
      map.set(line, [comment]);
    }
  }

  return map;
}

export function filterCommentsForFile(
  comments: ReviewComment[],
  filePath: string,
): ReviewComment[] {
  return comments.filter((c) => c.path === filePath);
}

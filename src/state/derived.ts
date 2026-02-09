import { createMemo } from "solid-js";
import {
  files,
  fileDiffs,
  reviewComments,
  selectedFileIndex,
  prList,
  filterQuery,
  selectedPRIndex,
} from "./store.ts";
import { filterCommentsForFile, groupCommentsByLine } from "../utils/comment-mapper.ts";
import type { PRFile, FileDiff, ReviewComment, PRListItem } from "../types.ts";

// PR selection derived state
export const filteredPRList = createMemo<PRListItem[]>(() => {
  const list = prList();
  const query = filterQuery().toLowerCase();
  if (!query) return list;
  return list.filter(
    (pr) =>
      pr.title.toLowerCase().includes(query) ||
      String(pr.number).includes(query) ||
      pr.author.login.toLowerCase().includes(query) ||
      pr.repo.toLowerCase().includes(query),
  );
});

export const selectedPR = createMemo<PRListItem | undefined>(() => {
  return filteredPRList()[selectedPRIndex()];
});

// PR review derived state
export const selectedFile = createMemo<PRFile | undefined>(() => {
  return files()[selectedFileIndex()];
});

export const currentDiff = createMemo<FileDiff | undefined>(() => {
  const file = selectedFile();
  if (!file) return undefined;
  return fileDiffs().get(file.path);
});

export const currentFileComments = createMemo<ReviewComment[]>(() => {
  const file = selectedFile();
  if (!file) return [];
  return filterCommentsForFile(reviewComments(), file.path);
});

export const commentsByLine = createMemo<Map<number, ReviewComment[]>>(() => {
  return groupCommentsByLine(currentFileComments());
});

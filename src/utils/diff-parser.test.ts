import { test, expect } from "bun:test";
import { parseDiff } from "./diff-parser.ts";

const sampleDiff = `diff --git a/src/index.ts b/src/index.ts
index abc1234..def5678 100644
--- a/src/index.ts
+++ b/src/index.ts
@@ -1,5 +1,6 @@
 import { foo } from "./foo";
-import { bar } from "./bar";
+import { bar } from "./bar2";
+import { baz } from "./baz";

 export function main() {
   console.log("hello");
@@ -10,3 +11,4 @@ export function main() {
 export function helper() {
   return 42;
 }
+export function newHelper() { return 99; }
diff --git a/src/new-file.ts b/src/new-file.ts
new file mode 100644
index 0000000..abc1234
--- /dev/null
+++ b/src/new-file.ts
@@ -0,0 +1,3 @@
+export function newFunction() {
+  return true;
+}`;

test("parseDiff: parses multiple files", () => {
  const files = parseDiff(sampleDiff);
  expect(files).toHaveLength(2);
});

test("parseDiff: parses file paths", () => {
  const files = parseDiff(sampleDiff);
  expect(files[0]!.oldPath).toBe("src/index.ts");
  expect(files[0]!.newPath).toBe("src/index.ts");
  expect(files[1]!.newPath).toBe("src/new-file.ts");
});

test("parseDiff: detects file status", () => {
  const files = parseDiff(sampleDiff);
  expect(files[0]!.status).toBe("modified");
  expect(files[1]!.status).toBe("added");
});

test("parseDiff: parses hunks", () => {
  const files = parseDiff(sampleDiff);
  expect(files[0]!.hunks).toHaveLength(2);
  expect(files[1]!.hunks).toHaveLength(1);
});

test("parseDiff: parses hunk header", () => {
  const files = parseDiff(sampleDiff);
  const hunk = files[0]!.hunks[0]!;
  expect(hunk.oldStart).toBe(1);
  expect(hunk.oldCount).toBe(5);
  expect(hunk.newStart).toBe(1);
  expect(hunk.newCount).toBe(6);
});

test("parseDiff: parses diff lines with types", () => {
  const files = parseDiff(sampleDiff);
  const lines = files[0]!.hunks[0]!.lines;
  expect(lines[0]!.type).toBe("context");
  expect(lines[0]!.content).toBe("import { foo } from \"./foo\";");
  expect(lines[1]!.type).toBe("remove");
  expect(lines[2]!.type).toBe("add");
  expect(lines[3]!.type).toBe("add");
});

test("parseDiff: assigns line numbers", () => {
  const files = parseDiff(sampleDiff);
  const lines = files[0]!.hunks[0]!.lines;

  // Context line: both old and new
  expect(lines[0]!.oldLineNumber).toBe(1);
  expect(lines[0]!.newLineNumber).toBe(1);

  // Remove line: only old
  expect(lines[1]!.oldLineNumber).toBe(2);
  expect(lines[1]!.newLineNumber).toBeUndefined();

  // Add line: only new
  expect(lines[2]!.newLineNumber).toBe(2);
  expect(lines[2]!.oldLineNumber).toBeUndefined();
});

test("parseDiff: new file has all add lines", () => {
  const files = parseDiff(sampleDiff);
  const lines = files[1]!.hunks[0]!.lines;
  expect(lines).toHaveLength(3);
  for (const line of lines) {
    expect(line.type).toBe("add");
  }
});

test("parseDiff: handles empty input", () => {
  expect(parseDiff("")).toHaveLength(0);
});

test("parseDiff: preserves rawDiff per file", () => {
  const files = parseDiff(sampleDiff);
  expect(files[0]!.rawDiff).toContain("diff --git a/src/index.ts b/src/index.ts");
  expect(files[1]!.rawDiff).toContain("diff --git a/src/new-file.ts b/src/new-file.ts");
});

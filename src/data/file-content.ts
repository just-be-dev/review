import { fetchFileContent } from "./gh.ts";

const cache = new Map<string, string>();

function cacheKey(ref: string, path: string): string {
  return `${ref}:${path}`;
}

export async function getFileContent(ref: string, path: string): Promise<string> {
  const key = cacheKey(ref, path);
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  try {
    const content = await fetchFileContent(ref, path);
    cache.set(key, content);
    return content;
  } catch {
    return "";
  }
}

export function clearFileContentCache(): void {
  cache.clear();
}

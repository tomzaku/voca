// transformers.js keeps each model's files in Cache Storage under this name,
// one entry per file, keyed by its Hugging Face URL.
const CACHE = 'transformers-cache';

/** Whether any of `urls` is one of `modelId`'s files. */
export function holdsModel(urls: string[], modelId: string): boolean {
  return urls.some((url) => url.includes(`/${modelId}/`));
}

/** Whether `modelId` was downloaded on this device already. */
export async function isModelCached(modelId: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(CACHE);
    const keys = await cache.keys();
    return holdsModel(keys.map((request) => request.url), modelId);
  } catch {
    return false;
  }
}

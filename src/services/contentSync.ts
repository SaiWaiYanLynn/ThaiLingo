// Keeps a copy of the backend's phrases and words on the phone.
// At launch the app uses the saved copy. In the background it downloads a newer one for the next launch,
// so the screens never change while the user is reading, and the app still works offline.
import { applyContent, getBundleId } from '@/data/content';
import type { ContentFile } from '@/data/types';
import { validateContent } from '@/data/validate';
import { KEYS, readJSON, writeJSON } from '@/storage/storage';

type DownloadedContent = ContentFile & { version: number; bundleId?: string };

export type SyncResult = 'updated' | 'unchanged' | 'skipped' | 'failed';

// Rejects broken data, so a bad server response can never break the app.
export function isUsableContent(value: unknown): boolean {
  try {
    const c = value as DownloadedContent;
    return typeof c.version === 'number' && c.phrases.length > 0 && validateContent(c).length === 0;
  } catch {
    return false;
  }
}

// A saved copy made by a different app version is ignored: the content built into the new app may be newer.
async function readSaved(): Promise<DownloadedContent | null> {
  const saved = await readJSON<DownloadedContent | null>(KEYS.content, null, isUsableContent);
  return saved && saved.bundleId === getBundleId() ? saved : null;
}

export async function loadSavedContent(): Promise<void> {
  const saved = await readSaved();
  if (saved) applyContent(saved, saved.version);
}

export async function syncContent(url = process.env.EXPO_PUBLIC_API_URL): Promise<SyncResult> {
  if (!url) return 'skipped';
  try {
    const saved = await readSaved();
    const response = await fetch(`${url}/v1/content`, {
      headers: saved ? { 'If-None-Match': `"v${saved.version}"` } : {},
    });
    if (response.status === 304) return 'unchanged';
    if (!response.ok) return 'failed';
    const next: unknown = await response.json();
    if (!isUsableContent(next)) return 'failed';
    if ((next as DownloadedContent).version === saved?.version) return 'unchanged';
    return (await writeJSON(KEYS.content, { ...(next as DownloadedContent), bundleId: getBundleId() })) ? 'updated' : 'failed';
  } catch {
    return 'failed';
  }
}

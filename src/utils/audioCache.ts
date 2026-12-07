import type { CharacterEntry } from '../data/characters';

/**
 * Zero-Latency In-Memory Audio Cache & Preloader for GitHub Pages / CDN.
 * - Fetches MP3 clips once and converts them to local in-memory Blob URLs (`blob:...`)
 * - Deduplicates concurrent in-flight fetches so rapid clicks never trigger duplicate requests
 * - Eliminates 400ms-1500ms overseas GitHub CDN audio startup delay!
 */
const blobUrlCache = new Map<string, string>();
const inflightMap = new Map<string, Promise<string>>();

export function isAudioCached(src?: string): boolean {
  return Boolean(src && blobUrlCache.has(src));
}

export function getImmediateCachedUrl(src: string): string | null {
  return blobUrlCache.get(src) ?? null;
}

export async function preloadAudioUrl(src?: string): Promise<string | null> {
  if (!src) return null;
  const cached = blobUrlCache.get(src);
  if (cached) return cached;

  const existing = inflightMap.get(src);
  if (existing) return existing;

  const p = fetch(src)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.blob();
    })
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      blobUrlCache.set(src, url);
      inflightMap.delete(src);
      return url;
    })
    .catch(() => {
      inflightMap.delete(src);
      return src; // Graceful fallback to original URL
    });

  inflightMap.set(src, p);
  return p;
}

export function preloadAudioUrls(urls: (string | undefined)[]): void {
  const unique = Array.from(new Set(urls.filter((u): u is string => Boolean(u))));
  for (const url of unique) {
    if (!blobUrlCache.has(url) && !inflightMap.has(url)) {
      void preloadAudioUrl(url);
    }
  }
}

export function collectCharacterAudioUrls(char: CharacterEntry): string[] {
  const urls: string[] = [];
  for (const q of char.quotes) {
    if (q.voiceSrc) urls.push(q.voiceSrc);
  }
  if (char.easterEgg?.voiceSrc) urls.push(char.easterEgg.voiceSrc);
  if (char.secondaryEgg?.voiceSrc) urls.push(char.secondaryEgg.voiceSrc);
  if (char.id === 'dio_p3') urls.push('./voices/timestop_dio_enter.mp3');
  if (char.id === 'jotaro') {
    urls.push('./voices/timestop_jotaro_enter.mp3', './voices/jotaro_q2_ora.mp3');
  }
  return Array.from(new Set(urls));
}

export function preloadCharacterAudio(char: CharacterEntry): void {
  preloadAudioUrls(collectCharacterAudioUrls(char));
}

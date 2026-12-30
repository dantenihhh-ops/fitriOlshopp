export function parsePhotos(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

export function serializePhotos(photos: string[]): string {
  return JSON.stringify(photos.slice(0, 4));
}

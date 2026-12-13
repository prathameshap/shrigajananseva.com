import galleryJson from "@/content/data/gallery.json";
import type { LocalizedText } from "@/lib/i18n";

/**
 * Photo albums.
 *
 * Photographs are held in the trustees' Google Drive rather than committed to
 * this repository — 60 originals run to roughly 210 MB, which does not belong
 * in git. Only the file ids live here; `next/image` fetches and optimises
 * them server-side at build and request time.
 */

export type GalleryPhoto = {
  id: string;
  /** Optional caption. Absent for most, which is fine — see `photoAlt`. */
  caption?: LocalizedText;
  /**
   * Marks this photograph as the home page hero.
   *
   * Exactly one photo across all albums should carry it. Move the flag to a
   * different photo and the front of the site changes — no code edit and no
   * developer needed. `heroPhoto()` takes the first one it finds.
   */
  hero?: boolean;
  /** Alt text for the hero. Worth writing properly — it is the page's main image. */
  heroAlt?: LocalizedText;
};

export type Album = {
  slug: string;
  title: LocalizedText;
  year: number;
  driveFolderId: string;
  photos: GalleryPhoto[];
};

const doc = galleryJson as unknown as { albums: Album[] };

export const albums: Album[] = doc.albums;

export function getAlbum(slug: string): Album | undefined {
  return albums.find((album) => album.slug === slug);
}

export function totalPhotos(): number {
  return albums.reduce((sum, album) => sum + album.photos.length, 0);
}

/**
 * The photograph tagged `hero: true`, with the album it came from.
 *
 * Returns null when nothing is tagged, and the home page falls back to the
 * committed utsav photograph. That fallback matters: a hero that vanishes
 * because someone untagged a photo, or deleted it from Drive, would leave a
 * blank band at the top of the site.
 */
export function heroPhoto(): { photo: GalleryPhoto; album: Album } | null {
  for (const album of albums) {
    const photo = album.photos.find((candidate) => candidate.hero);
    if (photo) return { photo, album };
  }
  return null;
}

/**
 * Drive's thumbnail endpoint, which serves a resized JPEG for any file the
 * folder shares publicly. `next/image` consumes this as its source and
 * re-encodes to WebP at the sizes the page actually requests.
 *
 * We ask Drive for 1600px once and let Next downscale, rather than requesting
 * a different Drive URL per breakpoint — one upstream fetch per photo instead
 * of five, and Drive throttles aggressive callers.
 */
export function driveSrc(id: string, width = 1600): string {
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;
}

/**
 * Alt text.
 *
 * The source filenames are camera serials (IMG_4628.JPG) and carry no meaning,
 * so repeating them would be worse than useless to a screen reader. Until
 * trustees caption individual photographs, each one is described by its album
 * and position — which is honest, and lets someone say "photo 12" to a friend.
 */
export function photoAlt(album: Album, index: number, localeTitle: string): string {
  return `${localeTitle} — photograph ${index + 1} of ${album.photos.length}`;
}

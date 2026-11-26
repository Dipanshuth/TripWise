import type { SyntheticEvent } from 'react';
import { mockPlaces } from '../data/places';

export const PLACE_NO_IMAGE_SVG =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiB2aWV3Qm94PSIwIDAgMTUwIDE1MCI+PHJlY3Qgd2lkdGg9IjE1MCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNlZWVlZWUiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGFsaWdubWVudC1iYXNlbGluZT0ibWlkZGxlIiBmaWxsPSIjYWFhYWFhIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';

export interface PlaceImageCandidate {
  id?: string | number;
  name?: string;
  image?: string;
  image_url?: string;
  destinationId?: string | number;
  destination_id?: string | number;
}

function normalizeDestId(destinationId?: string | number): string | undefined {
  if (destinationId === undefined || destinationId === null || destinationId === '') {
    return undefined;
  }
  const str = String(destinationId).trim();
  return str.startsWith('d') ? str : `d${str}`;
}

/**
 * Look up a verified fallback image URL from mockPlaces by destination and place name.
 */
export function getMockPlaceImage(
  place?: PlaceImageCandidate | null,
  destinationId?: string | number
): string {
  if (!place) return '';
  const targetName = (place.name || '').trim().toLowerCase();
  const normDest = normalizeDestId(destinationId ?? place.destinationId ?? place.destination_id);

  if (targetName) {
    if (normDest) {
      const exactMatch = mockPlaces.find(
        p => p.destinationId === normDest && p.name.trim().toLowerCase() === targetName
      );
      if (exactMatch?.image) return exactMatch.image;
    }
    const nameMatch = mockPlaces.find(p => p.name.trim().toLowerCase() === targetName);
    if (nameMatch?.image) return nameMatch.image;
  }

  if (place.id !== undefined && place.id !== null) {
    const idStr = String(place.id);
    const idMatch = mockPlaces.find(p => String(p.id) === idStr || String(p.id) === `p${idStr}`);
    if (idMatch?.image) return idMatch.image;
  }

  return '';
}

/**
 * Resolve the best initial image src for a place, falling back to mockPlaces before the placeholder.
 */
export function getPlaceImageSrc(
  place?: PlaceImageCandidate | null,
  destinationId?: string | number
): string {
  const primary = (place?.image_url || place?.image || '').trim();
  if (primary) return primary;
  const fallback = getMockPlaceImage(place, destinationId);
  return fallback || PLACE_NO_IMAGE_SVG;
}

/**
 * On image load failure, try the mockPlaces fallback once before showing the "No Image" placeholder.
 */
export function handlePlaceImageError(
  e: SyntheticEvent<HTMLImageElement>,
  place?: PlaceImageCandidate | null,
  destinationId?: string | number
): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied !== '1') {
    img.dataset.fallbackApplied = '1';
    const fallback = getMockPlaceImage(place, destinationId);
    if (fallback && img.src !== fallback) {
      img.src = fallback;
      return;
    }
  }
  if (img.src !== PLACE_NO_IMAGE_SVG) {
    img.src = PLACE_NO_IMAGE_SVG;
  }
}

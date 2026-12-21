/** Catalog rows keep the cover in image so existing feeds and carts still see it. */
export function catalogPhotos(image: unknown, gallery: unknown): string[] {
  const photos = [image, ...(Array.isArray(gallery) ? gallery : [])];
  return [
    ...new Set(
      photos.flatMap((photo) =>
        typeof photo === "string" && photo.trim() ? [photo.trim()] : [],
      ),
    ),
  ];
}

export function photoFields(photos: string[]) {
  const [image = null, ...gallery] = photos;
  return { image, gallery };
}

/** Only pan where the scaled, object-fit: contain photo extends past the viewport. */
export function clampPhotoPan(
  viewport: { clientWidth: number; clientHeight: number },
  image: { naturalWidth: number; naturalHeight: number },
  scale: number,
  position: { x: number; y: number },
) {
  const { clientWidth: w, clientHeight: h } = viewport;
  const { naturalWidth, naturalHeight } = image;
  if (!naturalWidth || !naturalHeight || scale <= 1) return { x: 0, y: 0 };
  const ratio = Math.min(w / naturalWidth, h / naturalHeight) * scale;
  const maxX = Math.max(0, (naturalWidth * ratio - w) / 2);
  const maxY = Math.max(0, (naturalHeight * ratio - h) / 2);
  return {
    x: maxX ? Math.min(maxX, Math.max(-maxX, position.x)) : 0,
    y: maxY ? Math.min(maxY, Math.max(-maxY, position.y)) : 0,
  };
}

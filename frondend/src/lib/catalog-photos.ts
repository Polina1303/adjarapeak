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

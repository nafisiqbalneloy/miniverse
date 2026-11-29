export const PHOTO_BUCKET = "minifig-photos";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Storage path for a new photo: `<user id>/<random>.<ext>` (matches the bucket policies). */
export function newPhotoPath(userId: string, mimeType: string) {
  return `${userId}/${crypto.randomUUID()}.${EXT[mimeType] ?? "jpg"}`;
}

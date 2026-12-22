export const OPTIMIZED_IMAGE_HOSTS = [
  "images.unsplash.com",
  "images.pexels.com",
  "res.cloudinary.com",
  "i.ibb.co",
];

export function canOptimize(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZED_IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

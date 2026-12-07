/// <reference types="vite/client" />

export const PRODUCT_IMAGE_DIRECTORY = 'images/products';

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">` +
      `<rect width="320" height="200" fill="#f5ede4"/>` +
      `<circle cx="160" cy="95" r="46" fill="#e6d3be"/>` +
      `<text x="160" y="168" font-family="Arial, sans-serif" font-size="13" fill="#7c5a3a" text-anchor="middle">Add photo in public/images/products/</text>` +
      `</svg>`,
  );

export const getProductImage = (filename?: string): string => {
  if (!filename) return FALLBACK_PRODUCT_IMAGE;
  const trimmed = filename.trim();
  if (!trimmed) return FALLBACK_PRODUCT_IMAGE;
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  const cleanName = trimmed.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${PRODUCT_IMAGE_DIRECTORY}/${encodeURIComponent(cleanName)}`;
};

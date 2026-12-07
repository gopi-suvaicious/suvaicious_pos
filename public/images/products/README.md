# Product Photographs (`public/images/products/`)

Place all product food photographs in this folder.

## How to Add or Replace a Product Image

1. **Add / Replace the file** in `public/images/products/` (use lowercase filenames without spaces, e.g., `paneer-tikka.jpg`, `lemon-juice.jpg`).
2. **Update `src/data/products.ts`**: set the product's `image` field to the exact filename (e.g., `image: 'paneer-tikka.jpg'`).
3. **Rebuild & deploy**:
   ```bash
   npm run build
   ```

## Notes
- Filenames are **case-sensitive** on GitHub Pages (Linux). Keep all filenames lowercase with hyphens.
- Recommended formats: `.jpg`, `.jpeg`, `.png`, `.webp`.
- If a file is missing, the POS automatically displays a clean fallback image.

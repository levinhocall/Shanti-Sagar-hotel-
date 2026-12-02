/**
 * Explicit image contract. Every asset is declared in data instead of being
 * derived by string replacement, so a missing file is a build-time error rather
 * than a silent 404 in the browser.
 */
export interface ResponsiveImage {
  /** Default/original asset. */
  src: string;
  /** Small square-ish thumbnail for dense lists. */
  thumb: string;
  /** Card-sized asset used in grids. */
  card: string;
  /** Large asset used in dialogs and hero surfaces. */
  large: string;
  /** Optional narrow-viewport variant. */
  mobile?: string;
  /** Optional wide-viewport variant. */
  desktop?: string;
  /** Optional last-resort asset when a variant fails. */
  fallback?: string;
  /** Accessible description. Empty string only when the image is decorative. */
  alt: string;
  width?: number;
  height?: number;
}

export interface GalleryFrame {
  src: string;
  alt: string;
  conceptOnly?: boolean;
}

export interface DishItem {
  id: string;
  name: string;
  category: 'South Indian' | 'North Indian' | 'Rice & More' | 'Specialties';
  image: ResponsiveImage;
  subtitle: string;
  description: string;
  gallery: GalleryFrame[];
}

export interface GalleryItem {
  id: string;
  image: ResponsiveImage;
  title: string;
  credit: string;
  caption: string;
  conceptOnly?: boolean;
}

import { CategoryItem, MenuProduct } from '../types/pos';
import { getProductImage } from '../config/imageConfig';
import { PRODUCTS } from './products';

export const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat-main', name: 'Main Course', enabled: true, order: 1 },
  { id: 'cat-biryani', name: 'Biryani & Rice', enabled: true, order: 2 },
  { id: 'cat-breads', name: 'Breads', enabled: true, order: 3 },
  { id: 'cat-burgers', name: 'Burgers', enabled: true, order: 4 },
  { id: 'cat-beverages', name: 'Beverages', enabled: true, order: 5 },
  { id: 'cat-starters', name: 'Starters', enabled: true, order: 6 },
  { id: 'cat-desserts', name: 'Desserts', enabled: true, order: 7 },
];

export const INITIAL_PRODUCTS: MenuProduct[] = PRODUCTS.map((item) => ({
  id: item.id,
  code: item.code,
  name: item.name,
  category: item.category,
  price: item.price,
  image: getProductImage(item.image),
  imagePosition: item.imagePosition,
  foodType: item.type,
  availability: item.available,
  bestseller: item.bestseller ?? false,
  description: item.description,
  variants: item.variants,
  addOns: item.addOns ?? [],
  preparationTime: item.preparationTime ?? 12,
}));

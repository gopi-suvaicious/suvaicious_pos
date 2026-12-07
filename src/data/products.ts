import { FoodType, ProductAddOn, ProductVariant } from '../types/pos';

export interface ProductConfigItem {
  id: string;
  code: string;
  name: string;
  image: string;
  imagePosition?: string;
  price: number;
  category: string;
  type: FoodType;
  description: string;
  available: boolean;
  bestseller?: boolean;
  preparationTime?: number;
  variants?: ProductVariant[];
  addOns?: ProductAddOn[];
}

const CURRY_VARIANTS: ProductVariant[] = [
  { id: 'regular', label: 'Regular Bowl', priceDelta: 0 },
  { id: 'large', label: 'Family Portion', priceDelta: 140 },
];

const BIRYANI_VARIANTS: ProductVariant[] = [
  { id: 'regular', label: 'Regular', priceDelta: 0 },
  { id: 'extra-rice', label: 'Extra Rice', priceDelta: 50 },
  { id: 'extra-gravy', label: 'Extra Gravy', priceDelta: 35 },
];

const BREAD_VARIANTS: ProductVariant[] = [
  { id: 'regular', label: 'Classic', priceDelta: 0 },
  { id: 'extra-butter', label: 'Extra Butter', priceDelta: 20 },
  { id: 'cheese-stuffed', label: 'Cheese Stuffed', priceDelta: 45 },
];

const BURGER_ADDONS: ProductAddOn[] = [
  { id: 'extra-cheese', name: 'Aged Cheddar Slice', price: 35, foodType: 'veg' },
  { id: 'jalapenos', name: 'Pickled Jalapenos', price: 25, foodType: 'veg' },
  { id: 'fries-side', name: 'Add Salted Fries', price: 75, foodType: 'veg' },
];

const BIRYANI_ADDONS: ProductAddOn[] = [
  { id: 'raita', name: 'Onion Raita Cup', price: 25, foodType: 'veg' },
  { id: 'salan', name: 'Mirchi Ka Salan', price: 35, foodType: 'veg' },
  { id: 'boiled-egg', name: 'Boiled Egg (1 Pc)', price: 25, foodType: 'non-veg' },
];

export const PRODUCTS: ProductConfigItem[] = [
  {
    id: 'prod-1',
    code: 'MP01',
    name: 'Smoked Paneer Tikka Masala',
    image: 'download (13).jpg',
    price: 365,
    category: 'Main Course',
    type: 'veg',
    description:
      'Char-grilled cottage cheese simmered in velvet tomato makhani gravy with kasuri methi.',
    available: true,
    bestseller: true,
    preparationTime: 16,
    variants: CURRY_VARIANTS,
    addOns: [{ id: 'extra-paneer', name: 'Extra Paneer Cubes', price: 70, foodType: 'veg' }],
  },
  {
    id: 'prod-2',
    code: 'MC02',
    name: 'Old Delhi Butter Chicken',
    image: '🍗Malwani Chicken Curry 🍗.jpg',
    price: 425,
    category: 'Main Course',
    type: 'non-veg',
    description:
      'Tandoor-roasted chicken tikka folded into slow-cooked butter tomato gravy.',
    available: true,
    bestseller: true,
    preparationTime: 18,
    variants: CURRY_VARIANTS,
    addOns: [{ id: 'extra-butter', name: 'Extra White Butter', price: 30, foodType: 'veg' }],
  },
  {
    id: 'prod-3',
    code: 'BR01',
    name: 'Hyderabadi Chicken Dum Biryani',
    image: 'Spicy dum biryani.jpg',
    price: 395,
    category: 'Biryani & Rice',
    type: 'non-veg',
    description:
      'Aged basmati rice sealed on dum with saffron, crispy birista and marinated chicken.',
    available: true,
    bestseller: true,
    preparationTime: 20,
    variants: BIRYANI_VARIANTS,
    addOns: BIRYANI_ADDONS,
  },
  {
    id: 'prod-4',
    code: 'BD01',
    name: 'Garlic Butter Naan',
    image: 'garlic-butter-naan.jpg',
    price: 95,
    category: 'Breads',
    type: 'veg',
    description:
      'Blistered clay-oven naan brushed with roasted garlic and cultured butter.',
    available: true,
    bestseller: false,
    preparationTime: 7,
    variants: BREAD_VARIANTS,
  },
  {
    id: 'prod-5',
    code: 'BG01',
    name: 'Wood-Fired Margherita Pizza',
    image: 'wood-fired-margherita-pizza.jpg',
    price: 340,
    category: 'Burgers',
    type: 'veg',
    description:
      'Hand-stretched sourdough crust topped with San Marzano sauce, fresh mozzarella and basil.',
    available: true,
    bestseller: true,
    preparationTime: 14,
    addOns: BURGER_ADDONS,
  },
  {
    id: 'prod-6',
    code: 'BG02',
    name: 'Crispy Chicken Smash Burger',
    image: 'crispy-chicken-smash-burger.jpg',
    price: 295,
    category: 'Burgers',
    type: 'non-veg',
    description:
      'Buttermilk-fried chicken fillet, aged cheddar, house pickles and chipotle aioli in brioche.',
    available: true,
    bestseller: true,
    preparationTime: 12,
    addOns: BURGER_ADDONS,
  },
  {
    id: 'prod-7',
    code: 'BV01',
    name: 'Iced Caramel Espresso',
    image: 'iced-caramel-espresso.jpg',
    price: 185,
    category: 'Beverages',
    type: 'veg',
    description:
      'Double-shot estate espresso poured over chilled milk and burnt caramel.',
    available: true,
    bestseller: false,
    preparationTime: 5,
  },
  {
    id: 'prod-8',
    code: 'BV02',
    name: 'Virgin Mint Mojito',
    image: 'Coctail.jpg',
    price: 155,
    category: 'Beverages',
    type: 'veg',
    description:
      'Muddled garden mint, lime zest, raw cane sugar and sparkling soda.',
    available: true,
    bestseller: false,
    preparationTime: 4,
  },
  {
    id: 'prod-9',
    code: 'ST01',
    name: 'Tandoori Paneer Tikka Platter',
    image: 'Juicy Grilled Chicken Skewers with Sweet & Spicy BBQ Sauce.jpg',
    price: 310,
    category: 'Starters',
    type: 'veg',
    description:
      'Charred paneer cubes, bell peppers and onions served with mint-coriander chutney.',
    available: true,
    bestseller: false,
    preparationTime: 15,
  },
  {
    id: 'prod-10',
    code: 'ST02',
    name: 'Truffle Parmesan Fries',
    image: 'truffle-parmesan-fries.jpg',
    price: 195,
    category: 'Starters',
    type: 'veg',
    description:
      'Crisp skin-on fries tossed in white truffle oil, aged parmesan and parsley.',
    available: true,
    bestseller: false,
    preparationTime: 8,
  },
  {
    id: 'prod-11',
    code: 'DS01',
    name: 'Warm Caramel Chocolate Fondant',
    image: 'warm-caramel-chocolate-fondant.jpg',
    price: 245,
    category: 'Desserts',
    type: 'egg',
    description:
      'Molten dark Belgian chocolate cake paired with Madagascar vanilla bean gelato.',
    available: true,
    bestseller: true,
    preparationTime: 12,
  },
  {
    id: 'prod-12',
    code: 'MC03',
    name: 'Kashmiri Rogan Josh',
    image: 'kashmiri-rogan-josh.jpg',
    price: 465,
    category: 'Main Course',
    type: 'non-veg',
    description:
      'Braised lamb shank slow-cooked with Kashmiri red chilli, fennel and aromatic spices.',
    available: true,
    bestseller: false,
    preparationTime: 22,
    variants: CURRY_VARIANTS,
  },
  {
    id: 'prod-13',
    code: 'BR02',
    name: 'Subz Dum Biryani',
    image: 'subz-dum-biryani.jpg',
    price: 315,
    category: 'Biryani & Rice',
    type: 'veg',
    description:
      'Garden vegetables, paneer and fragrant basmati rice slow-steamed with rose water.',
    available: true,
    bestseller: false,
    preparationTime: 18,
    variants: BIRYANI_VARIANTS,
    addOns: BIRYANI_ADDONS.filter((a) => a.foodType === 'veg'),
  },
  {
    id: 'prod-14',
    code: 'BD02',
    name: 'Tandoori Roti',
    image: 'tandoori-roti.jpg',
    price: 45,
    category: 'Breads',
    type: 'veg',
    description: 'Whole-wheat flatbread baked crisp on the inner wall of the tandoor.',
    available: true,
    bestseller: false,
    preparationTime: 5,
  },
  {
    id: 'prod-15',
    code: 'DS02',
    name: 'Saffron Gulab Jamun (2 Pcs)',
    image: 'Gulab Jamun recipe (with Mawa_khoya) - Cooking Carnival.jpg',
    price: 120,
    category: 'Desserts',
    type: 'veg',
    description:
      'Warm khoya dumplings steeped in cardamom and Kashmiri saffron syrup.',
    available: true,
    bestseller: false,
    preparationTime: 6,
  },
];

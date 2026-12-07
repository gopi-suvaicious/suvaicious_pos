export type FoodType = 'veg' | 'non-veg' | 'egg';

export type ThemeMode = 'light' | 'dark';

export type UiScale = 'sm' | 'md' | 'lg';

export type NavSection = 'billing';

export interface CategoryItem {
  id: string;
  name: string;
  enabled: boolean;
  order: number;
}

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ProductAddOn {
  id: string;
  name: string;
  price: number;
  foodType?: FoodType;
}

export interface MenuProduct {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  image: string;
  imagePosition?: string;
  foodType: FoodType;
  availability: boolean;
  bestseller: boolean;
  description: string;
  variants?: ProductVariant[];
  addOns: ProductAddOn[];
  preparationTime: number;
}

export interface SelectedCustomization {
  variant?: ProductVariant;
  addOns: ProductAddOn[];
  note?: string;
}

export interface CartItem {
  cartItemKey: string;
  product: MenuProduct;
  quantity: number;
  unitPrice: number;
  customization: SelectedCustomization;
}

export interface HeldOrder {
  id: string;
  label: string;
  orderType: OrderType;
  tableNo: string;
  customerName: string;
  items: CartItem[];
  discountType: DiscountType;
  discountValue: number;
  heldAt: string;
}


export type OrderType = 'Dine-In' | 'Takeaway' | 'Delivery';

export type DiscountType = 'percent' | 'flat';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Split';

export type BillAlign = 'left' | 'center' | 'right';
export type PaperSize = '58mm' | '80mm' | 'A4';

export interface BillCustomizationSettings {
  // Branding
  logoDataUrl: string;
  restaurantName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  fssai: string;
  websiteOrSocial: string;

  // Header layout & visibility
  logoSize: number;
  logoAlign: BillAlign;
  nameAlign: BillAlign;
  nameFontSize: number;
  nameBold: boolean;
  showLogo: boolean;
  showName: boolean;
  showTagline: boolean;
  showAddress: boolean;
  showPhone: boolean;
  showEmail: boolean;
  showGstin: boolean;
  showFssai: boolean;
  showWebsite: boolean;

  // Content & metadata
  billTitle: string;
  cashierName: string;
  showBillNumber: boolean;
  showOrderNumber: boolean;
  showDateTime: boolean;
  showTableNumber: boolean;
  showCustomerName: boolean;
  showCustomerPhone: boolean;
  showCashierName: boolean;

  // Tax & charges
  serviceChargePercent: number;
  useIgst: boolean;

  // Footer
  thankYouMessage: string;
  refundPolicy: string;
  promoMessage: string;
  termsAndConditions: string;
  showThankYou: boolean;
  showRefundPolicy: boolean;
  showPromoMessage: boolean;
  showTerms: boolean;

  // Paper format
  paperSize: PaperSize;
}

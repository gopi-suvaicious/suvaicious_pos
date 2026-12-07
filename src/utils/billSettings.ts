import { BillCustomizationSettings, PaperSize } from '../types/pos';

export const BILL_SETTINGS_STORAGE_KEY = 'suvaicious-pos-bill-settings';

export const DEFAULT_BILL_SETTINGS: BillCustomizationSettings = {
  logoDataUrl: '',
  restaurantName: 'Suvaicious Bistro',
  tagline: 'Authentic Indian Kitchen & Craft Dining',
  address: '100 Feet Road, Indiranagar, Bengaluru 560038',
  phone: '+91 80 4123 5678',
  email: 'hello@suvaicious.in',
  gstin: '29AABCS1234F1Z5',
  fssai: '11223344556677',
  websiteOrSocial: '@suvaicious.bistro',

  logoSize: 64,
  logoAlign: 'center',
  nameAlign: 'center',
  nameFontSize: 18,
  nameBold: true,
  showLogo: true,
  showName: true,
  showTagline: true,
  showAddress: true,
  showPhone: true,
  showEmail: false,
  showGstin: true,
  showFssai: true,
  showWebsite: false,

  billTitle: 'TAX INVOICE',
  cashierName: 'Cashier',
  showBillNumber: true,
  showOrderNumber: true,
  showDateTime: true,
  showTableNumber: true,
  showCustomerName: true,
  showCustomerPhone: true,
  showCashierName: true,

  serviceChargePercent: 0,
  useIgst: false,

  thankYouMessage: 'Thank you for dining with us! Visit again.',
  refundPolicy: 'No refunds after order preparation.',
  promoMessage: 'Order direct & save 10% on your next visit!',
  termsAndConditions: 'Subject to Bengaluru jurisdiction.',
  showThankYou: true,
  showRefundPolicy: false,
  showPromoMessage: true,
  showTerms: false,

  paperSize: '80mm',
};

export function loadBillSettings(): BillCustomizationSettings {
  try {
    const raw = window.localStorage.getItem(BILL_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_BILL_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BillCustomizationSettings>;
    return { ...DEFAULT_BILL_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_BILL_SETTINGS;
  }
}

export function saveBillSettings(settings: BillCustomizationSettings): void {
  try {
    window.localStorage.setItem(
      BILL_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function applyPrintPageSize(paperSize: PaperSize): void {
  const styleId = 'pos-print-page-style';
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }

  if (paperSize === '58mm') {
    styleEl.textContent = '@media print { @page { size: 58mm auto; margin: 0; } }';
  } else if (paperSize === '80mm') {
    styleEl.textContent = '@media print { @page { size: 80mm auto; margin: 0; } }';
  } else {
    styleEl.textContent = '@media print { @page { size: A4 portrait; margin: 10mm; } }';
  }
}

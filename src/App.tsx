import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './data/menuData';
import {
  BillCustomizationSettings,
  CartItem,
  CategoryItem,
  DiscountType,
  HeldOrder,
  MenuProduct,
  NavSection,
  OrderType,
  PaymentMethod,
  SelectedCustomization,
  ThemeMode,
} from './types/pos';
import { LeftSidebar } from './components/LeftSidebar';
import { CentreFoodWorkspace } from './components/CentreFoodWorkspace';
import { CartBillingPanel } from './components/CartBillingPanel';
import { CustomizationModal } from './components/CustomizationModal';
import { PaymentModal } from './components/PaymentModal';
import { ProductFormModal } from './components/ProductFormModal';
import { BillCustomizationModal } from './components/BillCustomizationModal';
import { loadBillSettings, saveBillSettings } from './utils/billSettings';

const STORAGE_CATEGORIES_KEY = 'suvaicious-pos-categories';
const STORAGE_PRODUCTS_KEY = 'suvaicious-pos-products';

function buildCartItemKey(
  productId: string,
  customization: SelectedCustomization,
): string {
  const variantKey = customization.variant?.id ?? 'default';
  const addOnKeys = [...customization.addOns]
    .map((a) => a.id)
    .sort()
    .join(',');
  const noteKey = customization.note?.trim().toLowerCase() ?? '';
  return `${productId}__${variantKey}__${addOnKeys}__${noteKey}`;
}

export function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('billing');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('suvaicious-pos-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('suvaicious-pos-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Persistent Menu & Category state
  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CATEGORIES_KEY);
      if (raw) return JSON.parse(raw) as CategoryItem[];
    } catch {
      // Fallback to initial
    }
    return INITIAL_CATEGORIES;
  });

  const [products, setProducts] = useState<MenuProduct[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (raw) return JSON.parse(raw) as MenuProduct[];
    } catch {
      // Fallback to initial
    }
    return INITIAL_PRODUCTS;
  });

  // Edit Mode state (drafts until Save Changes or Cancel Changes)
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [draftCategories, setDraftCategories] =
    useState<CategoryItem[]>(categories);
  const [draftProducts, setDraftProducts] = useState<MenuProduct[]>(products);
  const [isProductFormOpen, setIsProductFormOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<MenuProduct | null>(
    null,
  );

  // Billing filter state (availableOnly defaults to true)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] =
    useState<string>('All Items');

  const [availableOnly, setAvailableOnly] = useState<boolean>(true);

  // Modals
  const [customizingProduct, setCustomizingProduct] =
    useState<MenuProduct | null>(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState<boolean>(false);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState<boolean>(false);

  // Connected POS Cart & Billing state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('Dine-In');
  const [tableNo, setTableNo] = useState<string>('Table 4');
  const [customerName, setCustomerName] = useState<string>('');
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [kotCount, setKotCount] = useState<number>(104);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (
      product: MenuProduct,
      customization: SelectedCustomization,
      quantity: number = 1,
    ) => {
      if (!product.availability) return;

      const variantDelta = customization.variant?.priceDelta ?? 0;
      const addOnsTotal = customization.addOns.reduce(
        (sum, addOn) => sum + addOn.price,
        0,
      );
      const unitPrice = product.price + variantDelta + addOnsTotal;
      const cartItemKey = buildCartItemKey(product.id, customization);

      setCartItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.cartItemKey === cartItemKey,
        );
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartItemKey,
            product,
            quantity,
            unitPrice,
            customization,
          },
        ];
      });
    },
    [],
  );

  const handleSelectProduct = useCallback(
    (product: MenuProduct) => {
      if (isEditMode) return;
      if (!product.availability) {
        showToast(`${product.name} is currently out of stock.`);
        return;
      }

      const requiresCustomization =
        (product.variants && product.variants.length > 0) ||
        product.addOns.length > 0;

      if (requiresCustomization) {
        setCustomizingProduct(product);
        return;
      }

      addToCart(product, { addOns: [] }, 1);
    },
    [addToCart, isEditMode, showToast],
  );

  const handleConfirmCustomization = useCallback(
    (
      product: MenuProduct,
      customization: SelectedCustomization,
      quantity: number,
    ) => {
      addToCart(product, customization, quantity);
      setCustomizingProduct(null);
      showToast(`Added ${quantity} × ${product.name} to bill`);
    },
    [addToCart, showToast],
  );

  const handleIncrementItem = useCallback((cartItemKey: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartItemKey === cartItemKey
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }, []);

  const handleDecrementItem = useCallback((cartItemKey: string) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemKey === cartItemKey
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((cartItemKey: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemKey !== cartItemKey),
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    setDiscountValue(0);
  }, []);

  const handleHoldOrder = useCallback(() => {
    if (cartItems.length === 0) return;
    const held: HeldOrder = {
      id: `hold-${Date.now()}`,
      label: `${orderType}${tableNo ? ` • ${tableNo}` : ''}`,
      orderType,
      tableNo,
      customerName,
      items: cartItems,
      discountType,
      discountValue,
      heldAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setHeldOrders((prev) => [held, ...prev]);
    setCartItems([]);
    setDiscountValue(0);
    showToast(`Order held (${held.label})`);
  }, [
    cartItems,
    orderType,
    tableNo,
    customerName,
    discountType,
    discountValue,
    showToast,
  ]);

  const handleResumeHeldOrder = useCallback(
    (orderId: string) => {
      const target = heldOrders.find((o) => o.id === orderId);
      if (!target) return;
      setOrderType(target.orderType);
      setTableNo(target.tableNo);
      setCustomerName(target.customerName);
      setCartItems(target.items);
      setDiscountType(target.discountType);
      setDiscountValue(target.discountValue);
      setHeldOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast(`Resumed ${target.label}`);
    },
    [heldOrders, showToast],
  );

  const handleDiscardHeldOrder = useCallback((orderId: string) => {
    setHeldOrders((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  const handleSaveOrder = useCallback(() => {
    if (cartItems.length === 0) return;
    showToast(`Order draft saved (${orderType})`);
  }, [cartItems.length, orderType, showToast]);

  const handleSendKot = useCallback(() => {
    if (cartItems.length === 0) return;
    showToast(
      `KOT #${kotCount} sent to kitchen (${orderType}${
        tableNo ? ` • ${tableNo}` : ''
      })`,
    );
    setKotCount((n) => n + 1);
  }, [cartItems.length, kotCount, orderType, tableNo, showToast]);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All Items');
    setAvailableOnly(true);
  }, []);

  // Edit Mode lifecycle
  const handleEnterEditMode = useCallback(() => {
    setDraftCategories(categories);
    setDraftProducts(products);
    setIsEditMode(true);
  }, [categories, products]);

  const handleSaveEditMode = useCallback(() => {
    setCategories(draftCategories);
    setProducts(draftProducts);
    try {
      window.localStorage.setItem(
        STORAGE_CATEGORIES_KEY,
        JSON.stringify(draftCategories),
      );
      window.localStorage.setItem(
        STORAGE_PRODUCTS_KEY,
        JSON.stringify(draftProducts),
      );
    } catch {
      // Ignore storage quota errors
    }
    setIsEditMode(false);
    showToast('Menu changes saved successfully');
  }, [draftCategories, draftProducts, showToast]);

  const handleCancelEditMode = useCallback(() => {
    setDraftCategories(categories);
    setDraftProducts(products);
    setIsEditMode(false);
    showToast('Unsaved changes discarded');
  }, [categories, products, showToast]);

  // Draft Category CRUD
  const handleAddCategory = useCallback(
    (name: string) => {
      if (
        draftCategories.some(
          (c) => c.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        showToast(`Category "${name}" already exists`);
        return;
      }
      const maxOrder = draftCategories.reduce(
        (m, c) => Math.max(m, c.order),
        0,
      );
      setDraftCategories((prev) => [
        ...prev,
        { id: `cat-${Date.now()}`, name, enabled: true, order: maxOrder + 1 },
      ]);
    },
    [draftCategories, showToast],
  );

  const handleEditCategory = useCallback(
    (id: string, newName: string) => {
      const target = draftCategories.find((c) => c.id === id);
      if (!target) return;
      const oldName = target.name;
      setDraftCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name: newName } : c)),
      );
      setDraftProducts((prev) =>
        prev.map((p) =>
          p.category === oldName ? { ...p, category: newName } : p,
        ),
      );
      if (selectedCategory === oldName) {
        setSelectedCategory(newName);
      }
    },
    [draftCategories, selectedCategory],
  );

  const handleDeleteCategory = useCallback(
    (id: string): boolean => {
      const target = draftCategories.find((c) => c.id === id);
      if (!target) return false;
      const assignedCount = draftProducts.filter(
        (p) => p.category === target.name,
      ).length;
      if (assignedCount > 0) {
        window.alert(
          `Cannot delete "${target.name}" because ${assignedCount} product(s) are assigned to it. Please reassign those products first.`,
        );
        return false;
      }
      if (!window.confirm(`Delete category "${target.name}"?`)) {
        return false;
      }
      setDraftCategories((prev) => prev.filter((c) => c.id !== id));
      if (selectedCategory === target.name) {
        setSelectedCategory('All Items');
      }
      return true;
    },
    [draftCategories, draftProducts, selectedCategory],
  );

  const handleToggleCategoryEnabled = useCallback((id: string) => {
    setDraftCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)),
    );
  }, []);

  const handleReorderCategory = useCallback(
    (id: string, direction: 'left' | 'right') => {
      setDraftCategories((prev) => {
        const sorted = [...prev].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex((c) => c.id === id);
        if (idx === -1) return prev;
        const swapIdx = direction === 'left' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
        const tempOrder = sorted[idx].order;
        sorted[idx] = { ...sorted[idx], order: sorted[swapIdx].order };
        sorted[swapIdx] = { ...sorted[swapIdx], order: tempOrder };
        return sorted;
      });
    },
    [],
  );

  // Draft Product CRUD
  const handleSaveProductForm = useCallback(
    (data: Omit<MenuProduct, 'id'>, existingId?: string) => {
      if (existingId) {
        setDraftProducts((prev) =>
          prev.map((p) => (p.id === existingId ? { ...data, id: existingId } : p)),
        );
      } else {
        const newProduct: MenuProduct = { ...data, id: `prod-${Date.now()}` };
        setDraftProducts((prev) => [newProduct, ...prev]);
      }
      setIsProductFormOpen(false);
      setEditingProduct(null);
    },
    [],
  );

  const handleDeleteProduct = useCallback((product: MenuProduct) => {
    if (!window.confirm(`Delete "${product.name}" from the menu?`)) {
      return;
    }
    setDraftProducts((prev) => prev.filter((p) => p.id !== product.id));
  }, []);

  // Totals for Payment Modal
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const rawDiscount =
    discountType === 'percent'
      ? (subtotal * Math.min(100, Math.max(0, discountValue))) / 100
      : Math.max(0, discountValue);
  const discountAmount = Math.min(subtotal, +rawDiscount.toFixed(2));
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const gstAmount = +(taxableAmount * 0.05).toFixed(2);
  const grandTotal = Math.round(taxableAmount + gstAmount);

  const handleCompletePayment = useCallback(
    (method: PaymentMethod, _received: number, changeDue: number) => {
      setIsPaymentOpen(false);
      setCartItems([]);
      setDiscountValue(0);
      setKotCount((n) => n + 1);
      showToast(
        `Bill paid via ${method} (₹${grandTotal.toFixed(2)})${
          changeDue > 0 ? ` • Change: ₹${changeDue.toFixed(2)}` : ''
        }`,
      );
    },
    [grandTotal, showToast],
  );

  const [isBillSettingsOpen, setIsBillSettingsOpen] = useState(false);
  const [billSettings, setBillSettings] = useState<BillCustomizationSettings>(
    () => loadBillSettings(),
  );

  const handleSaveBillSettings = useCallback(
    (next: BillCustomizationSettings) => {
      setBillSettings(next);
      saveBillSettings(next);
      showToast('Bill customization saved');
    },
    [showToast],
  );

  const activeCategories = isEditMode ? draftCategories : categories;
  const activeProducts = isEditMode ? draftProducts : products;

  return (
    <div className="pos-shell" data-scale="md">
      <LeftSidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenBillSettings={() => setIsBillSettingsOpen(true)}
      />

      <CentreFoodWorkspace
        categories={activeCategories}
        products={activeProducts}
        cartItems={cartItems}
        heldOrders={heldOrders}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        availableOnly={availableOnly}
        onToggleAvailableOnly={() => setAvailableOnly((v) => !v)}
        onClearFilters={handleClearFilters}
        onSelectProduct={handleSelectProduct}
        onResumeHeldOrder={handleResumeHeldOrder}
        onDiscardHeldOrder={handleDiscardHeldOrder}
        theme={theme}
        onToggleTheme={toggleTheme}
        isEditMode={isEditMode}
        onEnterEditMode={handleEnterEditMode}
        onSaveEditMode={handleSaveEditMode}
        onCancelEditMode={handleCancelEditMode}
        onOpenAddProduct={() => {
          setEditingProduct(null);
          setIsProductFormOpen(true);
        }}
        onEditProduct={(product) => {
          setEditingProduct(product);
          setIsProductFormOpen(true);
        }}
        onDeleteProduct={handleDeleteProduct}
        onAddCategory={handleAddCategory}
        onEditCategory={handleEditCategory}
        onDeleteCategory={handleDeleteCategory}
        onToggleCategoryEnabled={handleToggleCategoryEnabled}
        onReorderCategory={handleReorderCategory}
      />

      <CartBillingPanel
        items={cartItems}
        orderType={orderType}
        onChangeOrderType={setOrderType}
        tableNo={tableNo}
        onChangeTableNo={setTableNo}
        customerName={customerName}
        onChangeCustomerName={setCustomerName}
        discountType={discountType}
        onChangeDiscountType={setDiscountType}
        discountValue={discountValue}
        onChangeDiscountValue={setDiscountValue}
        onIncrementItem={handleIncrementItem}
        onDecrementItem={handleDecrementItem}
        onRemoveItem={handleRemoveItem}
        onHoldOrder={handleHoldOrder}
        onSaveOrder={handleSaveOrder}
        onClearCart={handleClearCart}
        onSendKot={handleSendKot}
        onProceedToPayment={() => {
          setIsMobileCartOpen(false);
          setIsPaymentOpen(true);
        }}
        kotCount={kotCount}
        isDrawerOpen={isMobileCartOpen}
        onCloseDrawer={() => setIsMobileCartOpen(false)}
      />

      {isMobileCartOpen && (
        <div
          className="cart-drawer-backdrop"
          onClick={() => setIsMobileCartOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sticky Bottom Cart Bar (Tablet & Mobile <= 1024px) */}
      <div className="mobile-cart-bar" aria-label="Mobile Cart Summary">
        <div className="mobile-cart-bar__info">
          <span className="mobile-cart-bar__count">
            {cartItems.reduce((s, i) => s + i.quantity, 0)} item(s)
          </span>
          <strong className="mobile-cart-bar__total">
            ₹{grandTotal.toFixed(2)}
          </strong>
        </div>
        <button
          type="button"
          className="mobile-cart-bar__btn"
          onClick={() => setIsMobileCartOpen(true)}
        >
          <ShoppingBag size={16} />
          <span>View Cart</span>
        </button>
      </div>

      <CustomizationModal
        product={customizingProduct}
        onClose={() => setCustomizingProduct(null)}
        onConfirmAdd={handleConfirmCustomization}
      />

      <ProductFormModal
        isOpen={isProductFormOpen}
        editingProduct={editingProduct}
        categories={draftCategories}
        products={draftProducts}
        onClose={() => {
          setIsProductFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProductForm}
        onAddCategory={handleAddCategory}
        onEditCategory={handleEditCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <PaymentModal
        isOpen={isPaymentOpen}
        items={cartItems}
        orderType={orderType}
        tableNo={tableNo}
        customerName={customerName}
        subtotal={subtotal}
        discountAmount={discountAmount}
        gstAmount={gstAmount}
        grandTotal={grandTotal}
        billSettings={billSettings}
        onClose={() => setIsPaymentOpen(false)}
        onCompletePayment={handleCompletePayment}
      />

      <BillCustomizationModal
        isOpen={isBillSettingsOpen}
        settings={billSettings}
        onSave={handleSaveBillSettings}
        onClose={() => setIsBillSettingsOpen(false)}
      />

      {toastMessage && (
        <div className="pos-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;

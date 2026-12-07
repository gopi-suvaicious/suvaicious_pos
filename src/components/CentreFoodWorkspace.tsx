import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  CategoryItem,
  HeldOrder,
  MenuProduct,
  ThemeMode,
} from '../types/pos';
import { ProductCard } from './ProductCard';
import { CategoryDropdown } from './CategoryDropdown';


interface CentreFoodWorkspaceProps {
  categories: CategoryItem[];
  products: MenuProduct[];
  cartItems: CartItem[];
  heldOrders: HeldOrder[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  availableOnly: boolean;
  onToggleAvailableOnly: () => void;
  onClearFilters: () => void;
  onSelectProduct: (product: MenuProduct) => void;
  onResumeHeldOrder: (orderId: string) => void;
  onDiscardHeldOrder: (orderId: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isEditMode: boolean;
  onEnterEditMode: () => void;
  onSaveEditMode: () => void;
  onCancelEditMode: () => void;
  onOpenAddProduct: () => void;
  onEditProduct: (product: MenuProduct) => void;
  onDeleteProduct: (product: MenuProduct) => void;
  onAddCategory: (name: string) => void;
  onEditCategory: (id: string, newName: string) => void;
  onDeleteCategory: (id: string) => void;
  onToggleCategoryEnabled: (id: string) => void;
  onReorderCategory: (id: string, direction: 'left' | 'right') => void;
}

export const CentreFoodWorkspace: React.FC<CentreFoodWorkspaceProps> = ({
  categories,
  products,
  cartItems,
  heldOrders,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  availableOnly,
  onToggleAvailableOnly: _onToggleAvailableOnly,
  onClearFilters,
  onSelectProduct,
  onResumeHeldOrder,
  onDiscardHeldOrder,
  theme,
  onToggleTheme,
  isEditMode,
  onEnterEditMode,
  onSaveEditMode,
  onCancelEditMode,
  onOpenAddProduct,
  onEditProduct,
  onDeleteProduct,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onToggleCategoryEnabled,
  onReorderCategory,
}) => {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [showHeldList, setShowHeldList] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories],
  );

  const visibleCategories = useMemo(
    () =>
      isEditMode
        ? sortedCategories
        : sortedCategories.filter((c) => c.enabled),
    [sortedCategories, isEditMode],
  );

  const availableCountByCategory = useMemo(() => {
    const counts: Record<string, number> = { 'All Items': 0 };
    visibleCategories.forEach((c) => {
      counts[c.name] = 0;
    });

    products.forEach((product) => {
      if (isEditMode || product.availability) {
        counts['All Items'] += 1;
        if (counts[product.category] !== undefined) {
          counts[product.category] += 1;
        }
      }
    });

    return counts;
  }, [products, visibleCategories, isEditMode]);

  const cartQtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    cartItems.forEach((item) => {
      map.set(
        item.product.id,
        (map.get(item.product.id) ?? 0) + item.quantity,
      );
    });
    return map;
  }, [cartItems]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const enabledNames = new Set(
      sortedCategories.filter((c) => c.enabled).map((c) => c.name),
    );

    return products.filter((product) => {
      if (!isEditMode && !enabledNames.has(product.category)) return false;
      if (
        selectedCategory !== 'All Items' &&
        product.category !== selectedCategory
      ) {
        return false;
      }
      if (!isEditMode && availableOnly && !product.availability) {
        return false;
      }
      if (normalizedQuery) {
        const matchesName = product.name
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesCode = product.code
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesCategory = product.category
          .toLowerCase()
          .includes(normalizedQuery);
        if (!matchesName && !matchesCode && !matchesCategory) {
          return false;
        }
      }
      return true;
    });
  }, [
    products,
    sortedCategories,
    selectedCategory,
    availableOnly,
    isEditMode,
    searchQuery,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All Items' ||
    !availableOnly;

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName.trim());
    setNewCatName('');
  };

  const handleSaveCategoryRename = (id: string) => {
    if (editingCatName.trim()) {
      onEditCategory(id, editingCatName.trim());
    }
    setEditingCatId(null);
  };

  return (
    <main className="centre-workspace" aria-label="Food Selection Workspace">
      <header className="workspace-top">
        <div className="workspace-top__controls-row">
          <div className="search-box">
            <Search size={16} className="search-box__icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search dishes by name or SKU..."
              aria-label="Search food items by name or SKU"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-box__clear"
                onClick={() => {
                  onSearchChange('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <CategoryDropdown
            categories={visibleCategories}
            selectedCategory={selectedCategory}
            availableCountByCategory={availableCountByCategory}
            isEditMode={isEditMode}
            onSelectCategory={onSelectCategory}
            onAddCategory={onAddCategory}
            onEditCategory={onEditCategory}
            onDeleteCategory={onDeleteCategory}
          />

          {!isEditMode && (
            <div className="held-wrap">
              <button
                type="button"
                className="held-pill-btn"
                onClick={() => setShowHeldList((v) => !v)}
              >
                <Clock size={14} />
                <span>Held ({heldOrders.length})</span>
              </button>

              {showHeldList && (
                <div className="held-popover">
                  <div className="held-popover__head">
                    <strong>Held Orders</strong>
                    <button
                      type="button"
                      onClick={() => setShowHeldList(false)}
                      aria-label="Close held orders"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {heldOrders.length === 0 ? (
                    <p className="held-popover__empty">No held orders.</p>
                  ) : (
                    <div className="held-popover__list">
                      {heldOrders.map((order) => (
                        <div key={order.id} className="held-order-row">
                          <div
                            className="held-order-row__info"
                            onClick={() => {
                              onResumeHeldOrder(order.id);
                              setShowHeldList(false);
                            }}
                          >
                            <strong>{order.label}</strong>
                            <span>
                              {order.items.length} items • {order.heldAt}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="held-order-row__del"
                            onClick={() => onDiscardHeldOrder(order.id)}
                            aria-label="Discard held order"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Edit Mode Toggle & Save/Cancel Controls */}
          {!isEditMode ? (
            <button
              type="button"
              className="edit-mode-btn"
              onClick={onEnterEditMode}
              title="Enable Admin Edit Mode"
            >
              <Pencil size={13} />
              <span>Edit Mode</span>
            </button>
          ) : (
            <div className="edit-mode-actions">
              <button
                type="button"
                className="edit-mode-btn edit-mode-btn--active"
                onClick={onSaveEditMode}
                title="Editing Mode Active"
              >
                <Check size={14} />
                <span>Editing Mode</span>
              </button>
              <button
                type="button"
                className="edit-add-prod-btn"
                onClick={onOpenAddProduct}
              >
                <Plus size={14} />
                <span>Add Product</span>
              </button>
              <button
                type="button"
                className="edit-save-btn"
                onClick={onSaveEditMode}
              >
                <Save size={13} />
                <span>Save Changes</span>
              </button>
              <button
                type="button"
                className="edit-cancel-btn"
                onClick={onCancelEditMode}
              >
                <X size={13} />
                <span>Cancel Changes</span>
              </button>
            </div>
          )}

          <div className="theme-switch" role="group" aria-label="Color Theme">
            <button
              type="button"
              className={`theme-switch__btn ${
                theme === 'light' ? 'theme-switch__btn--active' : ''
              }`}
              onClick={() => {
                if (theme !== 'light') onToggleTheme();
              }}
            >
              <Sun size={13} />
            </button>
            <button
              type="button"
              className={`theme-switch__btn ${
                theme === 'dark' ? 'theme-switch__btn--active' : ''
              }`}
              onClick={() => {
                if (theme !== 'dark') onToggleTheme();
              }}
            >
              <Moon size={13} />
            </button>
          </div>
        </div>

        {/* Category Management Bar (Edit Mode only) */}
        {isEditMode && (
          <div className="category-tabs-bar">
            <div
              className="category-tabs"
              role="tablist"
              aria-label="Manage Food Categories"
            >
              {visibleCategories.map((cat, index) => {
                const isActive = selectedCategory === cat.name;
                const isRenaming = editingCatId === cat.id;
                return (
                  <div
                    key={cat.id}
                    className={`cat-mgmt-chip ${
                      !cat.enabled ? 'cat-mgmt-chip--disabled' : ''
                    } ${isActive ? 'cat-mgmt-chip--active' : ''}`}
                  >
                    {isRenaming ? (
                      <input
                        type="text"
                        className="cat-rename-input"
                        value={editingCatName}
                        autoFocus
                        onChange={(e) => setEditingCatName(e.target.value)}
                        onBlur={() => handleSaveCategoryRename(cat.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveCategoryRename(cat.id);
                          if (e.key === 'Escape') setEditingCatId(null);
                        }}
                      />
                    ) : (
                      <button
                        type="button"
                        className="cat-mgmt-chip__name"
                        onClick={() => onSelectCategory(cat.name)}
                      >
                        {cat.name}
                      </button>
                    )}

                    <div className="cat-mgmt-chip__actions">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onReorderCategory(cat.id, 'left')}
                        title="Move left"
                      >
                        <ChevronLeft size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={index === visibleCategories.length - 1}
                        onClick={() => onReorderCategory(cat.id, 'right')}
                        title="Move right"
                      >
                        <ChevronRight size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditingCatName(cat.name);
                        }}
                        title="Rename category"
                      >
                        <Pencil size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCategoryEnabled(cat.id)}
                        title={
                          cat.enabled ? 'Disable category' : 'Enable category'
                        }
                      >
                        {cat.enabled ? <Eye size={11} /> : <EyeOff size={11} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCategory(cat.id)}
                        title="Delete category"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              className="add-cat-inline"
              onSubmit={handleCreateCategory}
            >
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category..."
                aria-label="New category name"
              />
              <button type="submit" title="Add category">
                <Plus size={14} />
              </button>
            </form>
          </div>
        )}
      </header>

      <section className="product-grid-scroll" aria-label="Menu Items Grid">
        {filteredProducts.length === 0 ? (
          <div className="menu-empty-state">
            <div className="menu-empty-state__icon">
              <Search size={26} />
            </div>
            <h3>No dishes match your current filters</h3>
            <p>
              Reset filters to view all available items across your menu.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="menu-empty-state__btn"
                onClick={onClearFilters}
              >
                <RotateCcw size={15} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantityInCart={cartQtyByProductId.get(product.id) ?? 0}
                onSelectProduct={onSelectProduct}
                isEditMode={isEditMode}
                onEditProduct={onEditProduct}
                onDeleteProduct={onDeleteProduct}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

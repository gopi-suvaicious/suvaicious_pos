import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CategoryItem,
  FoodType,
  MenuProduct,
  ProductAddOn,
  ProductVariant,
} from '../types/pos';
import { createDishImage } from '../utils/foodImages';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: MenuProduct | null;
  categories: CategoryItem[];
  products: MenuProduct[];
  onClose: () => void;
  onSave: (productData: Omit<MenuProduct, 'id'>, existingId?: string) => void;
  onAddCategory: (name: string) => void;
  onEditCategory: (id: string, newName: string) => void;
  onDeleteCategory: (id: string) => boolean;
}

const FOOD_TYPE_OPTIONS: { value: FoodType; label: string; dot: string }[] = [
  { value: 'veg', label: 'Veg', dot: '#008F5A' },
  { value: 'non-veg', label: 'Non-Veg', dot: '#E91E4D' },
  { value: 'egg', label: 'Egg', dot: '#F59E0B' },
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  editingProduct,
  categories,
  products,
  onClose,
  onSave,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('150');
  const [foodType, setFoodType] = useState<FoodType>('veg');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [isCustomizable, setIsCustomizable] = useState(false);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [addOns, setAddOns] = useState<ProductAddOn[]>([]);
  const [imageError, setImageError] = useState('');

  // Dropdown states
  const [isFoodTypeOpen, setIsFoodTypeOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [renamingCatId, setRenamingCatId] = useState<string | null>(null);
  const [renamingCatText, setRenamingCatText] = useState('');

  const foodDropdownRef = useRef<HTMLDivElement | null>(null);
  const catDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsFoodTypeOpen(false);
    setIsCategoryOpen(false);
    setIsAddingCategory(false);
    setNewCategoryInput('');
    setRenamingCatId(null);

    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setPrice(String(editingProduct.price));
      setFoodType(editingProduct.foodType);
      setDescription(editingProduct.description);
      setImage(editingProduct.image);
      const hasCustom =
        (editingProduct.variants && editingProduct.variants.length > 0) ||
        editingProduct.addOns.length > 0;
      setIsCustomizable(Boolean(hasCustom));
      setVariants(editingProduct.variants ?? []);
      setAddOns(editingProduct.addOns ?? []);
      setImageError('');
    } else {
      const defaultCat = categories[0]?.name ?? 'Main Course';
      setName('');
      setCategory(defaultCat);
      setPrice('150');
      setImageError('');
      setFoodType('veg');
      setDescription('');
      setImage(createDishImage('paneer_curry', 'New Dish'));
      setIsCustomizable(false);
      setVariants([]);
      setAddOns([]);
    }
  }, [isOpen, editingProduct, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        foodDropdownRef.current &&
        !foodDropdownRef.current.contains(e.target as Node)
      ) {
        setIsFoodTypeOpen(false);
      }
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(e.target as Node)
      ) {
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setImageError('Please select a JPG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError('Image size must be 2 MB or less.');
      e.target.value = '';
      return;
    }
    setImageError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      { id: `var-${Date.now()}`, label: 'Regular', priceDelta: 0 },
    ]);
  };

  const handleAddAddOn = () => {
    setAddOns((prev) => [
      ...prev,
      { id: `ao-${Date.now()}`, name: 'Extra Cheese', price: 30, foodType: 'veg' },
    ]);
  };

  const handleSaveNewCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setCategory(trimmed);
    setNewCategoryInput('');
    setIsAddingCategory(false);
  };

  const handleSaveRenameCategory = (cat: CategoryItem) => {
    const trimmed = renamingCatText.trim();
    if (trimmed && trimmed !== cat.name) {
      onEditCategory(cat.id, trimmed);
      if (category === cat.name) {
        setCategory(trimmed);
      }
    }
    setRenamingCatId(null);
  };

  const handleDeleteCat = (cat: CategoryItem) => {
    const assignedCount = products.filter(
      (p) => p.category === cat.name,
    ).length;
    if (assignedCount > 0) {
      window.alert(
        `Cannot delete "${cat.name}" because ${assignedCount} product(s) are assigned to it. Please reassign those products first.`,
      );
      return;
    }
    const deleted = onDeleteCategory(cat.id);
    if (deleted && category === cat.name) {
      const next = categories.find((c) => c.id !== cat.id);
      setCategory(next?.name ?? '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave(
      {
        code:
          editingProduct?.code ??
          `ITM${Math.floor(10 + Math.random() * 89)}`,
        name: name.trim(),
        category: category || categories[0]?.name || 'Main Course',
        price: Math.max(1, Number(price) || 0),
        image: image.trim() || createDishImage('paneer_curry', name.trim()),
        foodType,
        availability: editingProduct?.availability ?? true,
        bestseller: editingProduct?.bestseller ?? false,
        description:
          description.trim() || 'Freshly prepared Indian kitchen specialty.',
        variants: isCustomizable
          ? variants.filter((v) => v.label.trim())
          : [],
        addOns: isCustomizable ? addOns.filter((a) => a.name.trim()) : [],
        preparationTime: editingProduct?.preparationTime ?? 12,
      },
      editingProduct?.id,
    );
  };

  const selectedFoodOption =
    FOOD_TYPE_OPTIONS.find((opt) => opt.value === foodType) ??
    FOOD_TYPE_OPTIONS[0];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={onClose}
    >
      <div
        className="custom-modal product-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="custom-modal__header">
          <h2 id="product-form-title" className="custom-modal__title">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            className="custom-modal__close"
            onClick={onClose}
            aria-label="Close product form"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="custom-modal__form">
          <div className="custom-modal__scroll">
            <label className="form-field">
              <span>Product Name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paneer Butter Masala"
              />
            </label>

            <div className="form-field">
              <span>Product Image</span>
              <div className="product-image-editor">
                <div className="product-image-editor__preview">
                  {image ? (
                    <img src={image} alt={name || 'Product preview'} />
                  ) : (
                    <span>No Image</span>
                  )}
                </div>
                <div className="product-image-editor__controls">
                  <div className="image-upload-row">
                    <label className="upload-btn">
                      <Upload size={14} />
                      <span>{image ? 'Change Image' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleImageUpload}
                        hidden
                      />
                    </label>
                    {image && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setImage('');
                          setImageError('');
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => {
                      setImage(e.target.value);
                      setImageError('');
                    }}
                    placeholder="Or paste image URL..."
                  />
                  {imageError && (
                    <span className="form-error-text">{imageError}</span>
                  )}
                </div>
              </div>
            </div>

            <label className="form-field">
              <span>Description</span>
              <textarea
                rows={2}
                className="form-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short dish description..."
              />
            </label>

            <div className="form-grid-2">
              <label className="form-field">
                <span>Price (₹) *</span>
                <input
                  type="number"
                  min={1}
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </label>

              {/* Food Type Dropdown */}
              <div className="form-field" ref={foodDropdownRef}>
                <span>Food Type</span>
                <div className="custom-select-wrap">
                  <button
                    type="button"
                    className="custom-select-trigger"
                    aria-haspopup="listbox"
                    aria-expanded={isFoodTypeOpen}
                    onClick={() => {
                      setIsFoodTypeOpen((v) => !v);
                      setIsCategoryOpen(false);
                    }}
                  >
                    <span className="custom-select-value">
                      <span
                        className="food-dot"
                        style={{ background: selectedFoodOption.dot }}
                      />
                      <span>{selectedFoodOption.label}</span>
                    </span>
                    <ChevronDown size={15} />
                  </button>

                  {isFoodTypeOpen && (
                    <div className="custom-select-menu" role="listbox">
                      {FOOD_TYPE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={foodType === opt.value}
                          className={`custom-select-option ${
                            foodType === opt.value
                              ? 'custom-select-option--active'
                              : ''
                          }`}
                          onClick={() => {
                            setFoodType(opt.value);
                            setIsFoodTypeOpen(false);
                          }}
                        >
                          <span className="custom-select-value">
                            <span
                              className="food-dot"
                              style={{ background: opt.dot }}
                            />
                            <span>{opt.label}</span>
                          </span>
                          {foodType === opt.value && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Category Dropdown with Integrated Category Management */}
            <div className="form-field" ref={catDropdownRef}>
              <span>Category</span>
              <div className="custom-select-wrap">
                <button
                  type="button"
                  className="custom-select-trigger"
                  aria-haspopup="listbox"
                  aria-expanded={isCategoryOpen}
                  onClick={() => {
                    setIsCategoryOpen((v) => !v);
                    setIsFoodTypeOpen(false);
                  }}
                >
                  <span>{category || 'Select Category'}</span>
                  <ChevronDown size={15} />
                </button>

                {isCategoryOpen && (
                  <div
                    className="custom-select-menu custom-select-menu--cat"
                    role="listbox"
                  >
                    <div className="cat-dropdown-list">
                      {categories.map((cat) => {
                        const isSelected = category === cat.name;
                        const isRenaming = renamingCatId === cat.id;

                        return (
                          <div
                            key={cat.id}
                            className={`cat-dropdown-row ${
                              isSelected ? 'cat-dropdown-row--active' : ''
                            }`}
                          >
                            {isRenaming ? (
                              <div className="cat-inline-edit">
                                <input
                                  type="text"
                                  value={renamingCatText}
                                  autoFocus
                                  onChange={(e) =>
                                    setRenamingCatText(e.target.value)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleSaveRenameCategory(cat);
                                    }
                                    if (e.key === 'Escape') {
                                      setRenamingCatId(null);
                                    }
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveRenameCategory(cat)}
                                  title="Save"
                                >
                                  <Check size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRenamingCatId(null)}
                                  title="Cancel"
                                >
                                  <X size={13} />
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="cat-dropdown-row__name"
                                  onClick={() => {
                                    setCategory(cat.name);
                                    setIsCategoryOpen(false);
                                  }}
                                >
                                  <span>{cat.name}</span>
                                  {isSelected && <Check size={13} />}
                                </button>
                                <div className="cat-dropdown-row__actions">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingCatId(cat.id);
                                      setRenamingCatText(cat.name);
                                    }}
                                    title="Edit category"
                                    aria-label={`Edit ${cat.name}`}
                                  >
                                    <Pencil size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCat(cat)}
                                    title="Delete category"
                                    aria-label={`Delete ${cat.name}`}
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="cat-dropdown-footer">
                      {!isAddingCategory ? (
                        <button
                          type="button"
                          className="cat-add-trigger"
                          onClick={() => setIsAddingCategory(true)}
                        >
                          <Plus size={14} />
                          <span>Add New Category</span>
                        </button>
                      ) : (
                        <div className="cat-inline-add">
                          <input
                            type="text"
                            value={newCategoryInput}
                            autoFocus
                            onChange={(e) => setNewCategoryInput(e.target.value)}
                            placeholder="Category name..."
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSaveNewCategory();
                              }
                              if (e.key === 'Escape') {
                                setIsAddingCategory(false);
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="cat-inline-save"
                            onClick={handleSaveNewCategory}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="cat-inline-cancel"
                            onClick={() => {
                              setIsAddingCategory(false);
                              setNewCategoryInput('');
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Customizable Toggle */}
            <label className="customizable-toggle-row">
              <div>
                <strong>Customizable</strong>
                <span>Allow variants or optional add-ons</span>
              </div>
              <input
                type="checkbox"
                checked={isCustomizable}
                onChange={(e) => setIsCustomizable(e.target.checked)}
              />
            </label>

            {isCustomizable && (
              <>
                <section className="custom-section">
                  <div className="custom-section__head">
                    <h3>Variants / Portions</h3>
                    <button
                      type="button"
                      className="mini-add-btn"
                      onClick={handleAddVariant}
                    >
                      <Plus size={12} /> Add Variant
                    </button>
                  </div>
                  {variants.map((v, idx) => (
                    <div key={v.id} className="inline-kv-row">
                      <input
                        type="text"
                        value={v.label}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, label: e.target.value }
                                : item,
                            ),
                          )
                        }
                        placeholder="Variant name"
                      />
                      <input
                        type="number"
                        value={v.priceDelta}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    priceDelta: Number(e.target.value) || 0,
                                  }
                                : item,
                            ),
                          )
                        }
                        placeholder="+₹"
                      />
                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() =>
                          setVariants((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </section>

                <section className="custom-section">
                  <div className="custom-section__head">
                    <h3>Optional Add-ons</h3>
                    <button
                      type="button"
                      className="mini-add-btn"
                      onClick={handleAddAddOn}
                    >
                      <Plus size={12} /> Add Add-on
                    </button>
                  </div>
                  {addOns.map((ao, idx) => (
                    <div key={ao.id} className="inline-kv-row">
                      <input
                        type="text"
                        value={ao.name}
                        onChange={(e) =>
                          setAddOns((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, name: e.target.value }
                                : item,
                            ),
                          )
                        }
                        placeholder="Add-on name"
                      />
                      <input
                        type="number"
                        value={ao.price}
                        onChange={(e) =>
                          setAddOns((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    price: Number(e.target.value) || 0,
                                  }
                                : item,
                            ),
                          )
                        }
                        placeholder="₹"
                      />
                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() =>
                          setAddOns((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </section>
              </>
            )}
          </div>

          <div className="custom-modal__footer">
            <button
              type="button"
              className="cart-actions__kot"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="custom-modal__submit">
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

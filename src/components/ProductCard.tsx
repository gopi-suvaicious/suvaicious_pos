import React from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { MenuProduct } from '../types/pos';
import { FALLBACK_PRODUCT_IMAGE } from '../config/imageConfig';

interface ProductCardProps {
  product: MenuProduct;
  quantityInCart: number;
  onSelectProduct: (product: MenuProduct) => void;
  isEditMode?: boolean;
  onEditProduct?: (product: MenuProduct) => void;
  onDeleteProduct?: (product: MenuProduct) => void;
}

function getHeaderGradient(product: MenuProduct): string {
  const n = product.name.toLowerCase();
  const c = product.category.toLowerCase();

  if (n.includes('biryani') || c.includes('biryani')) {
    return 'linear-gradient(135deg, #F2E29B, #D9AD35)';
  }
  if (n.includes('pizza')) {
    return 'linear-gradient(135deg, #FFB9B9, #F65B68)';
  }
  if (n.includes('burger')) {
    return 'linear-gradient(135deg, #F6C19D, #D85E32)';
  }
  if (n.includes('naan') || n.includes('roti') || c.includes('bread')) {
    return 'linear-gradient(135deg, #F9D77D, #E99A28)';
  }
  if (n.includes('coffee') || n.includes('espresso') || n.includes('tea')) {
    return 'linear-gradient(135deg, #E8CBAE, #B77943)';
  }
  if (n.includes('mojito') || n.includes('juice') || c.includes('beverage')) {
    return 'linear-gradient(135deg, #A9EAC2, #35B56D)';
  }
  if (n.includes('fries')) {
    return 'linear-gradient(135deg, #FBEA76, #EBC32B)';
  }
  if (c.includes('dessert') || n.includes('fondant') || n.includes('jamun')) {
    return 'linear-gradient(135deg, #D9BDFF, #9860F0)';
  }
  if (n.includes('chicken') || product.foodType === 'non-veg') {
    return 'linear-gradient(135deg, #FFC9A5, #F27B42)';
  }
  if (c.includes('starter')) {
    return 'linear-gradient(135deg, #FFE09C, #E99A2C)';
  }
  return 'linear-gradient(135deg, #FFE1A0, #F9B83F)';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantityInCart,
  onSelectProduct,
  isEditMode = false,
  onEditProduct,
  onDeleteProduct,
}) => {
  const isCustomizable =
    (product.variants && product.variants.length > 0) ||
    product.addOns.length > 0;

  const handleTrigger = () => {
    if (isEditMode) return;
    if (!product.availability) return;
    onSelectProduct(product);
  };

  const isVeg = product.foodType === 'veg';
  const isEgg = product.foodType === 'egg';

  return (
    <article
      className={`product-card ${
        !product.availability ? 'product-card--unavailable' : ''
      } ${quantityInCart > 0 && !isEditMode ? 'product-card--in-cart' : ''} ${
        isEditMode ? 'product-card--editing' : ''
      }`}
      onClick={handleTrigger}
      role="button"
      tabIndex={product.availability || isEditMode ? 0 : -1}
      aria-disabled={!product.availability && !isEditMode}
      aria-label={`${product.name}, ₹${product.price.toFixed(2)}, ${
        product.availability ? 'Available' : 'Out of Stock'
      }`}
      onKeyDown={(e) => {
        if (
          (e.key === 'Enter' || e.key === ' ') &&
          product.availability &&
          !isEditMode
        ) {
          e.preventDefault();
          handleTrigger();
        }
      }}
    >
      <div
        className="product-card__media"
        style={{ background: getHeaderGradient(product) }}
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="product-card__img"
            style={{ objectPosition: product.imagePosition || 'center' }}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }
            }}
          />
        ) : (
          <div className="product-card__img-placeholder" aria-hidden="true">
            <span>No Image</span>
          </div>
        )}

        <span
          className={`product-card__veg-box ${
            isVeg
              ? 'product-card__veg-box--veg'
              : isEgg
                ? 'product-card__veg-box--egg'
                : 'product-card__veg-box--nonveg'
          }`}
          title={isVeg ? 'Vegetarian' : isEgg ? 'Egg' : 'Non-Vegetarian'}
          aria-label={isVeg ? 'Vegetarian' : isEgg ? 'Egg' : 'Non-Vegetarian'}
        >
          <span className="product-card__veg-dot" />
        </span>

        {!product.availability ? (
          <span className="product-card__status-pill product-card__status-pill--out">
            Out of Stock
          </span>
        ) : isCustomizable ? (
          <span
            className="product-card__custom-badge"
            title="Customizable"
            aria-label="Customizable"
          >
            <Pencil size={12} />
          </span>
        ) : null}
      </div>

      <div className="product-card__body">
        <div className="product-card__info">
          <h3 className="product-card__name" title={product.name}>
            {product.name}
          </h3>
          <span className="product-card__category">{product.category}</span>
        </div>

        <div className="product-card__divider" />

        <div className="product-card__footer">
          <span className="product-card__price">
            ₹{product.price.toFixed(2)}
          </span>

          {isEditMode ? (
            <div
              className="mgmt-card-actions"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="mgmt-icon-btn"
                onClick={() => onEditProduct?.(product)}
                title="Edit product"
                aria-label={`Edit ${product.name}`}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="mgmt-icon-btn mgmt-icon-btn--danger"
                onClick={() => onDeleteProduct?.(product)}
                title="Delete product"
                aria-label={`Delete ${product.name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={`product-card__add-btn ${
                !product.availability ? 'product-card__add-btn--disabled' : ''
              }`}
              disabled={!product.availability}
              onClick={(e) => {
                e.stopPropagation();
                handleTrigger();
              }}
              aria-label={
                product.availability
                  ? `Add ${product.name} to cart`
                  : `${product.name} is out of stock`
              }
              title={
                product.availability
                  ? isCustomizable
                    ? 'Customize & Add'
                    : 'Add to Cart'
                  : 'Out of Stock'
              }
            >
              <Plus size={20} strokeWidth={2.2} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

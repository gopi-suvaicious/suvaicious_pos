import React from 'react';
import {
  BillCustomizationSettings,
  CartItem,
  OrderType,
  PaymentMethod,
} from '../types/pos';

export interface ReceiptOrderData {
  items: CartItem[];
  orderType: OrderType;
  tableNo?: string;
  customerName?: string;
  customerPhone?: string;
  billNumber: string;
  orderNumber: string;
  dateTime: string;
  subtotal: number;
  discountAmount: number;
  serviceChargeAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  grandTotal: number;
  paymentMethod?: PaymentMethod;
  amountReceived?: number;
  balanceOrChange?: number;
}

interface ReceiptPreviewProps {
  settings: BillCustomizationSettings;
  order: ReceiptOrderData;
  id?: string;
}

const formatMoney = (value: number) => `₹${value.toFixed(2)}`;

export const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({
  settings,
  order,
  id,
}) => {
  const paperClass =
    settings.paperSize === '58mm'
      ? 'receipt-sheet--58mm'
      : settings.paperSize === 'A4'
        ? 'receipt-sheet--a4'
        : 'receipt-sheet--80mm';

  return (
    <div id={id} className={`receipt-sheet ${paperClass}`}>
      {/* Header: Logo & Restaurant Branding */}
      <div className="receipt-header">
        {settings.showLogo && settings.logoDataUrl && (
          <div
            className="receipt-header__logo-wrap"
            style={{ textAlign: settings.logoAlign }}
          >
            <img
              src={settings.logoDataUrl}
              alt={settings.restaurantName || 'Restaurant Logo'}
              className="receipt-header__logo"
              style={{
                width: `${settings.logoSize}px`,
                height: 'auto',
                maxWidth: '100%',
                objectFit: 'contain',
              }}
            />
          </div>
        )}

        {settings.showName && settings.restaurantName && (
          <div
            className="receipt-header__name"
            style={{
              textAlign: settings.nameAlign,
              fontSize: `${settings.nameFontSize}px`,
              fontWeight: settings.nameBold ? 800 : 500,
            }}
          >
            {settings.restaurantName}
          </div>
        )}

        {settings.showTagline && settings.tagline && (
          <div className="receipt-header__tagline">{settings.tagline}</div>
        )}

        {settings.showAddress && settings.address && (
          <div className="receipt-header__meta">{settings.address}</div>
        )}

        {settings.showPhone && settings.phone && (
          <div className="receipt-header__meta">Ph: {settings.phone}</div>
        )}

        {settings.showEmail && settings.email && (
          <div className="receipt-header__meta">{settings.email}</div>
        )}

        {settings.showWebsite && settings.websiteOrSocial && (
          <div className="receipt-header__meta">{settings.websiteOrSocial}</div>
        )}

        {(settings.showGstin || settings.showFssai) && (
          <div className="receipt-header__tax-ids">
            {settings.showGstin && settings.gstin && (
              <span>GSTIN: {settings.gstin}</span>
            )}
            {settings.showFssai && settings.fssai && (
              <span>FSSAI: {settings.fssai}</span>
            )}
          </div>
        )}
      </div>

      <div className="receipt-divider" />

      {/* Bill Title */}
      {settings.billTitle && (
        <div className="receipt-title">{settings.billTitle}</div>
      )}

      {/* Order Metadata */}
      <div className="receipt-meta-grid">
        {settings.showBillNumber && (
          <div>
            <span>Bill No:</span> <strong>{order.billNumber}</strong>
          </div>
        )}
        {settings.showOrderNumber && (
          <div>
            <span>Order:</span> <strong>{order.orderNumber}</strong>
          </div>
        )}
        {settings.showDateTime && (
          <div>
            <span>Date:</span> <span>{order.dateTime}</span>
          </div>
        )}
        {settings.showTableNumber && (
          <div>
            <span>{order.orderType === 'Dine-In' ? 'Table:' : 'Type:'}</span>{' '}
            <span>
              {order.orderType === 'Dine-In'
                ? order.tableNo || 'T-01'
                : order.orderType}
            </span>
          </div>
        )}
        {settings.showCustomerName && order.customerName && (
          <div>
            <span>Customer:</span> <span>{order.customerName}</span>
          </div>
        )}
        {settings.showCustomerPhone && order.customerPhone && (
          <div>
            <span>Phone:</span> <span>{order.customerPhone}</span>
          </div>
        )}
        {settings.showCashierName && settings.cashierName && (
          <div>
            <span>Cashier:</span> <span>{settings.cashierName}</span>
          </div>
        )}
      </div>

      <div className="receipt-divider" />

      {/* Items Table */}
      <table className="receipt-table">
        <thead>
          <tr>
            <th className="receipt-table__item">Item</th>
            <th className="receipt-table__num">Qty</th>
            <th className="receipt-table__num">Price</th>
            <th className="receipt-table__num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.cartItemKey}>
              <td className="receipt-table__item">
                <div>{item.product.name}</div>
                {(item.customization.variant ||
                  item.customization.addOns.length > 0) && (
                  <div className="receipt-table__mods">
                    {[
                      item.customization.variant?.label,
                      ...item.customization.addOns.map((a) => a.name),
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                )}
              </td>
              <td className="receipt-table__num">{item.quantity}</td>
              <td className="receipt-table__num">
                {formatMoney(item.unitPrice)}
              </td>
              <td className="receipt-table__num">
                {formatMoney(item.unitPrice * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-divider" />

      {/* Totals */}
      <div className="receipt-totals">
        <div className="receipt-totals__row">
          <span>Subtotal</span>
          <span>{formatMoney(order.subtotal)}</span>
        </div>
        {order.discountAmount > 0 && (
          <div className="receipt-totals__row">
            <span>Discount</span>
            <span>-{formatMoney(order.discountAmount)}</span>
          </div>
        )}
        {order.serviceChargeAmount > 0 && (
          <div className="receipt-totals__row">
            <span>Service Charge ({settings.serviceChargePercent}%)</span>
            <span>{formatMoney(order.serviceChargeAmount)}</span>
          </div>
        )}
        {settings.useIgst ? (
          <div className="receipt-totals__row">
            <span>IGST (5%)</span>
            <span>{formatMoney(order.igstAmount)}</span>
          </div>
        ) : (
          <>
            <div className="receipt-totals__row">
              <span>CGST (2.5%)</span>
              <span>{formatMoney(order.cgstAmount)}</span>
            </div>
            <div className="receipt-totals__row">
              <span>SGST (2.5%)</span>
              <span>{formatMoney(order.sgstAmount)}</span>
            </div>
          </>
        )}
        <div className="receipt-totals__row receipt-totals__grand">
          <span>Grand Total</span>
          <span>{formatMoney(order.grandTotal)}</span>
        </div>
      </div>

      {/* Payment Info */}
      {order.paymentMethod && (
        <>
          <div className="receipt-divider" />
          <div className="receipt-totals">
            <div className="receipt-totals__row">
              <span>Payment Method</span>
              <span>{order.paymentMethod}</span>
            </div>
            {typeof order.amountReceived === 'number' && (
              <div className="receipt-totals__row">
                <span>Amount Received</span>
                <span>{formatMoney(order.amountReceived)}</span>
              </div>
            )}
            {typeof order.balanceOrChange === 'number' &&
              order.balanceOrChange > 0 && (
                <div className="receipt-totals__row">
                  <span>Balance / Change</span>
                  <span>{formatMoney(order.balanceOrChange)}</span>
                </div>
              )}
          </div>
        </>
      )}

      {/* Footer */}
      {(settings.showThankYou ||
        settings.showRefundPolicy ||
        settings.showPromoMessage ||
        settings.showTerms) && (
        <>
          <div className="receipt-divider" />
          <div className="receipt-footer">
            {settings.showThankYou && settings.thankYouMessage && (
              <div className="receipt-footer__thanks">
                {settings.thankYouMessage}
              </div>
            )}
            {settings.showPromoMessage && settings.promoMessage && (
              <div className="receipt-footer__promo">
                {settings.promoMessage}
              </div>
            )}
            {settings.showRefundPolicy && settings.refundPolicy && (
              <div className="receipt-footer__small">
                {settings.refundPolicy}
              </div>
            )}
            {settings.showTerms && settings.termsAndConditions && (
              <div className="receipt-footer__small">
                {settings.termsAndConditions}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

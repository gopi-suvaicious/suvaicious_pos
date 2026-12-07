import React, { useEffect, useState } from 'react';
import { Printer, RotateCcw, Upload, X } from 'lucide-react';
import {
  BillAlign,
  BillCustomizationSettings,
  PaperSize,
} from '../types/pos';
import {
  applyPrintPageSize,
  DEFAULT_BILL_SETTINGS,
} from '../utils/billSettings';
import { ReceiptOrderData, ReceiptPreview } from './ReceiptPreview';

interface BillCustomizationModalProps {
  isOpen: boolean;
  settings: BillCustomizationSettings;
  onSave: (next: BillCustomizationSettings) => void;
  onClose: () => void;
}

const SAMPLE_ORDER: ReceiptOrderData = {
  items: [
    {
      cartItemKey: 'sample-1',
      product: {
        id: 'p1',
        code: 'MP-01',
        name: 'Smoked Paneer Tikka Masala',
        category: 'Main Course',
        foodType: 'veg',
        price: 365,
        availability: true,
        image: '',
        bestseller: false,
        description: '',
        addOns: [],
        preparationTime: 15,
      },
      unitPrice: 365,
      quantity: 1,
      customization: {
        addOns: [],
      },
    },
    {
      cartItemKey: 'sample-2',
      product: {
        id: 'p2',
        code: 'BR-01',
        name: 'Garlic Butter Naan',
        category: 'Breads',
        foodType: 'veg',
        price: 95,
        availability: true,
        image: '',
        bestseller: false,
        description: '',
        addOns: [],
        preparationTime: 8,
      },
      unitPrice: 95,
      quantity: 2,
      customization: {
        addOns: [],
      },
    },
  ],
  orderType: 'Dine-In',
  tableNo: 'T-04',
  customerName: 'Aarav Sharma',
  customerPhone: '+91 98765 43210',
  billNumber: 'INV-1042',
  orderNumber: 'ORD-208',
  dateTime: '07 Dec 2026, 08:30 PM',
  subtotal: 555,
  discountAmount: 0,
  serviceChargeAmount: 0,
  cgstAmount: 13.88,
  sgstAmount: 13.88,
  igstAmount: 27.75,
  grandTotal: 583,
  paymentMethod: 'UPI',
  amountReceived: 583,
  balanceOrChange: 0,
};

type TabKey = 'branding' | 'header' | 'content' | 'footer' | 'paper';

export const BillCustomizationModal: React.FC<BillCustomizationModalProps> = ({
  isOpen,
  settings,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<BillCustomizationSettings>(settings);
  const [activeTab, setActiveTab] = useState<TabKey>('branding');

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const update = <K extends keyof BillCustomizationSettings>(
    key: K,
    value: BillCustomizationSettings[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update('logoDataUrl', reader.result);
        update('showLogo', true);
      }
    };
    reader.readAsDataURL(file);
  };

  const serviceCharge =
    Math.round(SAMPLE_ORDER.subtotal * (draft.serviceChargePercent / 100) * 100) /
    100;
  const taxable = SAMPLE_ORDER.subtotal + serviceCharge;
  const cgst = Math.round(taxable * 0.025 * 100) / 100;
  const sgst = Math.round(taxable * 0.025 * 100) / 100;
  const igst = Math.round(taxable * 0.05 * 100) / 100;
  const grandTotal = Math.round(taxable + (draft.useIgst ? igst : cgst + sgst));

  const previewOrder: ReceiptOrderData = {
    ...SAMPLE_ORDER,
    serviceChargeAmount: serviceCharge,
    cgstAmount: cgst,
    sgstAmount: sgst,
    igstAmount: igst,
    grandTotal,
    amountReceived: grandTotal,
  };

  const renderAlignButtons = (
    value: BillAlign,
    onChange: (val: BillAlign) => void,
  ) => (
    <div className="bill-align-group">
      {(['left', 'center', 'right'] as BillAlign[]).map((align) => (
        <button
          key={align}
          type="button"
          className={`bill-align-btn ${
            value === align ? 'bill-align-btn--active' : ''
          }`}
          onClick={() => onChange(align)}
        >
          {align.charAt(0).toUpperCase() + align.slice(1)}
        </button>
      ))}
    </div>
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bill-custom-title"
      onClick={onClose}
    >
      <div
        className="custom-modal bill-custom-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="custom-modal__header">
          <div>
            <h2 id="bill-custom-title" className="custom-modal__title">
              Customize Bill &amp; Receipt
            </h2>
            <p className="custom-modal__desc">
              Configure branding, header, content, footer, and paper format.
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close bill customization"
          >
            <X size={18} />
          </button>
        </div>

        <div className="bill-custom-body">
          {/* Left: Settings Form */}
          <div className="bill-custom-controls">
            <div className="bill-custom-tabs" role="tablist">
              {(
                [
                  ['branding', 'Branding'],
                  ['header', 'Header'],
                  ['content', 'Content & Tax'],
                  ['footer', 'Footer'],
                  ['paper', 'Paper'],
                ] as [TabKey, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === key}
                  className={`bill-custom-tab ${
                    activeTab === key ? 'bill-custom-tab--active' : ''
                  }`}
                  onClick={() => setActiveTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="bill-custom-panel">
              {activeTab === 'branding' && (
                <div className="bill-form-stack">
                  <div className="bill-logo-upload">
                    <label className="bill-upload-btn">
                      <Upload size={14} />
                      <span>
                        {draft.logoDataUrl ? 'Replace Logo' : 'Upload Logo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        hidden
                      />
                    </label>
                    {draft.logoDataUrl && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => update('logoDataUrl', '')}
                      >
                        Remove Logo
                      </button>
                    )}
                  </div>

                  <label className="form-field">
                    <span>Restaurant Name</span>
                    <input
                      type="text"
                      value={draft.restaurantName}
                      onChange={(e) => update('restaurantName', e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Tagline</span>
                    <input
                      type="text"
                      value={draft.tagline}
                      onChange={(e) => update('tagline', e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Address</span>
                    <textarea
                      rows={2}
                      value={draft.address}
                      onChange={(e) => update('address', e.target.value)}
                    />
                  </label>
                  <div className="form-grid-2">
                    <label className="form-field">
                      <span>Phone Number</span>
                      <input
                        type="text"
                        value={draft.phone}
                        onChange={(e) => update('phone', e.target.value)}
                      />
                    </label>
                    <label className="form-field">
                      <span>Email Address</span>
                      <input
                        type="email"
                        value={draft.email}
                        onChange={(e) => update('email', e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="form-grid-2">
                    <label className="form-field">
                      <span>GSTIN Number</span>
                      <input
                        type="text"
                        value={draft.gstin}
                        onChange={(e) => update('gstin', e.target.value)}
                      />
                    </label>
                    <label className="form-field">
                      <span>FSSAI Licence</span>
                      <input
                        type="text"
                        value={draft.fssai}
                        onChange={(e) => update('fssai', e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="form-field">
                    <span>Website / Social Media</span>
                    <input
                      type="text"
                      value={draft.websiteOrSocial}
                      onChange={(e) =>
                        update('websiteOrSocial', e.target.value)
                      }
                    />
                  </label>
                </div>
              )}

              {activeTab === 'header' && (
                <div className="bill-form-stack">
                  <div className="form-field">
                    <span>Logo Size ({draft.logoSize}px)</span>
                    <input
                      type="range"
                      min={36}
                      max={140}
                      value={draft.logoSize}
                      onChange={(e) =>
                        update('logoSize', Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="form-field">
                    <span>Logo Alignment</span>
                    {renderAlignButtons(draft.logoAlign, (v) =>
                      update('logoAlign', v),
                    )}
                  </div>
                  <div className="form-field">
                    <span>Restaurant Name Alignment</span>
                    {renderAlignButtons(draft.nameAlign, (v) =>
                      update('nameAlign', v),
                    )}
                  </div>
                  <div className="form-field">
                    <span>Name Font Size ({draft.nameFontSize}px)</span>
                    <input
                      type="range"
                      min={14}
                      max={28}
                      value={draft.nameFontSize}
                      onChange={(e) =>
                        update('nameFontSize', Number(e.target.value))
                      }
                    />
                  </div>
                  <label className="bill-check">
                    <input
                      type="checkbox"
                      checked={draft.nameBold}
                      onChange={(e) => update('nameBold', e.target.checked)}
                    />
                    <span>Bold Restaurant Name</span>
                  </label>

                  <div className="bill-toggles-grid">
                    {(
                      [
                        ['showLogo', 'Show Logo'],
                        ['showName', 'Show Name'],
                        ['showTagline', 'Show Tagline'],
                        ['showAddress', 'Show Address'],
                        ['showPhone', 'Show Phone'],
                        ['showEmail', 'Show Email'],
                        ['showGstin', 'Show GSTIN'],
                        ['showFssai', 'Show FSSAI'],
                        ['showWebsite', 'Show Website/Social'],
                      ] as [keyof BillCustomizationSettings, string][]
                    ).map(([key, label]) => (
                      <label key={key} className="bill-check">
                        <input
                          type="checkbox"
                          checked={Boolean(draft[key])}
                          onChange={(e) =>
                            update(key, e.target.checked as never)
                          }
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'content' && (
                <div className="bill-form-stack">
                  <div className="form-grid-2">
                    <label className="form-field">
                      <span>Bill Title</span>
                      <input
                        type="text"
                        value={draft.billTitle}
                        onChange={(e) => update('billTitle', e.target.value)}
                        placeholder="TAX INVOICE"
                      />
                    </label>
                    <label className="form-field">
                      <span>Cashier Name</span>
                      <input
                        type="text"
                        value={draft.cashierName}
                        onChange={(e) => update('cashierName', e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="form-grid-2">
                    <label className="form-field">
                      <span>Service Charge (%)</span>
                      <input
                        type="number"
                        min={0}
                        max={25}
                        step={0.5}
                        value={draft.serviceChargePercent}
                        onChange={(e) =>
                          update(
                            'serviceChargePercent',
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                      />
                    </label>
                    <label className="bill-check" style={{ marginTop: 22 }}>
                      <input
                        type="checkbox"
                        checked={draft.useIgst}
                        onChange={(e) => update('useIgst', e.target.checked)}
                      />
                      <span>Use IGST (5%) instead of CGST/SGST</span>
                    </label>
                  </div>

                  <div className="bill-toggles-grid">
                    {(
                      [
                        ['showBillNumber', 'Bill Number'],
                        ['showOrderNumber', 'Order Number'],
                        ['showDateTime', 'Date & Time'],
                        ['showTableNumber', 'Table / Order Type'],
                        ['showCustomerName', 'Customer Name'],
                        ['showCustomerPhone', 'Customer Phone'],
                        ['showCashierName', 'Cashier Name'],
                      ] as [keyof BillCustomizationSettings, string][]
                    ).map(([key, label]) => (
                      <label key={key} className="bill-check">
                        <input
                          type="checkbox"
                          checked={Boolean(draft[key])}
                          onChange={(e) =>
                            update(key, e.target.checked as never)
                          }
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'footer' && (
                <div className="bill-form-stack">
                  <label className="bill-check">
                    <input
                      type="checkbox"
                      checked={draft.showThankYou}
                      onChange={(e) => update('showThankYou', e.target.checked)}
                    />
                    <span>Show Thank-You Message</span>
                  </label>
                  <input
                    type="text"
                    className="bill-input"
                    value={draft.thankYouMessage}
                    onChange={(e) => update('thankYouMessage', e.target.value)}
                  />

                  <label className="bill-check">
                    <input
                      type="checkbox"
                      checked={draft.showPromoMessage}
                      onChange={(e) =>
                        update('showPromoMessage', e.target.checked)
                      }
                    />
                    <span>Show Promotional Message</span>
                  </label>
                  <input
                    type="text"
                    className="bill-input"
                    value={draft.promoMessage}
                    onChange={(e) => update('promoMessage', e.target.value)}
                  />

                  <label className="bill-check">
                    <input
                      type="checkbox"
                      checked={draft.showRefundPolicy}
                      onChange={(e) =>
                        update('showRefundPolicy', e.target.checked)
                      }
                    />
                    <span>Show Return / Refund Policy</span>
                  </label>
                  <input
                    type="text"
                    className="bill-input"
                    value={draft.refundPolicy}
                    onChange={(e) => update('refundPolicy', e.target.value)}
                  />

                  <label className="bill-check">
                    <input
                      type="checkbox"
                      checked={draft.showTerms}
                      onChange={(e) => update('showTerms', e.target.checked)}
                    />
                    <span>Show Terms &amp; Conditions</span>
                  </label>
                  <input
                    type="text"
                    className="bill-input"
                    value={draft.termsAndConditions}
                    onChange={(e) =>
                      update('termsAndConditions', e.target.value)
                    }
                  />
                </div>
              )}

              {activeTab === 'paper' && (
                <div className="bill-form-stack">
                  <span className="bill-section-label">
                    Select Receipt Paper Format
                  </span>
                  <div className="bill-paper-grid">
                    {(
                      [
                        ['58mm', '58mm Thermal', 'Compact 2-inch roll'],
                        ['80mm', '80mm Thermal', 'Standard 3-inch POS roll'],
                        ['A4', 'A4 Invoice', 'Full-page laser/inkjet'],
                      ] as [PaperSize, string, string][]
                    ).map(([size, title, desc]) => (
                      <button
                        key={size}
                        type="button"
                        className={`bill-paper-card ${
                          draft.paperSize === size
                            ? 'bill-paper-card--active'
                            : ''
                        }`}
                        onClick={() => update('paperSize', size)}
                      >
                        <strong>{title}</strong>
                        <span>{desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="bill-custom-preview-pane">
            <div className="bill-custom-preview-label">
              Live Preview ({draft.paperSize})
            </div>
            <div className="bill-custom-preview-scroll">
              <ReceiptPreview
                id="printable-receipt"
                settings={draft}
                order={previewOrder}
              />
            </div>
          </div>
        </div>

        <div className="bill-custom-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setDraft(DEFAULT_BILL_SETTINGS)}
          >
            <RotateCcw size={14} />
            <span>Reset to Default</span>
          </button>
          <div className="bill-custom-actions__right">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                applyPrintPageSize(draft.paperSize);
                window.print();
              }}
            >
              <Printer size={14} />
              <span>Print Preview</span>
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
            >
              Save Customization
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

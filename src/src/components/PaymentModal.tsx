import { useEffect, useState } from 'react';
import { BANK_ALIAS, BANK_CBU, BANK_CUIT, BANK_HOLDER, BANK_NAME } from '../data/catalog';
import {
  SET_DISCOUNT_PCT,
  buildOrderWhatsAppUrl,
  calculateCartTotals,
  formatARS,
} from '../utils/pricing';
import type { CartItem, CustomerInfo, GiftOptions, PaymentMode, ShippingMode } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  orderCode: string | null;
  cart: CartItem[];
  shipping: ShippingMode;
  payment: PaymentMode;
  gift?: GiftOptions;
  customer?: CustomerInfo;
  onSelectPayment: (mode: PaymentMode) => void;
  onClose: () => void;
  onCopyAlias: () => void;
}

export function PaymentModal({
  isOpen,
  orderCode,
  cart,
  shipping,
  payment,
  gift,
  customer,
  onSelectPayment,
  onClose,
  onCopyAlias,
}: PaymentModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCopiedField(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !orderCode) return null;

  const copyFieldValue = (fieldKey: string, value: string) => {
    if (fieldKey === 'alias') {
      onCopyAlias();
    } else if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(value).catch(() => {});
    } else {
      const tempInput = document.createElement('input');
      tempInput.value = value;
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback copy failure
      }
      document.body.removeChild(tempInput);
    }
    setCopiedField(fieldKey);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === fieldKey ? null : prev));
    }, 1800);
  };

  const bankDetails = [
    { key: 'alias', label: 'Alias', value: BANK_ALIAS.trim(), mono: true, copyable: true },
    { key: 'holder', label: 'Titular', value: BANK_HOLDER.trim(), mono: false, copyable: false },
    { key: 'bank', label: 'Banco / Billetera', value: BANK_NAME.trim(), mono: false, copyable: false },
    { key: 'cbu', label: 'CBU / CVU', value: BANK_CBU.trim(), mono: true, copyable: true },
    { key: 'cuit', label: 'CUIT / CUIL', value: BANK_CUIT.trim(), mono: true, copyable: true },
  ].filter((field) => field.value.length > 0);

  const {
    subtotal,
    discount,
    total,
    qualifiesForSet,
    appliedDiscountSource,
  } = calculateCartTotals(cart, payment);
  const isTransfer = payment === 'transferencia';
  const isExterior = shipping === 'exterior';
  const setPctLabel = Math.round(SET_DISCOUNT_PCT * 100);
  const exteriorTotal =
    isExterior && qualifiesForSet
      ? Math.round((subtotal * (1 - SET_DISCOUNT_PCT)) / 100) * 100
      : subtotal;
  const installmentAmount = Math.round(total / 3);
  const whatsappUrl = buildOrderWhatsAppUrl(cart, shipping, payment, orderCode, gift, customer);

  return (
    <div
      id="payment-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Orden Generada ${orderCode}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-alabaster text-ink w-full sm:max-w-md max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-hairline shadow-2xl overflow-hidden">
        {/* Encabezado fijo */}
        <div className="shrink-0 px-5 sm:px-7 pt-5 pb-3 border-b border-hairline/70 flex items-start justify-between gap-3 bg-alabaster">
          <div>
            <span className="text-xs uppercase tracking-[0.16em] text-algarrobo font-semibold">
              {isExterior ? 'Orden Internacional' : 'Orden Generada'}
            </span>
            <h3
              id="pay-order-code"
              className="font-serif font-medium text-2xl text-ink mt-0.5 tabular-nums whitespace-nowrap"
            >
              {orderCode}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-black/5 text-ink flex items-center justify-center cursor-pointer"
            aria-label="Cerrar modal de pago"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cuerpo con scroll */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-7 py-4 space-y-4 sm:space-y-5">

        {/* Resumen compacto de la obra o selección */}
        {cart.length > 0 && (
          <div className="rounded-xl border border-hairline/80 bg-white/70 px-3.5 py-3 space-y-2">
            {cart.map((item) => (
              <div
                key={`${item.artworkId}-${item.size}-${item.finish}`}
                className="flex items-baseline justify-between gap-2 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-serif text-base font-medium text-ink leading-snug">
                    {item.title}
                  </span>
                  {item.qty > 1 && (
                    <span className="ml-1.5 text-xs text-muted font-medium tabular-nums">×{item.qty}</span>
                  )}
                  <span className="block text-xs sm:text-sm text-muted truncate">
                    {item.sizeLabel} · {item.finishName}
                  </span>
                </div>
                <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                  {formatARS(item.unitPrice * item.qty)}
                </span>
              </div>
            ))}
            {gift?.isGift && (
              <div className="pt-2 border-t border-hairline/70 text-xs sm:text-sm text-algarrobo">
                <span className="font-semibold">Para regalo:</span> tarjeta con dedicatoria escrita a mano
                {gift.note?.trim() ? ` — “${gift.note.trim()}”` : ''}
              </div>
            )}
            {customer && (customer.name.trim() || customer.phone.trim() || customer.province.trim() || customer.city.trim()) && (
              <div
                data-testid="pay-customer-summary"
                className="pt-2 border-t border-hairline/70 text-xs sm:text-sm text-muted space-y-0.5"
              >
                <p className="font-semibold text-ink">Datos del comprador:</p>
                {customer.name.trim() && <p>{customer.name.trim()}</p>}
                {customer.phone.trim() && <p className="tabular-nums">{customer.phone.trim()}</p>}
                {(customer.city.trim() || customer.province.trim()) && (
                  <p>{[customer.city.trim(), customer.province.trim()].filter(Boolean).join(', ')}</p>
                )}
              </div>
            )}
          </div>
        )}

        {isExterior ? (
          <>
            <div className="p-4 rounded-xl bg-linen/70 border border-hairline space-y-2 text-sm">
              {qualifiesForSet && (
                <div className="flex items-center justify-between text-xs sm:text-sm text-algarrobo font-semibold">
                  <span>Beneficio por conjunto ({setPctLabel}%):</span>
                  <span className="tabular-nums">-{formatARS(subtotal - exteriorTotal)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline">
                <span className="text-ink font-semibold">Referencia en ARS:</span>
                <span
                  id="pay-final-amount"
                  className="font-serif text-2xl sm:text-[28px] font-semibold text-ink tabular-nums leading-none"
                >
                  {formatARS(exteriorTotal)}
                </span>
              </div>
              <p
                data-testid="pay-exterior-note"
                className="pt-2 border-t border-hairline/80 text-sm text-muted leading-relaxed"
              >
                Para envíos fuera de Argentina, los pagos y el despacho internacional se coordinan de forma personalizada por WhatsApp según tu país y moneda.
              </p>
            </div>

            <p className="text-sm text-muted leading-relaxed">
              Enviá tu código <strong className="text-ink font-semibold whitespace-nowrap">{orderCode}</strong> por WhatsApp para cotizar el courier internacional y definir el medio de pago más cómodo.
            </p>
          </>
        ) : (
          <>
            {/* Selector de modalidad de pago */}
            <div className="space-y-1.5">
              <span className="block text-xs uppercase tracking-[0.14em] text-muted font-semibold">
                Modalidad de pago
              </span>
              <div
                role="tablist"
                aria-label="Modalidad de pago"
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-linen border border-hairline"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isTransfer}
                  data-testid="pay-mode-transfer"
                  onClick={() => onSelectPayment('transferencia')}
                  className={`py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all text-center leading-tight ${
                    isTransfer
                      ? 'bg-ink text-alabaster shadow-xs'
                      : 'text-ink/80 hover:text-ink hover:bg-alabaster/70'
                  }`}
                >
                  Transferencia (10% OFF)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isTransfer}
                  data-testid="pay-mode-installments"
                  onClick={() => onSelectPayment('mercadopago')}
                  className={`py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all text-center leading-tight ${
                    !isTransfer
                      ? 'bg-ink text-alabaster shadow-xs'
                      : 'text-ink/80 hover:text-ink hover:bg-alabaster/70'
                  }`}
                >
                  3 cuotas sin interés
                </button>
              </div>
            </div>

            {/* Desglose de monto */}
            <div className="p-4 rounded-xl bg-linen/70 border border-hairline space-y-2 text-sm">
              {isTransfer ? (
                <>
                  <div className="flex items-center justify-between text-sm text-muted">
                    <span>Precio de lista:</span>
                    <span className="line-through tabular-nums">{formatARS(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-algarrobo font-semibold">
                    <span>
                      {appliedDiscountSource === 'conjunto'
                        ? `Beneficio por conjunto (${setPctLabel}%):`
                        : `Descuento transferencia (${setPctLabel}%):`}
                    </span>
                    <span className="tabular-nums">-{formatARS(discount)}</span>
                  </div>
                  <div className="pt-2 border-t border-hairline/80 flex justify-between items-baseline">
                    <span className="text-ink font-semibold">Monto final:</span>
                    <span
                      id="pay-final-amount"
                      className="font-serif text-2xl sm:text-[28px] font-semibold text-algarrobo tabular-nums leading-none"
                    >
                      {formatARS(total)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  {appliedDiscountSource === 'conjunto' && discount > 0 && (
                    <>
                      <div className="flex items-center justify-between text-sm text-muted">
                        <span>Precio de lista:</span>
                        <span className="line-through tabular-nums">{formatARS(subtotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-algarrobo font-semibold">
                        <span>Beneficio por conjunto ({setPctLabel}%):</span>
                        <span className="tabular-nums">-{formatARS(discount)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between items-baseline">
                    <span className="text-ink font-semibold">
                      {appliedDiscountSource === 'conjunto' ? 'Monto final:' : 'Monto de lista:'}
                    </span>
                    <span
                      id="pay-final-amount"
                      className="font-serif text-2xl sm:text-[28px] font-semibold text-ink tabular-nums leading-none"
                    >
                      {formatARS(total)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-hairline/80 flex items-center justify-between gap-2">
                    <span className="text-muted">Financiación:</span>
                    <span
                      id="pay-installments-detail"
                      className="font-semibold text-algarrobo tabular-nums text-right"
                    >
                      3 cuotas sin interés de {formatARS(installmentAmount)} (link MP por WhatsApp)
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Instrucciones y Alias (solo en transferencia) */}
            <div className="space-y-2.5 text-sm">
              {isTransfer ? (
                <>
                  <p className="text-muted leading-relaxed">
                    Usá estos datos para realizar la transferencia y enviá el comprobante por
                    WhatsApp indicando tu código{' '}
                    <strong className="text-ink font-semibold whitespace-nowrap">{orderCode}</strong>:
                  </p>
                  <div
                    data-testid="pay-alias-box"
                    className="rounded-xl border border-hairline bg-white divide-y divide-hairline/80 overflow-hidden"
                  >
                    {bankDetails.map((field) => (
                      <div
                        key={field.key}
                        className="flex items-center justify-between gap-3 px-3.5 py-3"
                      >
                        <div className="min-w-0">
                          <span className="text-[11px] uppercase tracking-wider text-muted font-medium block">
                            {field.label}
                          </span>
                          <span
                            className={`${
                              field.mono ? 'font-mono text-sm sm:text-[15px]' : 'text-sm sm:text-[15px]'
                            } font-semibold text-ink block break-all`}
                          >
                            {field.value}
                          </span>
                        </div>
                        {field.copyable && (
                          <button
                            type="button"
                            onClick={() => copyFieldValue(field.key, field.value)}
                            className="min-h-[34px] px-3 py-1.5 rounded-full bg-linen hover:bg-ink hover:text-alabaster text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {copiedField === field.key ? 'Copiado' : 'Copiar'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-muted leading-relaxed">
                  Enviá tu orden por WhatsApp con el código{' '}
                  <strong className="text-ink font-semibold whitespace-nowrap">{orderCode}</strong> para recibir el link oficial de Mercado Pago
                  y abonar en 3 cuotas sin interés.
                </p>
              )}
            </div>
          </>
        )}
        </div>

        {/* Barra fija inferior con botón principal de WhatsApp */}
        <div className="shrink-0 px-5 sm:px-7 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-hairline bg-alabaster/98 shadow-[0_-4px_16px_rgba(24,24,22,0.06)]">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="pay-whatsapp-cta"
            onClick={onClose}
            className="block w-full py-3.5 px-4 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors text-center shadow-sm"
          >
            {isExterior
              ? 'Coordinar envío y pago por WhatsApp'
              : isTransfer
                ? 'Enviar comprobante por WhatsApp'
                : 'Solicitar link de pago por WhatsApp'}
          </a>
        </div>
      </div>
    </div>
  );
}

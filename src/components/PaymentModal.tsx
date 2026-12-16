import { useEffect } from 'react';
import { BANK_ALIAS } from '../data/catalog';
import { buildOrderWhatsAppUrl, calculateCartTotals, formatARS } from '../utils/pricing';
import type { CartItem, PaymentMode, ShippingMode } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  orderCode: string | null;
  cart: CartItem[];
  shipping: ShippingMode;
  payment: PaymentMode;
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
  onSelectPayment,
  onClose,
  onCopyAlias,
}: PaymentModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !orderCode) return null;

  const { subtotal, discount, total } = calculateCartTotals(cart, payment);
  const isTransfer = payment === 'transferencia';
  const installmentAmount = Math.round(total / 3);
  const whatsappUrl = buildOrderWhatsAppUrl(cart, shipping, payment, orderCode);

  return (
    <div
      id="payment-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Orden Generada ${orderCode}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-alabaster text-ink w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl border border-hairline p-5 sm:p-7 shadow-2xl space-y-4 sm:space-y-5">
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs uppercase tracking-[0.16em] text-algarrobo font-semibold">
              Orden Generada
            </span>
            <h3 id="pay-order-code" className="font-serif font-medium text-2xl text-ink mt-0.5 tabular-nums">
              {orderCode}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 text-ink"
            aria-label="Cerrar modal de pago"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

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
          </div>
        )}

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
                <span>Descuento transferencia (10% OFF):</span>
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
              <div className="flex justify-between items-baseline">
                <span className="text-ink font-semibold">Monto de lista:</span>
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
                  3 cuotas sin interés de {formatARS(installmentAmount)}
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
                Copiá el alias oficial para realizar la transferencia y enviá el comprobante por
                WhatsApp indicando tu código <strong className="text-ink font-semibold">{orderCode}</strong>:
              </p>
              <div
                data-testid="pay-alias-box"
                className="flex items-center justify-between p-3.5 rounded-xl border border-hairline bg-white"
              >
                <div>
                  <span className="text-xs uppercase tracking-wider text-muted font-medium block">
                    Alias Bancario
                  </span>
                  <span className="font-mono text-base font-semibold text-ink">{BANK_ALIAS}</span>
                </div>
                <button
                  type="button"
                  onClick={onCopyAlias}
                  className="px-3.5 py-2 rounded-full bg-linen hover:bg-ink hover:text-alabaster text-sm font-semibold transition-colors"
                >
                  Copiar
                </button>
              </div>
            </>
          ) : (
            <p className="text-muted leading-relaxed">
              Enviá tu orden por WhatsApp con el código{' '}
              <strong className="text-ink font-semibold">{orderCode}</strong> para recibir el link oficial de pago
              en 3 cuotas sin interés:
            </p>
          )}
        </div>

        {/* CTA principal WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="pay-whatsapp-cta"
          onClick={onClose}
          className="block w-full py-3.5 px-4 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors text-center shadow-sm"
        >
          {isTransfer
            ? 'Enviar comprobante por WhatsApp'
            : 'Solicitar link de pago por WhatsApp'}
        </a>
      </div>
    </div>
  );
}

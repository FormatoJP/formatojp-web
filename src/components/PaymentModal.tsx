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
  onClose: () => void;
  onCopyAlias: () => void;
}

export function PaymentModal({
  isOpen,
  orderCode,
  cart,
  shipping,
  payment,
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

  const { total } = calculateCartTotals(cart, payment);
  const methodLabel =
    payment === 'transferencia'
      ? 'Transferencia Bancaria (10% OFF)'
      : `Mercado Pago — 3 cuotas de ${formatARS(Math.round(total / 3))}`;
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
      <div className="bg-alabaster text-ink w-full max-w-md rounded-2xl border border-hairline p-6 sm:p-7 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-algarrobo font-medium">
              Orden Generada
            </span>
            <h3 id="pay-order-code" className="font-serif text-2xl text-ink mt-0.5">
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

        <div className="p-4 rounded-xl bg-linen/70 border border-hairline space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Modalidad:</span>
            <span id="pay-method-label" className="font-medium text-ink">
              {methodLabel}
            </span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-muted">Monto final:</span>
            <span id="pay-final-amount" className="font-serif text-2xl font-semibold text-algarrobo">
              {formatARS(total)}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="text-muted leading-relaxed">
            Para abonar por transferencia o solicitar el link de 3 cuotas sin interés, copiá el alias oficial y enviá el comprobante indicando tu código{' '}
            <strong className="text-ink">{orderCode}</strong>:
          </p>
          <div className="flex items-center justify-between p-3 rounded-xl border border-hairline bg-white">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted block">
                Alias Bancario / Mercado Pago
              </span>
              <span className="font-mono text-sm font-semibold text-ink">{BANK_ALIAS}</span>
            </div>
            <button
              type="button"
              onClick={onCopyAlias}
              className="px-3 py-1.5 rounded-full bg-linen hover:bg-ink hover:text-alabaster text-xs font-medium transition-colors"
            >
              Copiar
            </button>
          </div>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="block w-full py-3 px-4 rounded-full bg-ink text-alabaster text-xs font-medium hover:bg-algarrobo transition-colors text-center"
        >
          Enviar orden y comprobante por WhatsApp
        </a>
      </div>
    </div>
  );
}

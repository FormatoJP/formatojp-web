import { useEffect } from 'react';
import { buildOrderWhatsAppUrl, calculateCartTotals, formatARS } from '../utils/pricing';
import type { CartItem, PaymentMode, ShippingMode } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  shipping: ShippingMode;
  payment: PaymentMode;
  onClose: () => void;
  onExploreWorks: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onSetShipping: (mode: ShippingMode) => void;
  onSetPayment: (mode: PaymentMode) => void;
  onOpenPaymentModal: () => void;
}

export function CartDrawer({
  isOpen,
  cart,
  shipping,
  payment,
  onClose,
  onExploreWorks,
  onUpdateQty,
  onRemoveItem,
  onSetShipping,
  onSetPayment,
  onOpenPaymentModal,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { subtotal, discount, total } = calculateCartTotals(cart, payment);
  const whatsappUrl = buildOrderWhatsAppUrl(cart, shipping, payment);

  return (
    <div
      id="cart-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Selección de Obras — Carrito"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex justify-end"
    >
      <div className="bg-alabaster text-ink w-full max-w-md h-full flex flex-col justify-between border-l border-hairline shadow-2xl">
        {/* Encabezado Carrito */}
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between bg-linen/60">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-algarrobo font-medium block">
              Tu Pedido
            </span>
            <h3 className="font-serif text-2xl text-ink">Selección de Obras</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/5 text-ink"
            aria-label="Cerrar carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Lista de Items */}
        <div id="cart-items-container" className="flex-1 overflow-y-auto p-6 space-y-3.5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <div className="w-12 h-12 rounded-full bg-linen border border-hairline flex items-center justify-center text-muted">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-serif text-2xl text-ink">Tu selección está vacía</p>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Explorá las colecciones Autóctono o Ciudad Secreta y configurá cada cuadro a medida.
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreWorks}
                className="px-5 py-2.5 rounded-full bg-ink text-alabaster text-xs font-medium hover:bg-algarrobo transition-colors"
              >
                Explorar obras
              </button>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={`${item.artworkId}-${item.size}-${item.finish}`}
                className="p-3.5 rounded-xl bg-white border border-hairline flex gap-3.5"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-16 h-20 rounded-lg object-cover bg-linen shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-serif text-lg text-ink leading-tight truncate">
                      {item.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(idx)}
                      className="text-muted hover:text-ink text-xs px-1"
                      aria-label={`Eliminar ${item.title}`}
                    >
                      &times;
                    </button>
                  </div>
                  <p className="text-[11px] text-algarrobo font-medium mt-0.5">{item.sizeLabel}</p>
                  <p className="text-[11px] text-muted line-clamp-1">{item.finishName}</p>

                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-hairline rounded-full overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, -1)}
                        aria-label={`Restar cantidad de ${item.title}`}
                        className="px-2.5 py-0.5 text-xs hover:bg-linen"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-medium">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, 1)}
                        aria-label={`Sumar cantidad de ${item.title}`}
                        className="px-2.5 py-0.5 text-xs hover:bg-linen"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-ink">
                      {formatARS(item.unitPrice * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pie de Carrito con Envío, Pago y Cierre Dual */}
        {cart.length > 0 && (
          <div id="cart-footer" className="border-t border-hairline bg-linen/45 p-5 space-y-4">
            {/* Destino de Envío */}
            <div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted block mb-1.5">
                Destino de envío
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSetShipping('argentina')}
                  className={
                    shipping === 'argentina'
                      ? 'py-2 px-3 rounded-lg text-xs font-medium bg-ink text-alabaster border border-ink'
                      : 'py-2 px-3 rounded-lg text-xs font-medium bg-alabaster text-ink border border-hairline'
                  }
                >
                  Argentina
                </button>
                <button
                  type="button"
                  onClick={() => onSetShipping('exterior')}
                  className={
                    shipping === 'exterior'
                      ? 'py-2 px-3 rounded-lg text-xs font-medium bg-ink text-alabaster border border-ink'
                      : 'py-2 px-3 rounded-lg text-xs font-medium bg-alabaster text-ink border border-hairline'
                  }
                >
                  Exterior / Mundo
                </button>
              </div>
              <p className="text-[11px] text-muted mt-1.5">
                {shipping === 'argentina'
                  ? 'Envío nacional asegurado con embalaje rígido para cuadro armado y garantía ante rotura.'
                  : 'Envío internacional courier en empaque protector de alta resistencia (recomendado en formato Fotografía sin marco).'}
              </p>
            </div>

            {/* Medio de Pago */}
            <div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted block mb-1.5">
                Medio de pago
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSetPayment('transferencia')}
                  className={
                    payment === 'transferencia'
                      ? 'py-2 px-2.5 rounded-lg text-xs font-medium bg-algarrobo text-alabaster border border-algarrobo'
                      : 'py-2 px-2.5 rounded-lg text-xs font-medium bg-alabaster text-ink border border-hairline'
                  }
                >
                  Transferencia (10% OFF)
                </button>
                <button
                  type="button"
                  onClick={() => onSetPayment('mercadopago')}
                  className={
                    payment === 'mercadopago'
                      ? 'py-2 px-2.5 rounded-lg text-xs font-medium bg-algarrobo text-alabaster border border-algarrobo'
                      : 'py-2 px-2.5 rounded-lg text-xs font-medium bg-alabaster text-ink border border-hairline'
                  }
                >
                  3 Cuotas sin interés
                </button>
              </div>
            </div>

            {/* Resumen de Totales */}
            <div className="pt-2 border-t border-hairline space-y-1 text-xs">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span id="cart-subtotal">{formatARS(subtotal)}</span>
              </div>
              {payment === 'transferencia' && (
                <div className="flex justify-between text-algarrobo font-medium">
                  <span>Descuento Transferencia (10%)</span>
                  <span id="cart-discount">-{formatARS(discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-1 text-base font-semibold text-ink">
                <span>Total estimado</span>
                <span id="cart-total" className="font-serif text-2xl">
                  {formatARS(total)}
                </span>
              </div>
              {payment === 'mercadopago' && (
                <p className="text-[11px] text-muted text-right">
                  3 cuotas sin interés de {formatARS(Math.round(total / 3))} vía Mercado Pago
                </p>
              )}
            </div>

            {/* Botones de Cierre Dual */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-full bg-ink text-alabaster text-xs font-medium hover:bg-algarrobo transition-colors text-center"
              >
                Coordinar pedido por WhatsApp
              </a>
              <button
                type="button"
                onClick={onOpenPaymentModal}
                className="w-full py-2.5 px-4 rounded-full border border-ink/25 text-ink text-xs font-medium hover:bg-linen transition-colors"
              >
                Ver datos de pago / Generar orden
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

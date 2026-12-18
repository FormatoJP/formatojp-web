import { useEffect } from 'react';
import { isLargeFormatSize } from '../data/shipping';
import {
  SET_DISCOUNT_PCT,
  buildOrderWhatsAppUrl,
  calculateCartTotals,
  calculateOuterDimensions,
  formatARS,
} from '../utils/pricing';
import type { CartItem, PaymentMode, ShippingMode } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  shipping: ShippingMode;
  payment: PaymentMode;
  isGift: boolean;
  giftNote: string;
  onClose: () => void;
  onExploreWorks: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onConvertAllToLamina: () => void;
  onSetShipping: (mode: ShippingMode) => void;
  onSetPayment: (mode: PaymentMode) => void;
  onToggleGift: (value: boolean) => void;
  onChangeGiftNote: (note: string) => void;
  onOpenPaymentModal: () => void;
}

export function CartDrawer({
  isOpen,
  cart,
  shipping,
  payment,
  isGift,
  giftNote,
  onClose,
  onExploreWorks,
  onUpdateQty,
  onRemoveItem,
  onConvertAllToLamina,
  onSetShipping,
  onSetPayment,
  onToggleGift,
  onChangeGiftNote,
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

  const {
    subtotal,
    discount,
    total,
    totalCount,
    qualifiesForSet,
    appliedDiscountSource,
  } = calculateCartTotals(cart, payment);
  const isExterior = shipping === 'exterior';
  const hasFramedItems = cart.some((item) => item.finish !== 'lamina-tubo');
  const setPctLabel = Math.round(SET_DISCOUNT_PCT * 100);
  const exteriorTotal =
    isExterior && qualifiesForSet
      ? Math.round((subtotal * (1 - SET_DISCOUNT_PCT)) / 100) * 100
      : subtotal;
  const exteriorSetDiscount = isExterior && qualifiesForSet ? subtotal - exteriorTotal : 0;
  const whatsappUrl = buildOrderWhatsAppUrl(cart, shipping, payment, null, {
    isGift,
    note: giftNote,
  });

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
            <span className="text-xs uppercase tracking-[0.16em] text-algarrobo font-semibold block">
              Tu Pedido
            </span>
            <h3 className="font-serif font-medium text-2xl leading-tight tracking-normal text-ink">
              Selección de Obras
            </h3>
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
                <p className="font-serif font-medium text-2xl text-ink">Tu selección está vacía</p>
                <p className="text-sm text-muted mt-1.5 leading-relaxed">
                  Explorá las colecciones Autóctono o Ciudad Secreta y configurá cada cuadro a medida.
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreWorks}
                className="px-5 py-3 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors"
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
                    <h4 className="font-serif font-medium text-lg text-ink leading-tight truncate">
                      {item.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(idx)}
                      className="text-muted hover:text-ink text-base font-medium px-1 leading-none"
                      aria-label={`Eliminar ${item.title}`}
                    >
                      &times;
                    </button>
                  </div>
                  {(() => {
                    const dims = calculateOuterDimensions(item.size, item.finish);
                    return (
                      <p className="text-xs sm:text-sm text-algarrobo font-semibold mt-0.5 tabular-nums">
                        {dims.isLamina
                          ? `Lámina ${item.sizeLabel} · Sin marco`
                          : `Lámina ${item.sizeLabel} · Final c/ marco: ${dims.framedLabel}`}
                      </p>
                    );
                  })()}
                  <p className="text-xs sm:text-sm text-muted line-clamp-1">{item.finishName}</p>

                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-hairline rounded-full overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, -1)}
                        aria-label={`Restar cantidad de ${item.title}`}
                        className="px-3 py-1 text-sm font-medium hover:bg-linen"
                      >
                        -
                      </button>
                      <span className="px-2.5 text-sm font-semibold tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, 1)}
                        aria-label={`Sumar cantidad de ${item.title}`}
                        className="px-3 py-1 text-sm font-medium hover:bg-linen"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-ink tabular-nums">
                      {formatARS(item.unitPrice * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pie de Carrito con Envío, Pago, Regalo y Cierre Dual */}
        {cart.length > 0 && (
          <div
            id="cart-footer"
            className="border-t border-hairline bg-linen/45 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 max-h-[68dvh] overflow-y-auto"
          >
            {/* Destino de Envío */}
            <div>
              <span className="text-xs uppercase tracking-[0.14em] text-muted font-semibold block mb-1.5">
                Destino de envío
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSetShipping('argentina')}
                  className={
                    shipping === 'argentina'
                      ? 'py-2.5 px-3 rounded-lg text-sm font-semibold bg-ink text-alabaster border border-ink'
                      : 'py-2.5 px-3 rounded-lg text-sm font-medium bg-alabaster text-ink border border-hairline'
                  }
                >
                  Argentina
                </button>
                <button
                  type="button"
                  onClick={() => onSetShipping('exterior')}
                  className={
                    shipping === 'exterior'
                      ? 'py-2.5 px-3 rounded-lg text-sm font-semibold bg-ink text-alabaster border border-ink'
                      : 'py-2.5 px-3 rounded-lg text-sm font-medium bg-alabaster text-ink border border-hairline'
                  }
                >
                  Exterior / Mundo
                </button>
              </div>
              {isExterior && hasFramedItems ? (
                <div
                  data-testid="cart-exterior-framed-advisory"
                  className="bg-white/85 border border-algarrobo/30 rounded-lg px-3 py-2.5 mt-2 space-y-2"
                >
                  <p className="text-xs sm:text-sm text-algarrobo font-medium leading-snug">
                    Para envíos al exterior se recomienda elegir <strong>“Lámina sola”</strong> en tubo protector de alta resistencia. Si preferís llevar cuadros con marco al exterior, lo coordinamos por WhatsApp.
                  </p>
                  <button
                    type="button"
                    data-testid="cart-convert-all-lamina"
                    onClick={onConvertAllToLamina}
                    className="w-full py-2 px-3 rounded-lg bg-algarrobo/10 hover:bg-algarrobo hover:text-alabaster text-algarrobo border border-algarrobo/35 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Cambiar todo a Lámina sola
                  </button>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-muted mt-1.5 leading-snug">
                  {isExterior
                    ? 'Envío internacional en tubo protector de alta resistencia (formato Lámina sola para enmarcar en destino).'
                    : cart.some((item) => isLargeFormatSize(item.size) && item.finish !== 'lamina-tubo')
                      ? 'Incluye gran formato (50×70 o 60×80 cm): entrega completa con vidrio en Santiago del Estero; al resto del país se despacha armado en algarrobo sin vidrio (para evitar roturas) o por transporte especial a coordinar.'
                      : 'Envío completo a toda Argentina: cuadro armado con vidrio protector y embalaje rígido anti-impacto, o entrega local en Santiago del Estero.'}
                </p>
              )}
            </div>

            {/* Medio de Pago */}
            <div>
              <span className="text-xs uppercase tracking-[0.14em] text-muted font-semibold block mb-1.5">
                Medio de pago
              </span>
              {isExterior ? (
                <p
                  data-testid="cart-exterior-payment-note"
                  className="text-xs sm:text-sm text-muted bg-alabaster border border-hairline rounded-lg px-3 py-2.5 leading-snug"
                >
                  Los pagos y envíos internacionales se coordinan de forma personalizada por WhatsApp según país de destino y moneda.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSetPayment('transferencia')}
                    className={
                      payment === 'transferencia'
                        ? 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-algarrobo text-alabaster border border-algarrobo'
                        : 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-medium bg-alabaster text-ink border border-hairline'
                    }
                  >
                    Transferencia (10% OFF)
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetPayment('mercadopago')}
                    className={
                      payment === 'mercadopago'
                        ? 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-algarrobo text-alabaster border border-algarrobo'
                        : 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-medium bg-alabaster text-ink border border-hairline'
                    }
                  >
                    3 Cuotas sin interés
                  </button>
                </div>
              )}
            </div>

            {/* Opción de regalo con dedicatoria escrita a mano */}
            <div className="pt-1 border-t border-hairline/70 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  data-testid="cart-gift-checkbox"
                  checked={isGift}
                  onChange={(e) => onToggleGift(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-hairline text-algarrobo accent-[#7A4B2A] shrink-0 cursor-pointer"
                />
                <span className="text-xs sm:text-sm text-ink leading-snug">
                  Es para regalo <span className="text-muted">(incluir tarjeta con dedicatoria escrita a mano)</span>
                </span>
              </label>

              {isGift && (
                <div className="pl-6">
                  <label className="sr-only" htmlFor="cart-gift-note">
                    Dedicatoria opcional para la tarjeta
                  </label>
                  <input
                    id="cart-gift-note"
                    type="text"
                    data-testid="cart-gift-note-input"
                    value={giftNote}
                    onChange={(e) => onChangeGiftNote(e.target.value)}
                    maxLength={140}
                    placeholder="Escribí la dedicatoria (opcional, máx. 140 caracteres)..."
                    className="w-full h-10 px-3 rounded-lg border border-hairline bg-alabaster text-xs sm:text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:border-algarrobo transition-colors"
                  />
                </div>
              )}
            </div>

            {/* Beneficio por conjunto y sugerencia de montaje (2 o más obras) */}
            {totalCount >= 2 && (
              <div
                data-testid="cart-set-benefit-box"
                className="rounded-lg border border-algarrobo/25 bg-white/80 px-3 py-2.5 space-y-1 text-xs sm:text-[13px] leading-snug"
              >
                {qualifiesForSet && (
                  <p className="font-semibold text-algarrobo">
                    {isExterior
                      ? `Beneficio por conjunto (${totalCount} obras): ${setPctLabel}% OFF en conjunto.`
                      : appliedDiscountSource === 'conjunto'
                        ? `Beneficio por conjunto (${totalCount} obras): ${setPctLabel}% OFF aplicado.`
                        : `Pedido en conjunto (${totalCount} obras): ${setPctLabel}% OFF aplicado (no acumulable con el descuento por transferencia).`}
                  </p>
                )}
                <p className="text-muted">
                  Sugerencia de montaje: 6 a 8 cm de separación entre cuadros.
                </p>
              </div>
            )}

            {/* Resumen de Totales */}
            <div className="pt-2 border-t border-hairline space-y-1.5 text-sm tabular-nums">
              {isExterior ? (
                <>
                  {exteriorSetDiscount > 0 && (
                    <>
                      <div className="flex justify-between text-muted">
                        <span>Subtotal (ARS)</span>
                        <span className="font-medium text-ink">{formatARS(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-algarrobo font-semibold">
                        <span>Beneficio conjunto ({setPctLabel}% OFF)</span>
                        <span>-{formatARS(exteriorSetDiscount)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between items-baseline pt-0.5 text-base font-semibold text-ink">
                    <span>Referencia (ARS)</span>
                    <span id="cart-total" className="font-serif font-semibold text-2xl tabular-nums">
                      {formatARS(exteriorTotal)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span id="cart-subtotal" className="font-medium text-ink">{formatARS(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-algarrobo font-semibold">
                      <span>
                        {appliedDiscountSource === 'conjunto'
                          ? `Beneficio conjunto (${setPctLabel}% OFF)`
                          : 'Descuento Transferencia (10%)'}
                      </span>
                      <span id="cart-discount">-{formatARS(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-1 text-base font-semibold text-ink">
                    <span>Total estimado</span>
                    <span id="cart-total" className="font-serif font-semibold text-2xl tabular-nums">
                      {formatARS(total)}
                    </span>
                  </div>
                  {payment === 'mercadopago' && (
                    <p className="text-xs sm:text-sm text-muted text-right">
                      3 cuotas sin interés de {formatARS(Math.round(total / 3))} vía Mercado Pago
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Botones de Cierre Dual */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors text-center"
              >
                Coordinar pedido por WhatsApp
              </a>
              <button
                type="button"
                onClick={onOpenPaymentModal}
                className="w-full py-2.5 px-4 rounded-full border border-ink/30 text-ink text-sm font-semibold hover:bg-linen transition-colors"
              >
                {isExterior ? 'Generar resumen de orden' : 'Ver datos de pago / Generar orden'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

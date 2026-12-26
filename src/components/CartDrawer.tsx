import { useEffect, useState } from 'react';
import { SHIPPING_DESTINATIONS, isLargeFormatSize } from '../data/shipping';
import { resolveArtworkImageUrl } from '../data/editorialAssets';
import {
  SET_DISCOUNT_PCT,
  buildOrderWhatsAppUrl,
  calculateCartTotals,
  calculateOuterDimensions,
  formatARS,
} from '../utils/pricing';
import type { CartItem, CustomerInfo, PaymentMode, ShippingMode } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  shipping: ShippingMode;
  payment: PaymentMode;
  isGift: boolean;
  giftNote: string;
  customer: CustomerInfo;
  bannerMessage?: string | null;
  onDismissBanner?: () => void;
  onClose: () => void;
  onExploreWorks: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onConvertAllToLamina: () => void;
  onSetShipping: (mode: ShippingMode) => void;
  onSetPayment: (mode: PaymentMode) => void;
  onToggleGift: (value: boolean) => void;
  onChangeGiftNote: (note: string) => void;
  onChangeCustomer: (next: CustomerInfo) => void;
  onOpenPaymentModal: () => void;
}

function CartThumbnail({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [src]);

  return (
    <div
      className={`relative w-16 h-20 rounded-lg overflow-hidden bg-linen shrink-0 ${
        loaded ? '' : 'animate-pulse'
      }`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export function CartDrawer({
  isOpen,
  cart,
  shipping,
  payment,
  isGift,
  giftNote,
  customer,
  bannerMessage,
  onDismissBanner,
  onClose,
  onExploreWorks,
  onUpdateQty,
  onRemoveItem,
  onConvertAllToLamina,
  onSetShipping,
  onSetPayment,
  onToggleGift,
  onChangeGiftNote,
  onChangeCustomer,
  onOpenPaymentModal,
}: CartDrawerProps) {
  const [customerError, setCustomerError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCustomerError(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleConfirmClick = () => {
    const missing: string[] = [];
    if (!customer.name.trim()) missing.push('nombre');
    if (!customer.phone.trim()) missing.push('WhatsApp / teléfono');
    if (!customer.province.trim()) missing.push(shipping === 'exterior' ? 'país' : 'provincia');
    if (!customer.city.trim()) missing.push('localidad');

    if (missing.length > 0) {
      setCustomerError(`Completá tu ${missing.join(', ')} para generar la orden.`);
      const targetEl = document.getElementById('cart-customer-section');
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setCustomerError(null);
    onOpenPaymentModal();
  };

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
  const finalDisplayTotal = isExterior ? exteriorTotal : total;
  const installmentAmount = Math.round(total / 3);
  const whatsappUrl = buildOrderWhatsAppUrl(
    cart,
    shipping,
    payment,
    null,
    {
      isGift,
      note: giftNote,
    },
    customer,
  );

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
      <div className="bg-alabaster text-ink w-full max-w-md h-full flex flex-col border-l border-hairline shadow-2xl overflow-hidden">
        {/* Encabezado Carrito */}
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-hairline flex items-center justify-between bg-linen/60">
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
            className="p-2 rounded-full hover:bg-black/5 text-ink cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Confirmación en línea debajo del encabezado (nunca tapa el primer producto) */}
        {bannerMessage && (
          <div
            role="status"
            aria-live="polite"
            data-testid="cart-inline-toast"
            className="shrink-0 px-5 sm:px-6 py-2 bg-[#181816] text-alabaster text-xs font-medium flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0" />
              <span className="truncate">{bannerMessage}</span>
            </span>
            {onDismissBanner && (
              <button
                type="button"
                onClick={onDismissBanner}
                aria-label="Cerrar aviso"
                className="text-alabaster/75 hover:text-white text-sm leading-none px-1 cursor-pointer shrink-0"
              >
                ×
              </button>
            )}
          </div>
        )}

        {/* Único scroll fluido: primero todas las obras completas, debajo envío, pago, datos, regalo y desglose */}
        <div
          id="cart-items-container"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
        >
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6 space-y-4">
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
                className="px-5 py-3 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors cursor-pointer"
              >
                Explorar obras
              </button>
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Lista completa de obras */}
              <div className="p-5 sm:p-6 space-y-3.5">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.artworkId}-${item.size}-${item.finish}`}
                    className="p-3.5 rounded-xl bg-white border border-hairline flex gap-3.5"
                  >
                    <CartThumbnail src={resolveArtworkImageUrl(item.image)} alt={item.title} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif font-medium text-lg text-ink leading-tight truncate">
                          {item.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          className="text-muted hover:text-ink text-base font-medium px-1 leading-none cursor-pointer"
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
                      <p className="text-xs sm:text-sm text-muted leading-snug">{item.finishName}</p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-hairline rounded-full overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label={`Restar cantidad de ${item.title}`}
                            className="px-3 py-1 text-sm font-medium hover:bg-linen cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2.5 text-sm font-semibold tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label={`Sumar cantidad de ${item.title}`}
                            className="px-3 py-1 text-sm font-medium hover:bg-linen cursor-pointer"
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
                ))}
              </div>

              {/* Bloque de envío, pago, regalo y desglose en el mismo flujo scrolleable */}
              <div className="border-t border-hairline bg-linen/45 p-5 sm:p-6 space-y-4">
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
                          ? 'py-2.5 px-3 rounded-lg text-sm font-semibold bg-ink text-alabaster border border-ink cursor-pointer'
                          : 'py-2.5 px-3 rounded-lg text-sm font-medium bg-alabaster text-ink border border-hairline hover:bg-linen cursor-pointer'
                      }
                    >
                      Argentina
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetShipping('exterior')}
                      className={
                        shipping === 'exterior'
                          ? 'py-2.5 px-3 rounded-lg text-sm font-semibold bg-ink text-alabaster border border-ink cursor-pointer'
                          : 'py-2.5 px-3 rounded-lg text-sm font-medium bg-alabaster text-ink border border-hairline hover:bg-linen cursor-pointer'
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
                    <div className="mt-2 space-y-2">
                      <p className="text-xs sm:text-sm text-muted leading-snug">
                        {isExterior
                          ? 'Envío internacional en tubo protector de alta resistencia (formato Lámina sola para enmarcar en destino).'
                          : cart.some((item) => isLargeFormatSize(item.size) && item.finish !== 'lamina-tubo')
                            ? 'Incluye gran formato (50×70 o 60×80 cm): entrega completa con vidrio en Santiago del Estero; al resto del país se despacha armado en algarrobo sin vidrio (para evitar roturas) o por transporte especial a coordinar.'
                            : 'Envío completo a toda Argentina: cuadro armado con vidrio protector y embalaje rígido anti-impacto, o entrega local en Santiago del Estero.'}
                      </p>
                      {!isExterior && (
                        <div
                          data-testid="cart-shipping-zones"
                          className="rounded-lg border border-hairline bg-white/75 px-3 py-2 text-[11.5px] sm:text-xs text-muted space-y-1 leading-snug"
                        >
                          <p className="font-semibold text-ink">Referencia de envío por zona:</p>
                          <p>• <strong className="font-medium text-ink">Sgo. del Estero (Capital / La Banda):</strong> sin costo.</p>
                          <p>• <strong className="font-medium text-ink">NOA, Centro y Litoral:</strong> costo según medida y localidad (se confirma antes de despachar).</p>
                          <p>• <strong className="font-medium text-ink">Patagonia e interior remoto:</strong> correo o transporte asegurado según bulto (embalaje rígido incluido).</p>
                        </div>
                      )}
                    </div>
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
                            ? 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-algarrobo text-alabaster border border-algarrobo cursor-pointer'
                            : 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-medium bg-alabaster text-ink border border-hairline hover:bg-linen cursor-pointer'
                        }
                      >
                        Transferencia (10% OFF)
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetPayment('mercadopago')}
                        className={
                          payment === 'mercadopago'
                            ? 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-algarrobo text-alabaster border border-algarrobo cursor-pointer leading-tight'
                            : 'py-2.5 px-2.5 rounded-lg text-xs sm:text-sm font-medium bg-alabaster text-ink border border-hairline hover:bg-linen cursor-pointer leading-tight'
                        }
                      >
                        3 Cuotas sin interés
                      </button>
                    </div>
                  )}
                  {!isExterior && (
                    <div className="mt-2 space-y-1.5">
                      {payment === 'mercadopago' && (
                        <p className="text-[11.5px] sm:text-xs text-muted leading-snug">
                          Las 3 cuotas sin interés se abonan mediante un <strong className="font-medium text-ink">link oficial de Mercado Pago</strong> que te enviamos por WhatsApp al confirmar la orden.
                        </p>
                      )}
                      <p
                        data-testid="cart-discount-rule-note"
                        className="text-[11.5px] sm:text-xs text-muted leading-snug"
                      >
                        <strong className="font-medium text-ink">Descuentos no acumulables:</strong> 10% OFF por transferencia o 10% OFF por conjunto (desde 2 obras); se aplica un único beneficio.
                      </p>
                    </div>
                  )}
                </div>

                {/* Datos básicos del comprador */}
                <div
                  id="cart-customer-section"
                  data-testid="cart-customer-section"
                  className="pt-2 border-t border-hairline/70 space-y-2"
                >
                  <span className="text-xs uppercase tracking-[0.14em] text-muted font-semibold block">
                    Tus datos para la orden
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <input
                      type="text"
                      data-testid="cart-customer-name"
                      aria-label="Nombre y apellido"
                      placeholder="Nombre y apellido"
                      value={customer.name}
                      onChange={(e) => {
                        setCustomerError(null);
                        onChangeCustomer({ ...customer, name: e.target.value });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-hairline bg-alabaster text-xs sm:text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:border-algarrobo transition-colors"
                    />
                    <input
                      type="tel"
                      data-testid="cart-customer-phone"
                      aria-label="WhatsApp o teléfono"
                      placeholder="WhatsApp / teléfono"
                      value={customer.phone}
                      onChange={(e) => {
                        setCustomerError(null);
                        onChangeCustomer({ ...customer, phone: e.target.value });
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-hairline bg-alabaster text-xs sm:text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:border-algarrobo transition-colors"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      {isExterior ? (
                        <input
                          type="text"
                          data-testid="cart-customer-province"
                          aria-label="País"
                          placeholder="País"
                          value={customer.province}
                          onChange={(e) => {
                            setCustomerError(null);
                            onChangeCustomer({ ...customer, province: e.target.value });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-hairline bg-alabaster text-xs sm:text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:border-algarrobo transition-colors"
                        />
                      ) : (
                        <select
                          data-testid="cart-customer-province"
                          aria-label="Provincia"
                          value={customer.province}
                          onChange={(e) => {
                            setCustomerError(null);
                            onChangeCustomer({ ...customer, province: e.target.value });
                          }}
                          className={`w-full h-10 px-2.5 rounded-lg border border-hairline bg-alabaster text-xs sm:text-sm focus:outline-none focus:border-algarrobo transition-colors ${
                            customer.province ? 'text-ink' : 'text-muted'
                          }`}
                        >
                          <option value="">Provincia</option>
                          {SHIPPING_DESTINATIONS.filter((d) => d.zone !== 'exterior').map((dest) => (
                            <option key={dest.id} value={dest.label}>
                              {dest.label}
                            </option>
                          ))}
                        </select>
                      )}
                      <input
                        type="text"
                        data-testid="cart-customer-city"
                        aria-label="Localidad o ciudad"
                        placeholder="Localidad"
                        value={customer.city}
                        onChange={(e) => {
                          setCustomerError(null);
                          onChangeCustomer({ ...customer, city: e.target.value });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-hairline bg-alabaster text-xs sm:text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:border-algarrobo transition-colors"
                      />
                    </div>
                  </div>
                  {customerError && (
                    <p
                      role="alert"
                      data-testid="cart-customer-error"
                      className="text-xs font-medium text-red-700 leading-snug"
                    >
                      {customerError}
                    </p>
                  )}
                </div>

                {/* Opción de regalo con dedicatoria escrita a mano */}
                <div className="pt-2 border-t border-hairline/70 space-y-2">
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
                        placeholder="Dedicatoria opcional (máx. 140)"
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
                          : `Beneficio por conjunto (${totalCount} obras): ${setPctLabel}% OFF aplicado (no acumulable con otros descuentos).`}
                      </p>
                    )}
                    <p className="text-muted">
                      Sugerencia de montaje: 6 a 8 cm de separación entre cuadros.
                    </p>
                  </div>
                )}

                {/* Desglose de subtotal y descuentos */}
                <div className="pt-2 border-t border-hairline space-y-1.5 text-sm tabular-nums">
                  {isExterior ? (
                    <>
                      <div className="flex justify-between text-muted">
                        <span>Subtotal (ARS)</span>
                        <span className="font-medium text-ink">{formatARS(subtotal)}</span>
                      </div>
                      {exteriorSetDiscount > 0 && (
                        <div className="flex justify-between text-algarrobo font-semibold">
                          <span>Beneficio por conjunto ({setPctLabel}%)</span>
                          <span>-{formatARS(exteriorSetDiscount)}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-muted">
                        <span>Subtotal</span>
                        <span id="cart-subtotal" className="font-medium text-ink">
                          {formatARS(subtotal)}
                        </span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-algarrobo font-semibold">
                          <span>
                            {appliedDiscountSource === 'conjunto'
                              ? `Beneficio por conjunto (${setPctLabel}%)`
                              : `Descuento Transferencia (${setPctLabel}%)`}
                          </span>
                          <span id="cart-discount">-{formatARS(discount)}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Enlace secundario para coordinar directo */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-2.5 px-4 rounded-full border border-ink/25 bg-alabaster text-ink text-xs sm:text-sm font-semibold hover:bg-linen transition-colors text-center"
                >
                  Coordinar dudas por WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Pie fijo compacto (~96-108px máx.) con Total final, cuotas y botón principal */}
        {cart.length > 0 && (
          <div
            id="cart-footer"
            className="shrink-0 border-t border-hairline bg-alabaster/98 backdrop-blur-md px-5 sm:px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(24,24,22,0.06)] space-y-2.5"
          >
            <div className="flex items-baseline justify-between gap-3 tabular-nums">
              <div className="min-w-0">
                <span className="block text-xs font-medium text-muted leading-tight">
                  {isExterior ? 'Referencia en ARS' : 'Total final'}
                </span>
                {!isExterior && payment === 'mercadopago' ? (
                  <p className="text-[11px] sm:text-xs text-algarrobo font-medium leading-tight mt-0.5 truncate">
                    3 cuotas de {formatARS(installmentAmount)} · link MP por WhatsApp
                  </p>
                ) : !isExterior && discount > 0 ? (
                  <p className="text-[11px] sm:text-xs text-algarrobo font-medium leading-tight mt-0.5 truncate">
                    {appliedDiscountSource === 'conjunto'
                      ? `Incluye Beneficio por conjunto (${setPctLabel}%)`
                      : `Incluye ${setPctLabel}% OFF Transferencia`}
                  </p>
                ) : null}
              </div>
              <span id="cart-total" className="font-serif font-semibold text-2xl text-ink leading-none whitespace-nowrap shrink-0">
                {formatARS(finalDisplayTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirmClick}
              className="w-full h-11 px-4 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors shadow-xs cursor-pointer"
            >
              Continuar / Confirmar pedido
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

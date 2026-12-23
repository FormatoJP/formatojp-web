import { useState } from 'react';
import { FINISH_OPTIONS } from '../data/catalog';
import {
  SHIPPING_DESTINATIONS,
  WORKSHOP_PREP_TIME,
  buildShippingQuoteWhatsAppUrl,
  getShippingDestinationById,
  getShippingSafetyAdvisory,
} from '../data/shipping';
import { calculateOuterDimensions } from '../utils/pricing';
import type { Artwork, FinishId, SizeKey } from '../types';

interface ShippingQuickQuoteProps {
  artwork?: Artwork;
  sizeKey: SizeKey;
  finishId: FinishId;
  compact?: boolean;
}

export function ShippingQuickQuote({
  artwork,
  sizeKey,
  finishId,
  compact = true,
}: ShippingQuickQuoteProps) {
  const [destinationId, setDestinationId] = useState<string>('sgo-capital');
  const [cityDetail, setCityDetail] = useState<string>('');

  const destination = getShippingDestinationById(destinationId);
  const finishObj =
    FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const dims = calculateOuterDimensions(
    sizeKey,
    finishId,
    artwork?.orientation || 'portrait',
  );
  const safetyNote = getShippingSafetyAdvisory(sizeKey, finishId, destination);
  const quoteUrl = buildShippingQuoteWhatsAppUrl({
    artwork,
    sizeKey,
    finishId,
    destination,
    cityDetail,
  });

  const isLocal = destination.zone === 'local';

  return (
    <div
      data-testid="shipping-quick-quote"
      className={`rounded-xl border border-hairline bg-white/85 ${
        compact ? 'p-3.5 space-y-3' : 'p-5 sm:p-6 space-y-4'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-sm font-semibold text-ink">
          Cotizar envío por provincia y medida
        </p>
        <p className="text-sm text-muted tabular-nums">
          {dims.innerLabel}
          <span aria-hidden="true" className="mx-1 text-muted/60">
            ·
          </span>
          <span>{finishObj.name}</span>
        </p>
      </div>

      {/* Selector de provincia + ciudad opcional */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="block">
          <span className="sr-only">Provincia o zona de destino</span>
          <select
            data-testid="shipping-province-select"
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            aria-label="Provincia o zona de destino"
            className="w-full h-11 pl-3 pr-8 rounded-lg border border-hairline bg-alabaster text-[13.5px] sm:text-sm font-medium text-ink focus:outline-none focus:border-algarrobo transition-colors"
          >
            {SHIPPING_DESTINATIONS.map((dest) => (
              <option key={dest.id} value={dest.id}>
                {dest.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">Ciudad o localidad (opcional)</span>
          <input
            type="text"
            data-testid="shipping-city-input"
            value={cityDetail}
            onChange={(e) => setCityDetail(e.target.value)}
            placeholder={
              isLocal
                ? 'Barrio o zona (opcional)'
                : destination.zone === 'exterior'
                  ? 'País y ciudad (ej. Madrid)'
                  : 'Ciudad / localidad (opcional)'
            }
            aria-label="Ciudad o localidad de destino"
            className="w-full h-11 px-3 rounded-lg border border-hairline bg-alabaster text-sm text-ink placeholder:text-muted/80 focus:outline-none focus:border-algarrobo transition-colors"
          />
        </label>
      </div>

      {/* Resumen breve de tiempos */}
      <p
        data-testid="shipping-transit-estimate"
        className="pt-2.5 border-t border-hairline/70 text-sm text-muted leading-snug tabular-nums"
      >
        <span className="font-semibold text-ink">Taller:</span> {WORKSHOP_PREP_TIME}
        <span aria-hidden="true" className="mx-1.5 text-muted/60">
          ·
        </span>
        {isLocal ? (
          <span>Entrega local coordinada en el día</span>
        ) : destination.zone === 'exterior' ? (
          <span>Envío courier internacional según país</span>
        ) : (
          <>
            <span className="font-semibold text-ink">Envío:</span> {destination.transitEstimate}
          </>
        )}
      </p>

      <p className="text-sm text-muted leading-relaxed">
        {destination.dispatchNote}
      </p>

      {safetyNote && (
        <p
          data-testid="shipping-safety-advisory"
          className="text-sm font-medium text-algarrobo bg-linen/70 border border-hairline rounded-lg px-3.5 py-2.5 leading-snug"
        >
          {safetyNote}
        </p>
      )}

      {/* Botón WhatsApp prearmado con obra, medida, terminación y destino */}
      <div className="pt-0.5">
        <a
          href={quoteUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="shipping-whatsapp-quote-btn"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors whitespace-nowrap"
        >
          <span>
            {isLocal
              ? 'Coordinar entrega local por WhatsApp'
              : 'Cotizar envío exacto por WhatsApp'}
          </span>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
    </div>
  );
}

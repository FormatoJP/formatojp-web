import { useState } from 'react';
import {
  buildLargeFormatInteriorWhatsAppUrl,
  isLargeFormatSize,
} from '../data/shipping';
import type { Artwork, FinishId, SizeKey } from '../types';

interface SizeLogisticsNoticeProps {
  artwork: Artwork;
  sizeKey: SizeKey;
  finishId: FinishId;
}

export function SizeLogisticsNotice({
  artwork,
  sizeKey,
  finishId,
}: SizeLogisticsNoticeProps) {
  const [largeFormatScope, setLargeFormatScope] = useState<'sgo' | 'interior'>('sgo');
  const [interiorDestination, setInteriorDestination] = useState<string>('');

  const isLamina = finishId === 'lamina-tubo';
  const isLarge = isLargeFormatSize(sizeKey);

  // Lámina sola en tubo protector (cualquier medida)
  if (isLamina) {
    return (
      <div
        data-testid="cfg-size-logistics-notice"
        data-logistics-mode="lamina"
        className="rounded-xl border border-hairline bg-linen/55 px-4 py-3 text-sm text-muted leading-relaxed"
      >
        <span className="font-semibold text-ink">Cuidado en envío:</span> Fotografía de autor en
        tubo/empaque protector de alta resistencia a todo el país y al exterior, lista para
        enmarcar en destino.
      </div>
    );
  }

  // Formatos chicos y medianos: 20×30, 30×40, 40×60 cm
  if (!isLarge) {
    return (
      <div
        data-testid="cfg-size-logistics-notice"
        data-logistics-mode="standard"
        className="rounded-xl border border-hairline bg-linen/55 px-4 py-3 text-sm text-muted leading-relaxed"
      >
        <span className="font-semibold text-ink">Envío completo a todo el país</span> (cuadro
        armado listo para colgar con vidrio y embalaje reforzado) o retiro en taller (Santiago
        del Estero).
      </div>
    );
  }

  // Formatos grandes: 50×70 y 60×80 cm
  const largeFormatWaUrl = buildLargeFormatInteriorWhatsAppUrl({
    artwork,
    sizeKey,
    finishId,
    destinationText: interiorDestination,
  });

  return (
    <div
      data-testid="cfg-size-logistics-notice"
      data-logistics-mode="large"
      className="rounded-xl border border-hairline bg-linen/65 px-4 py-3.5 space-y-3 text-sm"
    >
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-algarrobo">
          Cuidado de gran formato · Protegemos tu pieza en cada traslado
        </p>

        <div className="space-y-1.5 text-muted leading-relaxed">
          <p>
            <strong className="font-semibold text-ink">Santiago del Estero:</strong> Entrega
            local o retiro en taller listo para colgar (con vidrio incluido).
          </p>
          <p>
            <strong className="font-semibold text-ink">Envíos al resto del país:</strong> Se
            despacha cuadro armado en algarrobo macizo + fotografía + paspartú (sin vidrio
            para evitar roturas en traslado) o cotización por transporte especial a medida.
          </p>
        </div>
      </div>

      {/* Selector rápido de destino para gran formato */}
      <div className="pt-2.5 border-t border-hairline/75 space-y-2.5">
        <div
          role="group"
          aria-label="Destino de entrega para gran formato"
          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-alabaster border border-hairline/80"
        >
          <button
            type="button"
            data-testid="cfg-large-scope-sgo"
            aria-pressed={largeFormatScope === 'sgo'}
            onClick={() => setLargeFormatScope('sgo')}
            className={`py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              largeFormatScope === 'sgo'
                ? 'bg-ink text-alabaster shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Santiago del Estero
          </button>
          <button
            type="button"
            data-testid="cfg-large-scope-interior"
            aria-pressed={largeFormatScope === 'interior'}
            onClick={() => setLargeFormatScope('interior')}
            className={`py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              largeFormatScope === 'interior'
                ? 'bg-ink text-alabaster shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Envío al interior del país
          </button>
        </div>

        {largeFormatScope === 'interior' && (
          <div
            data-testid="cfg-large-interior-box"
            className="space-y-2 pt-0.5"
          >
            <input
              type="text"
              data-testid="cfg-large-destination-input"
              value={interiorDestination}
              onChange={(e) => setInteriorDestination(e.target.value)}
              placeholder="Tu localidad y provincia (ej. Rosario, Santa Fe)"
              aria-label="Localidad y provincia de destino para envío de gran formato"
              className="w-full h-10 px-3 rounded-lg border border-hairline bg-white text-sm text-ink placeholder:text-muted/80 focus:outline-none focus:border-algarrobo transition-colors"
            />
            <a
              href={largeFormatWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="cfg-large-whatsapp-btn"
              className="w-full inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors whitespace-nowrap"
            >
              <span>Coordinar envío de gran formato por WhatsApp</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

import { WORKSHOP_PREP_TIME } from '../data/shipping';

interface ShippingSummaryBlocksProps {
  variant?: 'compact' | 'editorial';
}

const SHIPPING_BY_SIZE_PILLARS = [
  {
    kicker: 'Todo el país · Listo para colgar',
    shortTag: 'Todo el país',
    title: '20×30, 30×40 y 40×60 cm',
    summary:
      'Cuadro completo con vidrio y embalaje rígido a toda Argentina. En Santiago del Estero: entrega local o retiro en taller.',
  },
  {
    kicker: 'Gran formato · Cuidado artesanal',
    shortTag: 'Gran formato',
    title: '50×70 y 60×80 cm',
    summary:
      'En Santiago del Estero: completo con vidrio. Al resto del país: armado en algarrobo con paspartú sin vidrio (evita roturas) o por transporte especial.',
  },
  {
    kicker: 'Internacional',
    shortTag: 'Internacional',
    title: 'Envíos al exterior',
    summary:
      'Lámina de autor en tubo rígido de alta resistencia, lista para enmarcar en destino.',
  },
] as const;

export function ShippingSummaryBlocks({
  variant = 'editorial',
}: ShippingSummaryBlocksProps) {
  if (variant === 'compact') {
    return (
      <div className="space-y-4" data-testid="shipping-summary-compact">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-algarrobo">
            Envíos Nacionales e Internacionales
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Preparación artesanal en taller: {WORKSHOP_PREP_TIME}.
          </p>
        </div>

        <div className="divide-y divide-hairline/80 border-y border-hairline/80">
          {SHIPPING_BY_SIZE_PILLARS.map((item) => (
            <div key={item.title} className="py-3.5 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-ink">{item.title}</p>
                <span className="text-xs text-algarrobo font-semibold shrink-0">
                  {item.shortTag}
                </span>
              </div>
              <p className="text-sm text-muted leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>

        <div
          data-testid="shipping-guarantee-note"
          className="rounded-xl border border-hairline bg-linen/55 px-4 py-3.5 space-y-1"
        >
          <p className="text-sm font-semibold text-ink">
            Garantía de embalaje seguro
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Embalaje rígido con esquineros y doble protección. Si llega con algún daño, enviá una foto dentro de las 48 hs y lo reponemos sin cargo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="shipping-summary-editorial"
      className="rounded-2xl border border-hairline bg-alabaster p-6 sm:p-8 space-y-6"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-sm text-algarrobo font-semibold">
          Desde Santiago del Estero · {WORKSHOP_PREP_TIME} de taller
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink leading-tight tracking-normal text-balance">
          Envíos Nacionales e Internacionales
        </h2>
        <p className="text-[15px] sm:text-base text-muted font-normal leading-relaxed">
          Adaptamos cada embalaje al tamaño del cuadro para que tu obra llegue intacta a destino.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-hairline border-y border-hairline">
        {SHIPPING_BY_SIZE_PILLARS.map((item, idx) => (
          <div
            key={item.title}
            className={`py-5 md:py-6 space-y-2 ${
              idx === 0
                ? 'pt-5 md:pr-6'
                : idx === 1
                  ? 'md:px-6'
                  : 'pb-5 md:pl-6'
            }`}
          >
            <p className="text-sm text-algarrobo font-semibold">{item.kicker}</p>
            <h3 className="font-serif text-xl text-ink font-medium leading-tight tracking-normal">
              {item.title}
            </h3>
            <p className="text-[15px] text-muted font-normal leading-relaxed">
              {item.summary}
            </p>
          </div>
        ))}
      </div>

      <div
        data-testid="shipping-guarantee-editorial"
        className="rounded-xl border border-hairline bg-linen/60 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
      >
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-base font-semibold text-ink">
            Garantía de embalaje seguro
          </p>
          <p className="text-[15px] text-muted font-normal leading-relaxed">
            Embalaje rígido con esquineros y doble protección. Si llega con algún daño, enviá una foto dentro de las 48 hs y lo reponemos sin cargo.
          </p>
        </div>
        <span className="text-sm text-algarrobo font-semibold whitespace-nowrap shrink-0 sm:pt-0.5">
          Reposición garantizada
        </span>
      </div>
    </div>
  );
}

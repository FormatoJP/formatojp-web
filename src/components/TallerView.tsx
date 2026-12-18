import { SIZE_PRICES } from '../data/catalog';
import {
  calculateSimulatorGeometry,
  formatARS,
  getEditionInfoForSize,
} from '../utils/pricing';
import { ShippingSummaryBlocks } from './ShippingSummaryBlocks';
import type { SizeKey } from '../types';

interface TallerViewProps {
  onOpenConfigurator: (artworkId: string, forcedSize?: SizeKey) => void;
}

const TALLER_FORMATS: {
  key: SizeKey;
  title: string;
  sampleArtworkId: string;
  idealFor: string;
  featured?: boolean;
}[] = [
  {
    key: '20x30',
    title: '20 × 30 cm',
    sampleArtworkId: 'aut-02',
    idealFor: 'Pequeños detalles, escritorios, mesas de luz o para regalo.',
  },
  {
    key: '30x40',
    title: '30 × 40 cm',
    sampleArtworkId: 'aut-02',
    idealFor: 'Pasillos, rincones acogedores o ambientes versátiles.',
  },
  {
    key: '40x60',
    title: '40 × 60 cm',
    sampleArtworkId: 'aut-01',
    idealFor: 'Equilibrio perfecto en paredes principales o en díptico.',
  },
  {
    key: '50x70',
    title: '50 × 70 cm',
    sampleArtworkId: 'aut-01',
    idealFor: 'El gran protagonista sobre respaldos de cama o livings.',
  },
  {
    key: '60x80',
    title: '60 × 80 cm',
    sampleArtworkId: 'aut-01',
    idealFor: 'Espacios amplios donde la obra y la veta del algarrobo son protagonistas.',
    featured: true,
  },
];

const FINISH_VARIANTS = [
  {
    name: 'Marco Claro + Paspartú',
    detail: 'Algarrobo natural claro con paspartú blanco y aire museográfico.',
  },
  {
    name: 'Marco Claro sin paspartú',
    detail: 'Algarrobo natural claro a sangre, donde la fotografía ocupa todo el marco.',
  },
  {
    name: 'Marco Oscuro + Paspartú',
    detail: 'Algarrobo con tratamiento oscuro profundo y paspartú blanco para realzar contrastes.',
  },
  {
    name: 'Marco Oscuro sin paspartú',
    detail: 'Algarrobo con tratamiento oscuro profundo a sangre, sin paspartú.',
  },
  {
    name: 'Lámina sola',
    detail: 'Fotografía impresa sin marco ni vidrio, lista para envío protegido en tubo o enmarcado en destino.',
  },
] as const;

export function TallerView({ onOpenConfigurator }: TallerViewProps) {
  return (
    <section id="view-taller" className="view-section bg-[#F5F3EE]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pb-20">
        {/* Encabezado editorial */}
        <header className="max-w-2xl pb-7 sm:pb-9 border-b border-hairline">
          <p className="text-sm font-semibold text-algarrobo mb-2">
            El Taller · Especificaciones y Precios
          </p>
          <h1 className="font-serif text-[32px] sm:text-5xl font-medium leading-tight tracking-normal text-ink text-balance">
            Formatos, Terminaciones y Envíos
          </h1>
          <p className="text-[15px] sm:text-base text-muted font-normal leading-relaxed mt-3">
            Fotografía de autor enmarcada artesanalmente en madera maciza de algarrobo. Todas las obras enmarcadas se entregan listas para colgar.
          </p>
        </header>

        {/* 1. Medidas: formato compacto editorial fiel a la referencia */}
        <div
          data-testid="taller-formats-grid"
          className="mt-7 sm:mt-9 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5"
        >
          {TALLER_FORMATS.map((fmt) => {
            const spec = SIZE_PRICES[fmt.key];
            const geom = calculateSimulatorGeometry(fmt.key, 'algarrobo-paspartu', 520);
            const outerText = `${Math.round(geom.totalWidthCm)} × ${Math.round(geom.totalHeightCm)} cm`;
            const edition = getEditionInfoForSize(fmt.key);

            if (fmt.featured) {
              return (
                <article
                  key={fmt.key}
                  className="p-4 sm:p-5 rounded-2xl bg-ink text-alabaster border border-ink flex flex-col justify-between md:col-span-2"
                >
                  <div>
                    <span className="inline-block text-[11px] font-semibold tracking-[0.12em] uppercase text-amber-200 mb-1">
                      Gran formato
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h2 className="font-serif font-semibold text-[21px] sm:text-[23px] leading-tight tracking-normal text-alabaster">
                        {fmt.title}
                      </h2>
                      <span className="text-xs sm:text-[13px] font-normal text-alabaster/70">
                        (lámina)
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-amber-200/90 font-medium mt-1">
                      {edition.label}
                    </p>

                    <p className="text-xs sm:text-[13px] text-alabaster/75 font-normal tabular-nums mt-1">
                      Final con marco: {outerText}
                    </p>

                    <p className="font-serif text-[23px] sm:text-[25px] font-bold text-amber-200 tabular-nums leading-tight mt-2.5">
                      {formatARS(spec.price)}
                    </p>

                    <p className="text-[13.5px] sm:text-sm text-alabaster/90 mt-2 leading-snug max-w-2xl">
                      <strong className="font-semibold text-white">Ideal para:</strong> {fmt.idealFor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenConfigurator(fmt.sampleArtworkId, fmt.key)}
                    className="mt-4 w-full min-h-[42px] py-2 px-4 rounded-full bg-alabaster text-ink text-[13.5px] sm:text-sm font-semibold hover:bg-amber-100 active:scale-[0.99] transition-all inline-flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  >
                    Probar {fmt.title} en simulador
                  </button>
                </article>
              );
            }

            return (
              <article
                key={fmt.key}
                className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F4] border border-[#E3DDD2] flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h2 className="font-serif font-semibold text-[21px] sm:text-[23px] leading-tight tracking-normal text-ink">
                      {fmt.title}
                    </h2>
                    <span className="text-xs sm:text-[13px] font-normal text-muted">
                      (lámina)
                    </span>
                  </div>

                  <p
                    className={`text-xs sm:text-[13px] mt-1 ${
                      edition.isLimited
                        ? 'text-algarrobo font-semibold'
                        : 'text-muted font-normal'
                    }`}
                  >
                    {edition.label}
                  </p>

                  <p className="text-xs sm:text-[13px] text-muted font-normal tabular-nums mt-1">
                    Final con marco: {outerText}
                  </p>

                  <p className="font-serif text-[23px] sm:text-[25px] font-bold text-ink tabular-nums leading-tight mt-2.5">
                    {formatARS(spec.price)}
                  </p>

                  <p className="text-[13.5px] sm:text-sm text-muted mt-2 leading-snug">
                    <strong className="font-semibold text-ink">Ideal para:</strong> {fmt.idealFor}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenConfigurator(fmt.sampleArtworkId, fmt.key)}
                  className="mt-4 w-full min-h-[42px] py-2 px-4 rounded-full bg-[#F3EFE8] border border-[#DDD6C9] text-ink text-[13.5px] sm:text-sm font-semibold hover:bg-ink hover:text-alabaster hover:border-ink active:scale-[0.99] transition-all inline-flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-algarrobo"
                >
                  Probar {fmt.title} en simulador
                </button>
              </article>
            );
          })}
        </div>

        {/* 2. Bloque único de Condiciones de Pago debajo de las medidas */}
        <div
          data-testid="taller-payment-terms"
          className="mt-6 sm:mt-8 p-6 sm:p-7 rounded-2xl border border-hairline bg-linen/75 space-y-2"
        >
          <p className="text-sm font-semibold text-algarrobo">Condiciones de Pago</p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink leading-snug tracking-normal text-balance">
            3 Cuotas sin interés · 10% OFF Transferencia o Efectivo
          </h2>
          <p className="text-[15px] sm:text-base text-muted font-normal leading-relaxed max-w-3xl">
            Podés abonar en 3 cuotas sin interés con tarjetas bancarias vía Mercado Pago, o aprovechar el 10% de descuento automático por transferencia o efectivo al confirmar tu carrito.
          </p>
        </div>

        {/* 3. Variantes de Terminación */}
        <div className="mt-6 sm:mt-8 p-6 sm:p-7 rounded-2xl border border-hairline bg-alabaster">
          <h2 className="font-serif font-medium text-2xl sm:text-[26px] leading-tight tracking-normal text-ink">
            Variantes de Terminación
          </h2>
          <dl className="mt-4 divide-y divide-hairline/80">
            {FINISH_VARIANTS.map((variant) => (
              <div key={variant.name} className="py-3.5 first:pt-1 last:pb-0 space-y-1">
                <dt className="text-[15px] sm:text-base font-semibold text-ink">
                  {variant.name}
                </dt>
                <dd className="text-[15px] text-muted font-normal leading-relaxed">
                  {variant.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3b. Certificado de Origen y Cuidado del Algarrobo */}
        <div
          data-testid="taller-origin-certificate"
          className="mt-6 sm:mt-8 p-6 sm:p-7 rounded-2xl border border-hairline bg-linen/65 space-y-2.5"
        >
          <p className="text-sm font-semibold text-algarrobo">
            Autenticidad y Conservación
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink leading-snug tracking-normal">
            Certificado de origen firmado y cuidado del algarrobo
          </h2>
          <p className="text-[15px] sm:text-base text-muted font-normal leading-relaxed max-w-3xl">
            Cada cuadro se entrega con certificado de origen firmado al dorso por José Pavoni —con título de la obra, paraje, coordenadas GPS exactas de la toma y detalle del algarrobo— junto con una tarjeta impresa de cuidado de la madera maciza.
          </p>
        </div>

        {/* 4. Envíos Nacionales e Internacionales */}
        <div id="envios-taller" className="mt-6 sm:mt-8">
          <ShippingSummaryBlocks variant="editorial" />
        </div>

        {/* Bloque para Arquitectos, Interioristas y Espacios Profesionales */}
        <div className="mt-6 sm:mt-8 p-6 sm:p-8 rounded-2xl bg-ink text-alabaster border border-ink flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-sm text-amber-200 font-semibold">
              Arquitectura · Interiorismo · Hotelería y Gastronomía
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-normal text-white text-balance">
              Proyectos de curaduría para espacios profesionales
            </h2>
            <p className="text-[15px] sm:text-base text-alabaster/90 font-normal leading-relaxed">
              Armamos series coordinadas, dípticos y trípticos en algarrobo macizo pensados para estudios, consultorios, oficinas, hoteles y locales gastronómicos.
            </p>
          </div>
          <a
            href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20te%20escribo%20para%20consultar%20por%20un%20proyecto%20de%20cuadros%20para%20un%20espacio%20profesional%20o%20estudio."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto shrink-0 min-h-[48px] px-6 py-3 rounded-full bg-alabaster text-ink text-[15px] font-semibold hover:bg-amber-200 transition-colors inline-flex items-center justify-center whitespace-nowrap"
          >
            Solicitar presupuesto a medida
          </a>
        </div>
      </div>
    </section>
  );
}

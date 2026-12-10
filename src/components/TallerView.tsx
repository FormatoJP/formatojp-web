import { SIZE_PRICES } from '../data/catalog';
import { WORKSHOP_GALLERY_ITEMS } from '../data/editorialAssets';
import { calculateSimulatorGeometry, formatARS } from '../utils/pricing';
import type { SizeKey } from '../types';

interface TallerViewProps {
  onOpenConfigurator: (artworkId: string, forcedSize?: SizeKey) => void;
}

const TALLER_FORMATS: {
  num: string;
  key: SizeKey;
  title: string;
  sampleArtworkId: string;
  desc: string;
  featured?: boolean;
}[] = [
  {
    num: 'Formato 01',
    key: '20x30',
    title: '20 × 30 cm',
    sampleArtworkId: 'aut-02',
    desc: 'Pequeños detalles, escritorios, mesas de luz o para hacer un regalo significativo con fotografía de autor.',
  },
  {
    num: 'Formato 02',
    key: '30x40',
    title: '30 × 40 cm',
    sampleArtworkId: 'aut-02',
    desc: 'Espacios versátiles, pasillos o rincones acogedores donde buscás aportar personalidad sin sobrecargar la pared.',
  },
  {
    num: 'Formato 03',
    key: '40x60',
    title: '40 × 60 cm',
    sampleArtworkId: 'aut-01',
    desc: 'Equilibrio perfecto en paredes principales o en díptico, aportando presencia visual y profundidad a la estancia.',
  },
  {
    num: 'Formato 04',
    key: '50x70',
    title: '50 × 70 cm',
    sampleArtworkId: 'aut-01',
    desc: 'El gran protagonista del ambiente. Diseñado para lucirse sobre respaldos de cama o livings de 1,80 a 2,20 m.',
  },
  {
    num: 'Formato 05 · Edición Especial',
    key: '60x80',
    title: '60 × 80 cm',
    sampleArtworkId: 'aut-01',
    desc: 'Para amantes de la fotografía de autor y coleccionistas. Una pieza imponente que destaca toda la nobleza de la veta del algarrobo en su máxima expresión visual. Incluye certificado de autenticidad firmado en tiradas limitadas.',
    featured: true,
  },
];

export function TallerView({ onOpenConfigurator }: TallerViewProps) {
  return (
    <section id="view-taller" className="view-section">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-24 pb-12 sm:pb-16">
        <div className="max-w-2xl pb-10 border-b border-hairline">
          <p className="text-xs uppercase tracking-[0.24em] text-algarrobo font-medium mb-2">
            Especificaciones &amp; Precios
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-ink">Medidas y Formatos</h1>
          <p className="text-sm sm:text-base text-muted font-light mt-3">
            Colección de fotografía de autor enmarcada artesanalmente en madera maciza de algarrobo. Todas las obras enmarcadas se entregan listas para colgar.
          </p>
        </div>

        {/* Tabla limpia de 5 medidas con precio de lista, 10% OFF y medida final exterior */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TALLER_FORMATS.map((fmt) => {
            const spec = SIZE_PRICES[fmt.key];
            const geom = calculateSimulatorGeometry(fmt.key, 'algarrobo-paspartu', 520);
            const outerText = `${Math.round(geom.totalWidthCm)} × ${Math.round(geom.totalHeightCm)} cm`;

            if (fmt.featured) {
              return (
                <div
                  key={fmt.key}
                  className="p-6 rounded-2xl bg-ink text-alabaster border border-ink flex flex-col justify-between md:col-span-2 lg:col-span-2"
                >
                  <div>
                    <span className="text-xs uppercase tracking-widest text-amber-300">{fmt.num}</span>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
                      <h3 className="font-serif text-3xl">{fmt.title}</h3>
                      <span className="text-[11px] text-alabaster/70 font-mono">
                        Cuadro final: {outerText} · Moldura {geom.frameThicknessMm} mm
                      </span>
                    </div>
                    <p className="text-xl font-medium text-amber-200 tabular-nums mt-2">
                      {formatARS(spec.price)}
                    </p>
                    <p className="text-xs text-alabaster/75 tabular-nums mt-0.5">
                      Transferencia (10% OFF):{' '}
                      <span className="font-medium text-alabaster">
                        {formatARS(spec.transferPrice)}
                      </span>
                    </p>
                    <p className="text-xs text-alabaster/80 mt-3 leading-relaxed max-w-xl">
                      <strong>Ideal para:</strong> {fmt.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenConfigurator(fmt.sampleArtworkId, fmt.key)}
                    className="mt-6 sm:w-max px-6 py-2.5 rounded-full bg-alabaster text-ink text-xs font-medium hover:bg-amber-100 transition-colors"
                  >
                    Probar {fmt.title} en pared
                  </button>
                </div>
              );
            }

            return (
              <div
                key={fmt.key}
                className="p-6 rounded-2xl bg-linen/60 border border-hairline flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs uppercase tracking-widest text-muted">{fmt.num}</span>
                  <h3 className="font-serif text-3xl text-ink mt-1">{fmt.title}</h3>
                  <p className="text-[11px] text-muted font-mono mt-0.5">
                    Cuadro final con marco: {outerText}
                  </p>
                  <p className="text-xl font-medium text-algarrobo tabular-nums mt-2.5">
                    {formatARS(spec.price)}
                  </p>
                  <p className="text-xs text-muted tabular-nums mt-0.5">
                    Transferencia (10% OFF):{' '}
                    <span className="font-medium text-ink">{formatARS(spec.transferPrice)}</span>
                  </p>
                  <p className="text-xs text-muted mt-3 leading-relaxed">
                    <strong>Ideal para:</strong> {fmt.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenConfigurator(fmt.sampleArtworkId, fmt.key)}
                  className="mt-6 w-full py-2.5 rounded-full border border-ink/25 text-xs font-medium hover:bg-ink hover:text-alabaster transition-colors"
                >
                  Probar {fmt.title} en simulador
                </button>
              </div>
            );
          })}
        </div>

        {/* Galería Visual de Oficio: Madera Maciza de Algarrobo y Terminación de Taller */}
        <div
          id="taller-wood-gallery"
          data-testid="taller-wood-gallery"
          className="mt-16 pt-12 border-t border-hairline"
        >
          <div className="max-w-2xl mb-8">
            <p className="text-xs uppercase tracking-[0.24em] text-algarrobo font-medium mb-2">
              Prueba de Oficio
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-ink">
              Algarrobo macizo, encuentro a 45° y dorso sellado.
            </h2>
            <p className="text-sm text-muted font-light mt-2 leading-relaxed">
              Así se ve de cerca la veta natural de nuestra madera, la diferencia entre Algarrobo Natural y Oscuro, y la terminación trasera lista para colgar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKSHOP_GALLERY_ITEMS.map((item) => (
              <figure
                key={item.id}
                className="rounded-2xl overflow-hidden border border-hairline bg-alabaster flex flex-col"
              >
                <div className="aspect-[4/3] bg-linen overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <figcaption className="p-4 flex-1 flex flex-col">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-algarrobo font-medium">
                    {item.tag}
                  </span>
                  <h3 className="font-serif text-xl text-ink mt-1 leading-snug">{item.title}</h3>
                  <p className="text-xs text-muted font-light leading-relaxed mt-1.5">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Terminaciones y Logística */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 rounded-2xl border border-hairline bg-alabaster">
            <h3 className="font-serif text-2xl text-ink mb-3">Variantes de Terminación</h3>
            <ul className="space-y-3 text-xs sm:text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-algarrobo mt-1.5 shrink-0" />
                <span>
                  <strong className="text-ink">Algarrobo Natural + Paspartú Blanco:</strong> El clásico de estudio con aire museográfico libre de ácido.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-algarrobo mt-1.5 shrink-0" />
                <span>
                  <strong className="text-ink">Algarrobo Natural Sin Paspartú:</strong> La fotografía ocupa todo el marco para un impacto contemporáneo (-5%).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-algarroboDark mt-1.5 shrink-0" />
                <span>
                  <strong className="text-ink">Algarrobo Oscuro + Paspartú:</strong> Tratamiento profundo que realza contrastes y luces (+$6.000).
                </span>
              </li>
            </ul>
          </div>

          <div className="p-7 rounded-2xl border border-hairline bg-alabaster">
            <h3 className="font-serif text-2xl text-ink mb-3">Envíos Nacionales e Internacionales</h3>
            <ul className="space-y-3 text-xs sm:text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-ink mt-1.5 shrink-0" />
                <span>
                  <strong className="text-ink">Toda Argentina:</strong> Cuadros terminados con embalaje rígido anti-impacto, protección de esquinas y garantía de taller ante rotura en traslado. Plazo: 5 a 7 días hábiles.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-ink mt-1.5 shrink-0" />
                <span>
                  <strong className="text-ink">Envíos al Exterior:</strong> Fotografía sin marco en empaque protector de alta resistencia (-35% sobre cuadro armado) para enmarcar en destino sin riesgo de rotura de vidrio.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Condiciones de Pago */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 p-6 rounded-2xl border border-hairline bg-linen/50">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-algarrobo font-medium">Financiación</p>
            <p className="text-sm font-medium text-ink mt-1">3 Cuotas sin interés</p>
            <p className="text-xs text-muted mt-0.5">Con tarjetas bancarias vía Mercado Pago.</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-algarrobo font-medium">Contado / Banco</p>
            <p className="text-sm font-medium text-ink mt-1">10% OFF Transferencia o Efectivo</p>
            <p className="text-xs text-muted mt-0.5">Se aplica automáticamente al confirmar tu carrito.</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-algarrobo font-medium">Comprobantes</p>
            <p className="text-sm font-medium text-ink mt-1">Facturación A y B</p>
            <p className="text-xs text-muted mt-0.5">Ideal para estudios, empresas e instituciones.</p>
          </div>
        </div>

        {/* Bloque para Arquitectos, Interioristas y Espacios Profesionales */}
        <div className="mt-8 p-7 sm:p-9 rounded-2xl bg-ink text-alabaster border border-ink flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] uppercase tracking-[0.22em] text-amber-200 font-medium">
              Arquitectura · Interiorismo · Hotelería y Gastronomía
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white">
              Proyectos de curaduría para espacios profesionales
            </h3>
            <p className="text-xs sm:text-sm text-alabaster/80 font-light leading-relaxed">
              Armamos series coordinadas, dípticos y trípticos en algarrobo macizo pensados para estudios, consultorios, oficinas, hoteles y locales gastronómicos que buscan identidad territorial real con calidad de galería.
            </p>
          </div>
          <a
            href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20te%20escribo%20para%20consultar%20por%20un%20proyecto%20de%20cuadros%20para%20un%20espacio%20profesional%20o%20estudio."
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-6 py-3 rounded-full bg-alabaster text-ink text-xs font-medium hover:bg-amber-200 transition-colors text-center"
          >
            Solicitar presupuesto a medida
          </a>
        </div>
      </div>
    </section>
  );
}

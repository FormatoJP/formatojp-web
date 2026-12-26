import {
  AUTOCTONO_PORTAL_IMAGE_URL,
  FAQS,
  FEATURED_ARTWORKS,
  HERO_FALLBACK_URL,
} from '../data/catalog';
import { EDITORIAL_ASSETS, resolveArtworkImageUrl } from '../data/editorialAssets';
import { CraftLayerShowcase } from './CraftLayerShowcase';
import { getArtworkCardPricingMeta } from '../utils/pricing';
import type { TabKey } from '../types';

interface HomeViewProps {
  cardSlides: Record<string, number>;
  onSetCardSlide: (artworkId: string, slideIdx: number) => void;
  onSwitchTab: (tab: TabKey) => void;
  onOpenConfigurator: (artworkId: string) => void;
}

export function HomeView({
  cardSlides,
  onSetCardSlide,
  onSwitchTab,
  onOpenConfigurator,
}: HomeViewProps) {
  return (
    <section id="view-inicio" className="view-section">
      {/* Hero Full-Bleed con obras 100% despejadas y banda editorial oscura continua */}
      <div className="group relative w-full pt-16 overflow-hidden bg-[#141413]">
        {/* Contenedor de imagen despejada debajo del header fijo */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[58vh] lg:min-h-[420px] lg:max-h-[580px] overflow-hidden bg-[#141413]">
          <picture className="block w-full h-full">
            <source srcSet={EDITORIAL_ASSETS.heroPortadaWebp} type="image/webp" />
            <img
              src={EDITORIAL_ASSETS.heroPortadaJpg}
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
              alt="Interior luminoso transformado con cuadros de fotografía de autor enmarcados en madera de algarrobo"
              className="w-full h-full object-cover object-[50%_26%] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.02]"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = HERO_FALLBACK_URL;
              }}
            />
          </picture>
          {/* Desvanecimiento corto solo en el borde inferior (piso/alfombra) sin invadir los cuadros */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 sm:h-20 bg-gradient-to-t from-[#141413] via-[#141413]/55 to-transparent pointer-events-none"
          />
        </div>

        {/* Titular editorial y acciones principales debajo de la imagen (cero superposición sobre las obras) */}
        <div className="relative z-10 w-full bg-[#141413] px-5 sm:px-8 lg:px-12 pt-4 pb-7 md:pt-6 md:pb-10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-5 md:gap-10">
            <div className="max-w-2xl space-y-2.5 sm:space-y-3 text-left">
              <h1 className="font-serif font-medium text-[30px] sm:text-4xl md:text-[2.95rem] lg:text-[3.4rem] leading-[1.14] tracking-normal text-[#F7F4EF] text-balance">
                Del monte adentro
                <br />
                y la ciudad viva
                <br />
                <span className="italic font-medium text-[#F3E3CE]">
                  a tu pared.
                </span>
              </h1>
              <p className="text-[14.5px] sm:text-[15px] md:text-base text-[#F7F4EF]/85 font-normal leading-relaxed max-w-xl">
                Fotografía documental que captura lo cotidiano y lo inaccesible de nuestra tierra. Cuadros de autor terminados a mano en algarrobo nativo del monte.
              </p>
            </div>

            <div className="flex flex-col items-stretch sm:items-center md:items-stretch gap-2.5 w-full sm:w-auto md:min-w-[240px] shrink-0">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('seleccion-curada')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="w-full min-h-[48px] px-7 py-3.5 rounded-full bg-[#F7F4EF] text-[#141413] text-sm sm:text-[15px] font-semibold hover:bg-[#F3E3CE] transition-colors shadow-lg inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Explorar colecciones</span>
                <span aria-hidden="true">&darr;</span>
              </button>

              <button
                type="button"
                data-testid="hero-wall-builder-cta"
                onClick={() => onSwitchTab('arma-tu-pared')}
                className="w-full min-h-[42px] px-6 py-2.5 rounded-full bg-[#141413]/55 backdrop-blur-sm border border-[#F7F4EF]/45 text-[#F7F4EF] text-sm font-medium hover:bg-[#F7F4EF]/15 hover:border-[#F7F4EF]/75 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>Armá tu pared</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Manifiesto Territorial (3 pilares editoriales en fondo oscuro #141413) */}
      <div className="border-y border-white/10 bg-[#141413] text-[#F7F4EF]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-4 md:py-5">
          <div className="grid grid-cols-1 md:grid-cols-3 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="flex items-start sm:items-center gap-3 pb-3.5 md:py-0 md:px-4 md:justify-center">
              <svg
                className="w-5 h-5 text-[#C89D72] shrink-0 mt-0.5 sm:mt-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6zM7.5 7.5h9v9h-9v-9z"
                />
              </svg>
              <div className="min-w-0">
                <p className="text-[14.5px] sm:text-[15px] font-semibold text-[#F7F4EF] leading-snug">
                  Algarrobo nativo
                </p>
                <p className="text-xs sm:text-sm text-[#F7F4EF]/70 leading-snug mt-0.5">
                  Madera noble del monte santiagueño
                </p>
              </div>
            </div>

            <div className="flex items-start sm:items-center gap-3 py-3.5 md:py-0 md:px-4 md:justify-center">
              <svg
                className="w-5 h-5 text-[#C89D72] shrink-0 mt-0.5 sm:mt-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                />
              </svg>
              <div className="min-w-0">
                <p className="text-[14.5px] sm:text-[15px] font-semibold text-[#F7F4EF] leading-snug">
                  Listos para colgar
                </p>
                <p className="text-xs sm:text-sm text-[#F7F4EF]/70 leading-snug mt-0.5">
                  Sellado artesanal
                </p>
              </div>
            </div>

            <div className="flex items-start sm:items-center gap-3 pt-3.5 md:py-0 md:px-4 md:justify-center">
              <svg
                className="w-5 h-5 text-[#C89D72] shrink-0 mt-0.5 sm:mt-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
                />
              </svg>
              <div className="min-w-0">
                <p className="text-[14.5px] sm:text-[15px] font-semibold text-[#F7F4EF] leading-snug">
                  Envío asegurado a todo el país
                </p>
                <p className="text-xs sm:text-sm text-[#F7F4EF]/70 leading-snug mt-0.5">
                  Embalaje rígido de taller
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SELECCIÓN CURADA (SOLO 4 OBRAS DESTACADAS) */}
      <div id="seleccion-curada" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm uppercase tracking-[0.16em] text-muted font-medium mb-2">Obras Destacadas</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-normal text-ink">
              Selección Curada
            </h2>
          </div>
        </div>

        {/* Grilla estricta de 4 obras (2 columnas en móvil) */}
        <div
          id="home-featured-grid"
          data-testid="home-featured-grid"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8"
        >
          {FEATURED_ARTWORKS.map((art) => {
            const mockupImgUrl = resolveArtworkImageUrl(art.image || art.images[0]);
            const pureImgUrl = resolveArtworkImageUrl(
              art.pureImage || art.images[1] || mockupImgUrl,
            );
            const showPurePhoto = (cardSlides[art.id] || 0) === 1;
            const isTopTenMockup = (art.seriesIndex ?? 99) < 10;
            const pricingMeta = getArtworkCardPricingMeta(art);

            return (
              <article
                key={art.id}
                data-testid={`artwork-card-${art.id}`}
                role="button"
                tabIndex={0}
                aria-label={`Ver obra y medidas de ${art.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenConfigurator(art.id);
                  }
                }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  onOpenConfigurator(art.id);
                }}
                className="group flex flex-col h-full bg-alabaster rounded-xl border border-hairline/90 overflow-hidden hover:border-algarrobo/45 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-algarrobo/50"
              >
                <div className="relative aspect-[4/5] bg-[#F3F1EC] overflow-hidden select-none shrink-0">
                  <img
                    src={showPurePhoto ? pureImgUrl : mockupImgUrl}
                    width={600}
                    height={750}
                    alt={`${art.title} — ${showPurePhoto ? 'Fotografía original' : 'Vista en ambiente'}`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = showPurePhoto
                        ? mockupImgUrl
                        : `https://placehold.co/600x750/EFECE6/181816?text=${encodeURIComponent(art.title)}`;
                    }}
                    className={`w-full h-full select-none transition-all duration-500 ease-out ${
                      showPurePhoto
                        ? 'object-contain bg-[#F3F1EC] p-2.5 sm:p-3'
                        : isTopTenMockup
                        ? 'object-cover scale-[1.06] group-hover:scale-[1.08]'
                        : 'object-cover group-hover:scale-[1.02]'
                    }`}
                  />

                  <button
                    type="button"
                    data-testid={`card-toggle-photo-${art.id}`}
                    aria-pressed={showPurePhoto}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onSetCardSlide(art.id, showPurePhoto ? 0 : 1);
                    }}
                    aria-label={`Ver ${showPurePhoto ? 'en pared' : 'fotografía original'} de ${art.title}`}
                    className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#181816]/45 backdrop-blur-sm border border-white/15 text-white/90 text-[10.5px] font-normal leading-none hover:bg-[#181816]/65 active:scale-95 transition-all cursor-pointer after:content-[''] after:absolute after:-inset-2"
                  >
                    <span>{showPurePhoto ? 'En pared' : 'Ver foto'}</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-1.5 p-3 sm:p-4">
                  <h3 className="font-serif font-medium text-[15px] sm:text-[17px] md:text-xl text-ink leading-snug md:leading-tight tracking-normal line-clamp-2 group-hover:text-algarrobo transition-colors">
                    {art.title}
                  </h3>

                  <p
                    data-testid={`card-price-summary-${art.id}`}
                    className="text-[11px] sm:text-xs font-sans text-muted leading-snug tabular-nums line-clamp-2"
                  >
                    Desde {pricingMeta.formattedMinPrice} · 3 cuotas sin interés (link MP)
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Encabezado y Portales Editoriales a las Colecciones Completas */}
        <div className="mt-16 sm:mt-20">
          <div className="mb-8 sm:mb-10">
            <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-muted font-medium mb-2">
              Explorar por serie
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-normal text-ink">
              Colecciones
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Portal Autóctono (fotografía real de la serie) */}
            <button
              type="button"
              onClick={() => onSwitchTab('autoctono')}
              className="group cursor-pointer relative w-full min-w-0 rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-ink flex flex-col justify-between p-5 sm:p-7 md:p-9 border border-hairline text-left"
            >
              <img
                src={AUTOCTONO_PORTAL_IMAGE_URL}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                alt="Colección Autóctono — Fotografía real del monte santiagueño"
                className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = 'https://placehold.co/800x500/26231F/F7F6F2?text=AUTOCTONO';
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.08)_34%,rgba(0,0,0,0.48)_62%,rgba(0,0,0,0.9)_100%)]" />
              <div className="relative z-10 w-full">
                <span className="inline-block text-[11px] sm:text-xs md:text-sm uppercase tracking-wider md:tracking-[0.16em] text-amber-200 font-semibold whitespace-nowrap drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                  Fotografía Rural
                </span>
              </div>
              <div className="relative z-10 w-full text-alabaster mt-auto pt-6 sm:pt-8 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                <h3 className="font-serif text-[26px] sm:text-[28px] md:text-4xl font-medium leading-tight tracking-normal mb-1.5 md:mb-2">
                  Autóctono
                </h3>
                <p className="text-sm md:text-base text-alabaster/95 font-normal max-w-md leading-relaxed">
                  Desde el monte adentro, para conectar con todos los sentidos. Luz rasante, raíces y serenidad dura.
                </p>
              </div>
            </button>

            {/* Portal Ciudad Secreta */}
            <button
              type="button"
              onClick={() => onSwitchTab('ciudad-secreta')}
              className="group cursor-pointer relative w-full min-w-0 rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-ink flex flex-col justify-between p-5 sm:p-7 md:p-9 border border-hairline text-left"
            >
              <img
                src={EDITORIAL_ASSETS.ciudadSecretaPortal}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                alt="Colección Ciudad Secreta — Silueta cruzando el Puente Carretero al atardecer en Santiago del Estero"
                className="absolute inset-0 w-full h-full object-cover object-bottom opacity-90 group-hover:scale-105 transition-transform duration-700"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = 'https://placehold.co/800x500/181816/F7F6F2?text=CIUDAD+SECRETA';
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.08)_34%,rgba(0,0,0,0.52)_62%,rgba(0,0,0,0.92)_100%)]" />
              <div className="relative z-10 w-full">
                <span className="inline-block text-[11px] sm:text-xs md:text-sm uppercase tracking-wider md:tracking-[0.16em] text-amber-200 font-semibold whitespace-nowrap drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                  Fotografía Urbana
                </span>
              </div>
              <div className="relative z-10 w-full text-alabaster mt-auto pt-6 sm:pt-8 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
                <h3 className="font-serif text-[26px] sm:text-[28px] md:text-4xl font-medium leading-tight tracking-normal mb-1.5 md:mb-2">
                  Ciudad Secreta
                </h3>
                <p className="text-sm md:text-base text-alabaster/95 font-normal max-w-md leading-relaxed">
                  Entre las calles, la gente y la ciudad que avanza con su ritmo. Incluye Catedral Basílica (serie Plaza Libertad).
                </p>
              </div>
            </button>
          </div>

          {/* Acceso destacado al Simulador Multi-Cuadro "Armá tu pared" */}
          <div className="mt-10 sm:mt-12 rounded-2xl border border-hairline bg-linen/70 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-algarrobo font-semibold">
                Simulador a Escala Real
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink leading-tight text-balance">
                Armá tu pared antes de encargar
              </h3>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Probá tus cuadros a escala real con referencia de mueble, combiná duplas, trípticos o composiciones libres con nuestros marcos en algarrobo y llevá todo junto con 10% OFF desde 2 cuadros.
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-muted pt-0.5">
                <span>Escala real en cm</span>
                <span aria-hidden="true">·</span>
                <span>Referencia de sillón, cama o escritorio</span>
                <span aria-hidden="true">·</span>
                <span>10% OFF en conjunto</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
              <button
                type="button"
                data-testid="home-wall-builder-cta"
                onClick={() => onSwitchTab('arma-tu-pared')}
                className="min-h-[48px] px-7 py-3 rounded-full bg-ink text-alabaster hover:bg-algarrobo text-sm sm:text-[15px] font-semibold transition-colors shadow-sm inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Armá tu pared</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN INTERACTIVA: ASÍ ESTÁ HECHO FORMATO JP (5 CAPAS) */}
      <div id="proceso-materiales" className="scroll-mt-20 border-t border-hairline bg-linen/50 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm uppercase tracking-[0.16em] text-algarrobo font-semibold mb-2">
              Así está hecho Formato JP
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-normal text-ink mb-3">
              Cada cuadro, una pieza de naturaleza.
            </h2>
            <p className="text-base text-muted font-normal leading-relaxed">
              Materiales nobles de conservación ensamblados artesanalmente para perdurar en el tiempo. Seleccioná cada capa para conocer su función.
            </p>
          </div>

          <CraftLayerShowcase />
        </div>
      </div>

      {/* MÓDULO 4: TESTIMONIOS */}
      <div id="testimonios" className="border-t border-hairline bg-alabaster py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-normal text-ink">
              Lo que dicen quienes ya tienen su Formato JP
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                quote:
                  'El cuadro llegó impecable y la madera es hermosa. Se nota el trabajo artesanal.',
                author: 'Laura G.',
                city: 'Buenos Aires',
                artwork: FEATURED_ARTWORKS[0],
              },
              {
                quote:
                  'Compré un tríptico para el living y quedó exactamente como lo imaginaba. La simulación por WhatsApp fue clave.',
                author: 'Martín R.',
                city: 'Córdoba',
                artwork: FEATURED_ARTWORKS[1],
              },
              {
                quote:
                  'Trabajamos con Formato JP para nuestro hotel. La calidad y el trato directo marcaron la diferencia.',
                author: 'Estudio Arq. Norte',
                city: 'Santiago del Estero',
                artwork: FEATURED_ARTWORKS[2],
              },
            ].map((item) => (
              <figure
                key={item.author}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-hairline bg-linen/50 p-5 sm:p-6"
              >
                <blockquote className="text-[15px] sm:text-base text-ink leading-relaxed font-normal">
                  “{item.quote}”
                </blockquote>

                <figcaption className="flex items-center gap-3.5 pt-4 border-t border-hairline/80">
                  {item.artwork && (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-linen border border-hairline shrink-0">
                      <img
                        src={resolveArtworkImageUrl(item.artwork.image || item.artwork.images[0])}
                        width={128}
                        height={128}
                        alt={`${item.artwork.title} — fotografía documental de ${item.artwork.location}, enmarcada a mano en algarrobo por Formato JP`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink leading-snug">
                      {item.author}
                    </p>
                    <p className="text-xs sm:text-sm text-muted leading-snug">
                      {item.city}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* ASESORAMIENTO DE PARED SIN CARGO (PUENTE DE CONVERSIÓN DIRECTO) */}
      <div id="asesoramiento-pared" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="rounded-3xl bg-ink text-alabaster overflow-hidden border border-white/10 p-7 sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm uppercase tracking-[0.16em] text-amber-200 font-semibold">
                Curaduría de Espacios · Trato Directo de Taller
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[40px] leading-tight tracking-normal font-medium text-white">
                ¿Dudas con la medida o con cómo queda en tu pared?
              </h2>
              <p className="text-base text-alabaster/90 font-normal leading-relaxed max-w-xl">
                Mandame una foto de tu ambiente por WhatsApp (living, dormitorio, estudio profesional o local) con el ancho aproximado del muro. Te devuelvo una simulación real con tus obras elegidas y la escala recomendada antes de encargar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-sm">
                <div className="p-4 rounded-xl bg-white/[0.06] border border-white/15">
                  <span className="text-amber-200 font-semibold text-sm block mb-1">01. Foto</span>
                  <p className="text-alabaster/90 font-normal leading-relaxed">Sacás una foto de frente a la pared con luz natural.</p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.06] border border-white/15">
                  <span className="text-amber-200 font-semibold text-sm block mb-1">02. Medida</span>
                  <p className="text-alabaster/90 font-normal leading-relaxed">Me pasás el ancho aproximado del muro o sillón.</p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.06] border border-white/15">
                  <span className="text-amber-200 font-semibold text-sm block mb-1">03. Montaje</span>
                  <p className="text-alabaster/90 font-normal leading-relaxed">Recibís tu propuesta visual real sin compromiso.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-center gap-3.5 lg:border-l lg:border-white/15 lg:pl-10">
              <p className="text-sm text-alabaster/85 lg:text-right font-normal leading-relaxed">
                Atención directa desde el taller en Santiago del Estero. También armamos series coordinadas para estudios de arquitectura, hoteles y gastronomía.
              </p>
              <a
                href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20quiero%20aprovechar%20el%20asesoramiento%20de%20pared%20sin%20cargo.%20Te%20env%C3%ADo%20una%20foto%20de%20mi%20ambiente%20para%20ver%20qu%C3%A9%20obra%20y%20medida%20quedan%20mejor."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-full bg-[#F7F4EF] text-[#141413] text-sm sm:text-[15px] font-semibold hover:bg-[#F3E3CE] transition-colors inline-flex items-center justify-center gap-2 shadow-lg whitespace-nowrap"
              >
                <span>Hablar por WhatsApp</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
              <a
                href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20te%20consulto%20por%20una%20serie%20de%20cuadros%20para%20un%20proyecto%20comercial"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="home-commercial-whatsapp-link"
                className="self-center lg:self-end text-xs sm:text-sm font-medium text-[#F3E3CE] hover:text-white underline underline-offset-4 decoration-[#F3E3CE]/55 hover:decoration-white transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Soy estudio, hotel o local</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* PREGUNTAS FRECUENTES MINIMALISTAS */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-10">
          <p className="text-sm uppercase tracking-[0.16em] text-muted font-medium mb-2">Información Útil</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-normal text-ink">
            Preguntas Frecuentes
          </h2>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline" id="faq-container">
          {FAQS.map((item, idx) => (
            <details key={item.q} className="group py-5" open={idx === 0}>
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-base sm:text-[17px] font-semibold text-ink">
                <span>{item.q}</span>
                <span className="text-algarrobo transition-transform group-open:rotate-45 text-2xl leading-none shrink-0">
                  +
                </span>
              </summary>
              <p className="text-base text-muted font-normal leading-relaxed mt-3 pr-6">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

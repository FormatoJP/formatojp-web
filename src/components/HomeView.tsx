import {
  AUTOCTONO_PORTAL_IMAGE_URL,
  FAQS,
  FEATURED_ARTWORKS,
  HERO_FALLBACK_URL,
  HERO_IMAGE_URL,
} from '../data/catalog';
import { EDITORIAL_ASSETS } from '../data/editorialAssets';
import { ArtworkCard } from './ArtworkCard';
import { CraftLayerShowcase } from './CraftLayerShowcase';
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
      {/* Hero Full-Bleed con despeje total bajo el banner superior y titular editorial */}
      <div className="group relative w-full pt-16 overflow-hidden bg-alabaster md:bg-[#181816]">
        {/* Contenedor de imagen a ancho completo debajo del header fijo */}
        <div className="relative w-full aspect-[16/10] md:aspect-auto md:h-[calc(100vh-4rem)] md:min-h-[580px] md:max-h-[900px] overflow-hidden bg-[#22201D]">
          <img
            src={HERO_IMAGE_URL}
            alt="Interior luminoso transformado con cuadros de fotografía de autor enmarcados en madera de algarrobo"
            className="w-full h-full object-cover object-top transition-transform duration-[1400ms] ease-out group-hover:scale-[1.02]"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = HERO_FALLBACK_URL;
            }}
          />
          {/* Degradado continuo a ancho completo (desktop) para lectura fluida sin cortes */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-0 bg-[linear-gradient(90deg,rgba(20,19,17,0.72)_0%,rgba(20,19,17,0.44)_38%,rgba(20,19,17,0.16)_68%,rgba(20,19,17,0.06)_100%)] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#141311]/92 via-[#141311]/52 to-transparent pointer-events-none"
          />
        </div>

        {/* Titular editorial y acción principal */}
        <div className="relative md:absolute md:inset-x-0 md:bottom-0 z-10 w-full bg-alabaster md:bg-transparent px-5 sm:px-8 lg:px-12 pt-7 pb-6 md:pt-0 md:pb-10 lg:pb-12 pointer-events-none">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6 md:gap-10">
            <div className="max-w-2xl space-y-3 text-left">
              <h1 className="font-serif font-medium text-[30px] sm:text-4xl md:text-[3.2rem] lg:text-[3.65rem] leading-[1.18] md:leading-[1.15] tracking-normal text-ink md:text-alabaster md:drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] text-balance">
                Del monte adentro
                <br />
                y la ciudad viva
                <br />
                <span className="italic font-medium text-algarrobo md:text-[#F3E3CE]">
                  a tu pared.
                </span>
              </h1>
              <p className="text-[15px] md:text-base text-muted md:text-alabaster/95 font-normal leading-relaxed max-w-xl">
                Fotografía documental que captura lo cotidiano y lo inaccesible de nuestra tierra. Cuadros de autor terminados a mano en algarrobo, pensados para habitar todo tipo de espacios.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                document.getElementById('seleccion-curada')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="pointer-events-auto shrink-0 w-full sm:w-auto px-7 py-3.5 rounded-full bg-ink md:bg-alabaster/95 text-alabaster md:text-ink text-sm sm:text-[15px] font-semibold hover:bg-algarrobo md:hover:bg-amber-100 hover:text-alabaster md:hover:text-ink transition-colors shadow-lg inline-flex items-center justify-center gap-2"
            >
              <span>Explorar colecciones</span>
              <span aria-hidden="true">&darr;</span>
            </button>
          </div>
        </div>
      </div>

      {/* Barra de Manifiesto Territorial (3 pilares de origen y oficio) */}
      <div className="border-y border-hairline bg-linen/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-5">
          <div className="grid grid-cols-1 md:grid-cols-3 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-hairline">
            <div className="flex items-center gap-3 pb-3 md:py-0 md:px-4 md:justify-center">
              <svg className="w-5 h-5 text-algarrobo shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5"
                />
              </svg>
              <div>
                <p className="text-[15px] font-semibold text-ink leading-snug">100% Fotografía real</p>
                <p className="text-sm text-muted leading-snug mt-0.5">Registro documental del monte y la ciudad</p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-3 md:py-0 md:px-4 md:justify-center">
              <svg className="w-5 h-5 text-algarrobo shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6zM7.5 7.5h9v9h-9v-9z"
                />
              </svg>
              <div>
                <p className="text-[15px] font-semibold text-ink leading-snug">Algarrobo del monte</p>
                <p className="text-sm text-muted leading-snug mt-0.5">Madera noble del mismo suelo, lijada y sellada a mano</p>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 md:py-0 md:px-4 md:justify-center">
              <svg className="w-5 h-5 text-algarrobo shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                />
              </svg>
              <div>
                <p className="text-[15px] font-semibold text-ink leading-snug">De Santiago a todo el país</p>
                <p className="text-sm text-muted leading-snug mt-0.5">Listos para colgar · Envíos de obra de autor al exterior</p>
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
        <div id="home-featured-grid" data-testid="home-featured-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
          {FEATURED_ARTWORKS.map((art) => (
            <ArtworkCard
              key={art.id}
              artwork={art}
              currentSlide={cardSlides[art.id] || 0}
              onSetSlide={onSetCardSlide}
              onOpenConfigurator={onOpenConfigurator}
            />
          ))}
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
                Nuevo · Simulador a Escala Real
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink leading-tight text-balance">
                Armá tu pared antes de encargar
              </h3>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Cargá las medidas reales de tu muro en centímetros, probá duplas, trípticos o composiciones libres con nuestros marcos en algarrobo y llevá todo junto con 10% OFF desde 2 cuadros.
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
      <div className="border-t border-hairline bg-linen/50 py-16 sm:py-24">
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

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-center gap-4 lg:border-l lg:border-white/15 lg:pl-10">
              <p className="text-sm text-alabaster/85 lg:text-right font-normal leading-relaxed">
                Atención directa desde el taller en Santiago del Estero. También armamos series coordinadas para estudios de arquitectura, hoteles y gastronomía.
              </p>
              <a
                href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20quiero%20aprovechar%20el%20asesoramiento%20de%20pared%20sin%20cargo.%20Te%20env%C3%ADo%20una%20foto%20de%20mi%20ambiente%20para%20ver%20qu%C3%A9%20obra%20y%20medida%20quedan%20mejor."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-alabaster text-ink text-sm sm:text-[15px] font-semibold hover:bg-amber-200 transition-colors inline-flex items-center justify-center gap-2 shadow-lg"
              >
                <span>Enviar foto de mi pared por WhatsApp</span>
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

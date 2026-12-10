import { useState } from 'react';
import {
  AUTOCTONO_COUNT,
  AUTOCTONO_PORTAL_IMAGE_URL,
  CIUDAD_SECRETA_COUNT,
  CRAFT_LAYERS,
  FAQS,
  FEATURED_ARTWORKS,
  HERO_FALLBACK_URL,
  HERO_IMAGE_URL,
} from '../data/catalog';
import { EDITORIAL_ASSETS } from '../data/editorialAssets';
import { ArtworkCard } from './ArtworkCard';
import type { TabKey } from '../types';

interface HomeViewProps {
  cardSlides: Record<string, number>;
  onSetCardSlide: (artworkId: string, slideIdx: number) => void;
  onSwitchTab: (tab: TabKey) => void;
  onOpenConfigurator: (artworkId: string) => void;
  onOpenImmersive: (globalIdx: number, slideIdx: number) => void;
}

export function HomeView({
  cardSlides,
  onSetCardSlide,
  onSwitchTab,
  onOpenConfigurator,
  onOpenImmersive,
}: HomeViewProps) {
  const [selectedLayer, setSelectedLayer] = useState<number>(1);

  return (
    <section id="view-inicio" className="view-section">
      {/* Hero Full-Bleed con despeje total bajo el banner superior y titular editorial */}
      <div className="group relative w-full pt-[86px] sm:pt-[102px] md:pt-16 overflow-hidden bg-alabaster md:bg-[#181816]">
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
          {/* Velo sutil solo en el tercio inferior (desktop) para legibilidad sin oscurecer los cuadros */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#141311]/92 via-[#141311]/50 to-transparent pointer-events-none"
          />
        </div>

        {/* Titular editorial y acción principal */}
        <div className="relative md:absolute md:inset-x-0 md:bottom-0 z-10 w-full bg-alabaster md:bg-transparent px-5 sm:px-8 lg:px-12 pt-7 pb-6 md:pt-0 md:pb-10 lg:pb-12 pointer-events-none">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6 md:gap-10">
            <div className="max-w-2xl space-y-2.5 md:space-y-3 text-left">
              <h1 className="font-serif font-normal text-4xl sm:text-5xl md:text-[3.35rem] lg:text-[3.85rem] leading-[1.04] tracking-[-0.01em] text-ink md:text-alabaster md:drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] text-balance">
                Fotografía con alma
                <br />
                <span className="italic font-light text-algarrobo md:text-[#F3E3CE]">
                  que transforma tus paredes.
                </span>
              </h1>
              <p className="text-sm sm:text-[15px] text-muted md:text-alabaster/90 font-light leading-relaxed max-w-xl">
                Fotografía de autor enmarcada a mano en madera maciza de algarrobo. Piezas únicas, listas para dar carácter y calidez a tus ambientes.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                document.getElementById('seleccion-curada')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="pointer-events-auto shrink-0 w-full sm:w-auto px-7 py-3.5 rounded-full bg-ink md:bg-alabaster/95 text-alabaster md:text-ink text-xs sm:text-sm font-medium hover:bg-algarrobo md:hover:bg-amber-100 hover:text-alabaster md:hover:text-ink transition-colors shadow-lg inline-flex items-center justify-center gap-2"
            >
              <span>Explorar colecciones</span>
              <span aria-hidden="true">&darr;</span>
            </button>
          </div>
        </div>
      </div>

      {/* Barra de Manifiesto Territorial (3 pilares de origen y oficio) */}
      <div className="border-y border-hairline bg-linen/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-hairline">
            <div className="flex items-center gap-4 pt-1 md:pt-0 md:px-4 md:justify-center">
              <svg className="w-6 h-6 text-algarrobo shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-ink">100% Fotografía real</p>
                <p className="text-xs text-muted">Registro documental del monte y la ciudad, sin artificios</p>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-5 md:pt-0 md:px-4 md:justify-center">
              <svg className="w-6 h-6 text-algarrobo shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6zM7.5 7.5h9v9h-9v-9z"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-ink">Algarrobo del monte</p>
                <p className="text-xs text-muted">Madera noble del mismo suelo, lijada y sellada a mano</p>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-5 md:pt-0 md:px-4 md:justify-center">
              <svg className="w-6 h-6 text-algarrobo shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-ink">De Santiago a todo el país</p>
                <p className="text-xs text-muted">Listos para colgar · Envíos de obra de autor al exterior</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SELECCIÓN CURADA (SOLO 4 OBRAS DESTACADAS) */}
      <div id="seleccion-curada" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-muted mb-2">Obras Destacadas</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-ink">Selección Curada</h2>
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
              onOpenImmersive={onOpenImmersive}
            />
          ))}
        </div>

        {/* Dos Portales Editoriales a las Colecciones Completas */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Portal Autóctono (fotografía real de la serie) */}
          <button
            type="button"
            onClick={() => onSwitchTab('autoctono')}
            className="group cursor-pointer relative rounded-2xl overflow-hidden aspect-[16/10] bg-ink flex flex-col justify-end p-7 sm:p-9 border border-hairline text-left"
          >
            <img
              src={AUTOCTONO_PORTAL_IMAGE_URL}
              alt="Colección Autóctono — Fotografía real del monte santiagueño"
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = 'https://placehold.co/800x500/26231F/F7F6F2?text=AUTOCTONO';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
            <div className="relative z-10 text-alabaster">
              <span className="text-[11px] uppercase tracking-[0.24em] text-amber-200/90 block mb-1.5">
                Fotografía Rural · {AUTOCTONO_COUNT} Obras
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal mb-2">Autóctono</h3>
              <p className="text-xs sm:text-sm text-alabaster/85 font-light max-w-md mb-4">
                Desde el monte adentro, para conectar con todos los sentidos. Luz rasante, raíces y serenidad dura.
              </p>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border-b border-alabaster/50 pb-1 group-hover:border-alabaster">
                Ver las {AUTOCTONO_COUNT} fotografías <span>&rarr;</span>
              </span>
            </div>
          </button>

          {/* Portal Ciudad Secreta */}
          <button
            type="button"
            onClick={() => onSwitchTab('ciudad-secreta')}
            className="group cursor-pointer relative rounded-2xl overflow-hidden aspect-[16/10] bg-ink flex flex-col justify-end p-7 sm:p-9 border border-hairline text-left"
          >
            <img
              src={EDITORIAL_ASSETS.ciudadSecretaPortal}
              alt="Colección Ciudad Secreta — Fotografía urbana al anochecer en Santiago del Estero"
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = 'https://placehold.co/800x500/181816/F7F6F2?text=CIUDAD+SECRETA';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
            <div className="relative z-10 text-alabaster">
              <span className="text-[11px] uppercase tracking-[0.24em] text-amber-200/90 block mb-1.5">
                Fotografía Urbana · {CIUDAD_SECRETA_COUNT} Obras
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal mb-2">Ciudad Secreta</h3>
              <p className="text-xs sm:text-sm text-alabaster/85 font-light max-w-md mb-4">
                Entre las calles, la gente y la ciudad que avanza con su ritmo. Incluye serie Plaza Libertad.
              </p>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border-b border-alabaster/50 pb-1 group-hover:border-alabaster">
                Ver las {CIUDAD_SECRETA_COUNT} fotografías <span>&rarr;</span>
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* SECCIÓN INTERACTIVA: ASÍ ESTÁ HECHO FORMATO JP (6 CAPAS) */}
      <div className="border-t border-hairline bg-linen/50 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.24em] text-algarrobo font-medium mb-2">
              Así está hecho Formato JP
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-ink mb-3">
              Cada cuadro, una pieza de naturaleza.
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Materiales nobles de conservación ensamblados artesanalmente para perdurar en el tiempo. Seleccioná cada capa para conocer su función.
            </p>
            <button
              type="button"
              onClick={() => onSwitchTab('taller')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-algarrobo hover:text-ink underline underline-offset-4 transition-colors"
            >
              <span>Ver detalles de la madera de algarrobo y medidas finales</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Visualización isométrica interactiva en SVG de las 6 capas */}
            <div className="lg:col-span-6 bg-alabaster rounded-2xl border border-hairline p-6 sm:p-10 flex flex-col items-center justify-center">
              <svg viewBox="0 0 460 280" className="w-full max-w-md h-auto select-none" role="img" aria-label="Diagrama isométrico de las 6 capas de un cuadro Formato JP">
                {/* Capa 6: Sellado posterior */}
                <g
                  onClick={() => setSelectedLayer(6)}
                  className="cursor-pointer transition-opacity"
                  style={{ opacity: selectedLayer === 6 ? 1 : 0.42 }}
                >
                  <polygon points="330,45 415,65 415,225 330,205" fill="#C9B79C" stroke="#7A4B2A" strokeWidth="1.5" />
                  <text x="372" y="34" textAnchor="middle" fontSize="11" fill="#181816" fontWeight="600">
                    6
                  </text>
                </g>
                {/* Capa 5: Fibrofácil 3mm */}
                <g
                  onClick={() => setSelectedLayer(5)}
                  className="cursor-pointer transition-opacity"
                  style={{ opacity: selectedLayer === 5 ? 1 : 0.42 }}
                >
                  <polygon points="280,50 365,70 365,230 280,210" fill="#B58E67" stroke="#5A3E24" strokeWidth="1.5" />
                  <text x="322" y="39" textAnchor="middle" fontSize="11" fill="#181816" fontWeight="600">
                    5
                  </text>
                </g>
                {/* Capa 4: Fotografía de Autor */}
                <g
                  onClick={() => setSelectedLayer(4)}
                  className="cursor-pointer transition-opacity"
                  style={{ opacity: selectedLayer === 4 ? 1 : 0.42 }}
                >
                  <polygon points="225,55 310,75 310,235 225,215" fill="#4E6E58" stroke="#181816" strokeWidth="1.5" />
                  <polygon points="235,95 270,130 300,115 300,222 235,208" fill="#8C6239" opacity="0.75" />
                  <text x="267" y="44" textAnchor="middle" fontSize="11" fill="#181816" fontWeight="600">
                    4
                  </text>
                </g>
                {/* Capa 3: Paspartú libre de ácido */}
                <g
                  onClick={() => setSelectedLayer(3)}
                  className="cursor-pointer transition-opacity"
                  style={{ opacity: selectedLayer === 3 ? 1 : 0.42 }}
                >
                  <path
                    d="M170,60 L255,80 L255,240 L170,220 Z M188,87 L188,200 L237,211 L237,98 Z"
                    fill="#FAF8F2"
                    fillRule="evenodd"
                    stroke="#C5C0B4"
                    strokeWidth="1.5"
                  />
                  <text x="212" y="49" textAnchor="middle" fontSize="11" fill="#181816" fontWeight="600">
                    3
                  </text>
                </g>
                {/* Capa 2: Vidrio protector */}
                <g
                  onClick={() => setSelectedLayer(2)}
                  className="cursor-pointer transition-opacity"
                  style={{ opacity: selectedLayer === 2 ? 1 : 0.42 }}
                >
                  <polygon
                    points="115,65 200,85 200,245 115,225"
                    fill="#DCE8E8"
                    fillOpacity="0.65"
                    stroke="#7A9999"
                    strokeWidth="1.5"
                  />
                  <text x="157" y="54" textAnchor="middle" fontSize="11" fill="#181816" fontWeight="600">
                    2
                  </text>
                </g>
                {/* Capa 1: Marco de Algarrobo */}
                <g
                  onClick={() => setSelectedLayer(1)}
                  className="cursor-pointer transition-opacity"
                  style={{ opacity: selectedLayer === 1 ? 1 : 0.42 }}
                >
                  <path
                    d="M45,70 L140,92 L140,255 L45,232 Z M62,92 L62,216 L123,230 L123,106 Z"
                    fill="#7A4B2A"
                    fillRule="evenodd"
                    stroke="#3B2313"
                    strokeWidth="2"
                  />
                  <text x="92" y="58" textAnchor="middle" fontSize="12" fill="#7A4B2A" fontWeight="700">
                    1
                  </text>
                </g>
              </svg>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted mt-4">
                Naturaleza · Arte · Tu Espacio
              </p>
            </div>

            {/* Lista interactiva de las 6 capas */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5" id="craft-layers-list">
              {CRAFT_LAYERS.map((layer) => {
                const active = layer.num === selectedLayer;
                return (
                  <button
                    key={layer.num}
                    type="button"
                    onClick={() => setSelectedLayer(layer.num)}
                    aria-pressed={active}
                    className={`cursor-pointer p-4 rounded-xl border transition-all text-left ${
                      active
                        ? 'bg-alabaster border-algarrobo shadow-xs'
                        : 'bg-alabaster/50 border-hairline hover:border-ink/30'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                          active ? 'bg-algarrobo text-alabaster' : 'bg-linen text-ink'
                        }`}
                      >
                        {layer.num}
                      </span>
                      <h3 className="text-xs sm:text-sm font-semibold text-ink">{layer.title}</h3>
                    </div>
                    <p className="text-xs text-muted leading-relaxed pl-7">{layer.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ASESORAMIENTO DE PARED SIN CARGO (PUENTE DE CONVERSIÓN DIRECTO) */}
      <div id="asesoramiento-pared" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="rounded-3xl bg-ink text-alabaster overflow-hidden border border-white/10 p-7 sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-amber-200 font-medium">
                Curaduría de Espacios · Trato Directo de Taller
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-tight font-normal text-white">
                ¿Dudas con la medida o con cómo queda en tu pared?
              </h2>
              <p className="text-xs sm:text-sm text-alabaster/80 font-light leading-relaxed max-w-xl">
                Mandame una foto de tu ambiente por WhatsApp (living, dormitorio, estudio profesional o local) con el ancho aproximado del muro. Te devuelvo una simulación real con tus obras elegidas y la escala recomendada antes de encargar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <span className="text-amber-200 font-mono text-[11px] block mb-1">01. Foto</span>
                  <p className="text-alabaster/85 font-light">Sacás una foto de frente a la pared con luz natural.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <span className="text-amber-200 font-mono text-[11px] block mb-1">02. Medida</span>
                  <p className="text-alabaster/85 font-light">Me pasás el ancho aproximado del muro o sillón.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10">
                  <span className="text-amber-200 font-mono text-[11px] block mb-1">03. Montaje</span>
                  <p className="text-alabaster/85 font-light">Recibís tu propuesta visual real sin compromiso.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-center gap-4 lg:border-l lg:border-white/10 lg:pl-10">
              <p className="text-xs text-alabaster/70 lg:text-right font-light leading-relaxed">
                Atención directa desde el taller en Santiago del Estero. También armamos series coordinadas para estudios de arquitectura, hoteles y gastronomía.
              </p>
              <a
                href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20quiero%20aprovechar%20el%20asesoramiento%20de%20pared%20sin%20cargo.%20Te%20env%C3%ADo%20una%20foto%20de%20mi%20ambiente%20para%20ver%20qu%C3%A9%20obra%20y%20medida%20quedan%20mejor."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-alabaster text-ink text-xs sm:text-sm font-medium hover:bg-amber-200 transition-colors inline-flex items-center justify-center gap-2 shadow-lg"
              >
                <span>Enviar foto de mi pared por WhatsApp</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
              <span className="text-[11px] text-amber-200/80 tracking-wide">
                Sin cargo · Respuesta directa de José Pavoni
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PREGUNTAS FRECUENTES MINIMALISTAS */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.22em] text-muted mb-2">Información Útil</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-ink">Preguntas Frecuentes</h2>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline" id="faq-container">
          {FAQS.map((item, idx) => (
            <details key={item.q} className="group py-4" open={idx === 0}>
              <summary className="flex items-center justify-between cursor-pointer list-none text-sm sm:text-base font-medium text-ink">
                <span>{item.q}</span>
                <span className="text-algarrobo transition-transform group-open:rotate-45 text-xl leading-none">
                  +
                </span>
              </summary>
              <p className="text-xs sm:text-sm text-muted font-light leading-relaxed mt-2.5 pr-6">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

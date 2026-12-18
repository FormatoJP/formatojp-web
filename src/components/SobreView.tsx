import { EDITORIAL_ASSETS } from '../data/editorialAssets';
import type { TabKey } from '../types';

interface SobreViewProps {
  onSwitchTab: (tab: TabKey) => void;
}

export function SobreView({ onSwitchTab }: SobreViewProps) {
  return (
    <section id="view-sobre" className="view-section">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          {/* Retrato del autor */}
          <figure className="md:col-span-5 space-y-2.5">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-linen border border-hairline">
              <img
                src={EDITORIAL_ASSETS.autorRetratoSantiago}
                alt="José Pavoni, fotógrafo de autor de Formato JP en Santiago del Estero"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <figcaption className="text-xs sm:text-sm text-muted text-center md:text-left">
              José Pavoni · Fotógrafo de autor, Santiago del Estero
            </figcaption>
          </figure>

          {/* Relato editorial */}
          <div className="md:col-span-7 space-y-5">
            <p className="text-sm uppercase tracking-[0.16em] text-algarrobo font-semibold">
              Sobre Formato JP
            </p>
            <div className="space-y-4 text-base sm:text-[17px] text-muted leading-relaxed font-normal">
              <p>
                Soy <strong className="text-ink font-semibold">José Pavoni</strong>, el fotógrafo detrás de{' '}
                <strong className="text-ink font-semibold">Formato JP</strong>.
              </p>
              <p>
                Formato JP nace de este suelo, del ritmo único de{' '}
                <em className="text-ink font-medium">Santiago del Estero</em>, pero sobre todo de una forma de andar y mirar. Habiendo caminado y compartido en distintos espacios sociales de nuestra gente, aprendí que la emoción no tiene clase ni fronteras: se encuentra en la mirada de quien cruza una siesta calurosa, en el silencio del monte, en el brillo de una esquina de la ciudad cuando cae el sol y en la simpleza cotidiana con la que habitamos esta tierra.
              </p>
              <p>
                Mi fotografía es un diálogo constante entre dos universos que nos definen: el Santiago profundo y{' '}
                <strong className="text-ink font-semibold">AUTÓCTONO</strong> —con su luz rasante, sus raíces, su algarrobo y su serenidad dura— y esa{' '}
                <strong className="text-ink font-semibold">CIUDAD SECRETA</strong> que late en los barrios, sus sombras y el andar de su gente.
              </p>
              <p>
                No busco la pose ni el artificio. Mi búsqueda es la armonía: esa composición precisa donde el paisaje, la luz y el sentimiento humano se encuentran sin forzarse, revelando la belleza real de lo que muchas veces pasamos de largo.
              </p>
              <p>Te invito a recorrer la galería de fotos y a mirar de nuevo lo que siempre estuvo ahí...</p>
            </div>

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onSwitchTab('autoctono')}
                className="min-h-[44px] px-5 py-3 rounded-full bg-ink text-alabaster text-sm font-semibold hover:bg-algarrobo transition-colors"
              >
                Explorar Autóctono
              </button>
              <button
                type="button"
                onClick={() => onSwitchTab('ciudad-secreta')}
                className="min-h-[44px] px-5 py-3 rounded-full border border-ink/30 text-ink text-sm font-semibold hover:bg-linen transition-colors"
              >
                Explorar Ciudad Secreta
              </button>
              <button
                type="button"
                onClick={() => onSwitchTab('taller')}
                className="min-h-[44px] px-5 py-3 rounded-full border border-hairline text-muted text-sm font-medium hover:text-ink hover:border-ink/30 transition-colors"
              >
                Conocer el taller en algarrobo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

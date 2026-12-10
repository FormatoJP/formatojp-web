import { EDITORIAL_ASSETS } from '../data/editorialAssets';
import type { TabKey } from '../types';

interface SobreViewProps {
  onSwitchTab: (tab: TabKey) => void;
}

export function SobreView({ onSwitchTab }: SobreViewProps) {
  return (
    <section id="view-sobre" className="view-section">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-hairline bg-linen aspect-[3/4]">
              <img
                src={EDITORIAL_ASSETS.autorRetratoSantiago}
                alt="José Pavoni — Fotógrafo de autor en el territorio de Santiago del Estero"
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = 'https://placehold.co/600x800/EFECE6/181816?text=Jose+Pavoni';
                }}
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            <p className="text-xs uppercase tracking-[0.24em] text-algarrobo font-medium">
              Sobre Formato JP
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal text-ink leading-tight">
              José Pavoni
            </h1>
            <div className="space-y-4 text-sm sm:text-[15px] text-muted leading-relaxed font-light">
              <p>
                Soy <strong className="text-ink font-medium">José Pavoni</strong>, el fotógrafo detrás de{' '}
                <strong className="text-ink font-medium">Formato JP</strong>.
              </p>
              <p>
                Formato JP nace de este suelo, del ritmo único de{' '}
                <em className="text-ink">Santiago del Estero</em>, pero sobre todo de una forma de andar y mirar. Habiendo caminado y compartido en distintos espacios sociales de nuestra gente, aprendí que la emoción no tiene clase ni fronteras: se encuentra en la mirada de quien cruza una siesta calurosa, en el silencio del monte, en el brillo de una esquina de la ciudad cuando cae el sol y en la simpleza cotidiana con la que habitamos esta tierra.
              </p>
              <p>
                Mi fotografía es un diálogo constante entre dos universos que nos definen: el Santiago profundo y{' '}
                <strong className="text-ink font-medium">AUTÓCTONO</strong> —con su luz rasante, sus raíces, su algarrobo y su serenidad dura— y esa{' '}
                <strong className="text-ink font-medium">CIUDAD SECRETA</strong> que late en los barrios, sus sombras y el andar de su gente.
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
                className="px-5 py-2.5 rounded-full bg-ink text-alabaster text-xs font-medium hover:bg-algarrobo transition-colors"
              >
                Explorar Autóctono
              </button>
              <button
                type="button"
                onClick={() => onSwitchTab('ciudad-secreta')}
                className="px-5 py-2.5 rounded-full border border-ink/25 text-ink text-xs font-medium hover:bg-linen transition-colors"
              >
                Explorar Ciudad Secreta
              </button>
              <button
                type="button"
                onClick={() => onSwitchTab('taller')}
                className="px-5 py-2.5 rounded-full border border-hairline text-muted text-xs font-medium hover:text-ink hover:border-ink/30 transition-colors"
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

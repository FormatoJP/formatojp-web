import type { TabKey } from '../types';

interface FooterProps {
  onSwitchTab?: (tab: TabKey) => void;
}

const FOOTER_LINKS: { key: TabKey; label: string }[] = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'autoctono', label: 'Autóctono' },
  { key: 'ciudad-secreta', label: 'Ciudad Secreta' },
  { key: 'taller', label: 'El Taller y Envíos' },
  { key: 'sobre', label: 'Sobre Formato JP' },
];

export function Footer({ onSwitchTab }: FooterProps) {
  return (
    <footer className="border-t border-hairline bg-linen/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="font-serif font-semibold text-xl tracking-[0.12em] text-ink">FORMATO JP</p>
            <p className="text-sm text-muted mt-1">Santiago del Estero, Argentina · formatojp.com.ar</p>
          </div>

          {onSwitchTab && (
            <nav
              aria-label="Enlaces del pie de página"
              className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted"
            >
              {FOOTER_LINKS.map((link) => (
                <button
                  key={link.key}
                  type="button"
                  onClick={() => onSwitchTab(link.key)}
                  className="min-h-[36px] hover:text-algarrobo transition-colors font-medium"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          )}

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-ink">
            <a
              href="https://instagram.com/formatojp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[36px] hover:text-algarrobo transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              <span>@formatojp</span>
            </a>

            <a
              href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20me%20interesa%20consultar%20por%20los%20cuadros%20de%20Formato%20JP."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[36px] hover:text-algarrobo transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <span className="tabular-nums">+54 9 385 579-9313</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

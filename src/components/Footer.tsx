import { useEffect, useState } from 'react';
import { buildAppUrlSearch } from '../utils/urlState';
import type { TabKey } from '../types';

interface FooterProps {
  onSwitchTab?: (tab: TabKey) => void;
}

const FOOTER_LINKS: { key: TabKey; label: string }[] = [
  { key: 'autoctono', label: 'Autóctono' },
  { key: 'ciudad-secreta', label: 'Ciudad Secreta' },
  { key: 'taller', label: 'El Taller' },
  { key: 'arma-tu-pared', label: 'Armá tu pared' },
  { key: 'sobre', label: 'Sobre Formato JP' },
];

export function Footer({ onSwitchTab }: FooterProps) {
  const [policyOpen, setPolicyOpen] = useState(false);

  useEffect(() => {
    if (!policyOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPolicyOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [policyOpen]);

  return (
    <>
      <footer className="border-t border-hairline bg-linen/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
          <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6 lg:gap-10">
            <div className="text-center lg:text-left shrink-0">
              <p className="font-serif font-semibold text-xl tracking-[0.12em] text-ink">
                FORMATO JP
              </p>
              <p className="text-sm text-muted mt-1">
                Santiago del Estero, Argentina · formatojp.com.ar
              </p>
            </div>

            {onSwitchTab && (
              <nav
                aria-label="Secciones del sitio"
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted"
              >
                {FOOTER_LINKS.map((link) => {
                  const qs = buildAppUrlSearch({ tab: link.key });
                  const href = qs ? `/${qs}` : '/';
                  return (
                    <a
                      key={link.key}
                      href={href}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        onSwitchTab(link.key);
                      }}
                      className="hover:text-ink font-medium transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>
            )}

            <nav
              aria-label="Contacto en pie de página"
              className="flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2 text-sm font-medium text-ink shrink-0"
            >
              <a
                href="https://instagram.com/formatojp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-algarrobo transition-colors whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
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
                className="inline-flex items-center gap-2 hover:text-algarrobo transition-colors whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <span className="tabular-nums">+54 9 385 579-9313</span>
              </a>
            </nav>
          </div>

          <div className="pt-4 border-t border-hairline/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted text-center sm:text-left">
            <p>© {new Date().getFullYear()} Formato JP · Fotografía de autor enmarcada en algarrobo</p>
            <button
              type="button"
              data-testid="footer-policy-trigger"
              onClick={() => setPolicyOpen(true)}
              className="underline underline-offset-4 decoration-hairline hover:text-ink hover:decoration-ink transition-colors cursor-pointer"
            >
              Envíos, garantía y botón de arrepentimiento
            </button>
          </div>
        </div>
      </footer>

      {policyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Envíos, garantía y botón de arrepentimiento"
          data-testid="footer-policy-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPolicyOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-alabaster text-ink w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-2xl border border-hairline p-5 sm:p-7 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-algarrobo font-semibold">
                  Información al comprador
                </p>
                <h2 className="font-serif text-2xl font-medium text-ink leading-tight mt-0.5">
                  Envíos, garantía y arrepentimiento
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPolicyOpen(false)}
                aria-label="Cerrar información"
                className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-ink shrink-0 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-3.5 text-sm text-muted leading-relaxed">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-ink">Envíos y embalaje protegido</h3>
                <p>
                  Cada cuadro se despacha desde Santiago del Estero a todo el país con protección rígida de esquinas, espuma y seguimiento. Las láminas solas viajan enrolladas en tubo protector rígido, también aptas para envíos al exterior.
                </p>
              </div>
              <div className="space-y-1 pt-2 border-t border-hairline/80">
                <h3 className="text-sm font-semibold text-ink">Garantía de taller</h3>
                <p>
                  Si tu obra llegara con algún daño por transporte o defecto de terminación en el marco o vidrio, te la reponemos sin costo. Solo escribinos con una foto del paquete dentro de las 72 horas de recibido.
                </p>
              </div>
              <div className="space-y-1 pt-2 border-t border-hairline/80">
                <h3 className="text-sm font-semibold text-ink">Botón de arrepentimiento</h3>
                <p>
                  Conforme a la normativa vigente en Argentina (Ley 24.240 / Res. 424/2020), tenés 10 días corridos desde la compra o la recepción del producto para solicitar la cancelación o devolución sin costo.
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <a
                href="https://wa.me/5493855799313?text=Hola%20Jos%C3%A9%2C%20necesito%20ejercer%20el%20bot%C3%B3n%20de%20arrepentimiento%20o%20consultar%20por%20garant%C3%ADa%20de%20mi%20pedido."
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 rounded-full bg-ink text-alabaster hover:bg-algarrobo text-sm font-semibold text-center transition-colors"
              >
                Solicitar arrepentimiento por WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setPolicyOpen(false)}
                className="py-2.5 px-4 rounded-full border border-hairline bg-linen/70 hover:bg-linen text-ink text-sm font-semibold transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

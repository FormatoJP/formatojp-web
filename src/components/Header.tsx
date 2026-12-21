import { useCallback, useEffect, useRef, useState } from 'react';
import type { TabKey } from '../types';

interface HeaderProps {
  activeTab: TabKey;
  cartCount: number;
  onSwitchTab: (tab: TabKey) => void;
  onOpenCart: () => void;
  onBack?: () => void;
}

const MENU_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'autoctono', label: 'Autóctono' },
  { key: 'ciudad-secreta', label: 'Ciudad Secreta' },
  { key: 'arma-tu-pared', label: 'Armá tu pared' },
  { key: 'taller', label: 'El Taller' },
  { key: 'sobre', label: 'Sobre Formato JP' },
];

export function Header({
  activeTab,
  cartCount,
  onSwitchTab,
  onOpenCart,
  onBack,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const isWallBuilder = activeTab === 'arma-tu-pared';

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // Cerrar al hacer clic/tap fuera del menú o al presionar Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      const container = menuContainerRef.current;
      if (container && !container.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, closeMenu]);

  const handleSelectTab = (tabKey: TabKey) => {
    closeMenu();
    onSwitchTab(tabKey);
  };

  return (
    <header
      style={{ backgroundColor: isWallBuilder ? '#141413' : '#181816' }}
      className={`fixed top-0 left-0 right-0 z-40 transition-all ${
        isWallBuilder
          ? 'bg-[#141413] lg:bg-[#181816] border-b border-white/10 lg:border-white/15'
          : 'bg-[#181816] border-b border-white/15'
      }`}
    >
      <div
        className={`w-full px-3 sm:px-6 flex items-center justify-between gap-2 ${
          isWallBuilder ? 'h-14 lg:h-16' : 'h-16 px-4'
        }`}
      >
        {/* Izquierda: flecha volver en móvil para Armá tu pared; marca completa en escritorio o demás vistas */}
        {isWallBuilder ? (
          <>
            <button
              type="button"
              data-testid="header-back-btn"
              aria-label="Volver"
              onClick={() => {
                closeMenu();
                if (onBack) {
                  onBack();
                } else {
                  handleSelectTab('inicio');
                }
              }}
              className="lg:hidden w-9 h-9 -ml-1 flex items-center justify-center rounded-full text-white hover:bg-white/10 active:bg-white/15 transition-colors shrink-0 cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Centro en móvil para Armá tu pared */}
            <button
              type="button"
              onClick={() => handleSelectTab('inicio')}
              className="lg:hidden absolute left-1/2 -translate-x-1/2 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 rounded-md px-2"
            >
              <span className="font-serif text-[14px] tracking-[0.15em] font-semibold text-white block leading-none whitespace-nowrap">
                FORMATO JP
              </span>
              <span className="text-[10.5px] font-normal tracking-[0.03em] text-white/75 block mt-0.5 leading-none whitespace-nowrap">
                Armá tu pared
              </span>
            </button>

            {/* Marca habitual en escritorio */}
            <button
              type="button"
              onClick={() => handleSelectTab('inicio')}
              className="hidden lg:block text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 rounded-md shrink-0"
            >
              <span className="font-serif text-lg sm:text-[22px] tracking-[0.12em] font-semibold text-white block leading-none whitespace-nowrap drop-shadow-xs">
                FORMATO JP
              </span>
              <span className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] font-medium text-amber-200 block mt-1 whitespace-nowrap">
                Santiago del Estero
              </span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => handleSelectTab('inicio')}
            className="text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 rounded-md shrink-0"
          >
            <span className="font-serif text-lg sm:text-[22px] tracking-[0.12em] font-semibold text-white block leading-none whitespace-nowrap drop-shadow-xs">
              FORMATO JP
            </span>
            <span className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] font-medium text-amber-200 block mt-1 whitespace-nowrap">
              Santiago del Estero
            </span>
          </button>
        )}

        {/* Controles compactos a la derecha: Menú desplegable + Carrito */}
        <div
          className={`flex items-center shrink-0 ${
            isWallBuilder ? 'gap-1.5 lg:gap-3' : 'gap-2.5 sm:gap-3'
          }`}
        >
          {/* Contenedor del botón Menú y panel desplegable de ancho completo */}
          <div ref={menuContainerRef} className="relative">
            {isWallBuilder ? (
              <button
                type="button"
                id="header-menu-trigger"
                data-testid="header-menu-trigger"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls="header-menu-panel"
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`inline-flex items-center justify-center rounded-full text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 cursor-pointer w-9 h-9 hover:bg-white/10 lg:border lg:h-10 lg:text-[15px] lg:font-semibold ${
                  menuOpen
                    ? 'bg-white/15 lg:w-10 lg:px-0 lg:border-white/30 lg:hover:bg-white/25'
                    : 'lg:w-auto lg:gap-2 lg:px-4 lg:bg-white/10 lg:border-white/25 lg:hover:bg-white/20 lg:hover:border-white/40'
                }`}
              >
                {menuOpen ? (
                  <svg
                    className="w-4 h-4 shrink-0 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5 lg:hidden shrink-0 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                    </svg>
                    <span className="hidden lg:inline">Menú</span>
                    <svg
                      className="hidden lg:block w-3.5 h-3.5 shrink-0 text-amber-200"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                id="header-menu-trigger"
                data-testid="header-menu-trigger"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls="header-menu-panel"
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`inline-flex items-center justify-center h-10 rounded-full border text-sm sm:text-[15px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 cursor-pointer ${
                  menuOpen
                    ? 'w-10 px-0 bg-white/15 border-white/30 text-white hover:bg-white/25'
                    : 'gap-2 px-4 bg-white/10 border-white/25 text-white hover:bg-white/20 hover:border-white/40'
                }`}
              >
                {menuOpen ? (
                  <svg
                    className="w-4 h-4 shrink-0 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <>
                    <span>Menú</span>
                    <svg
                      className="w-3.5 h-3.5 shrink-0 text-amber-200"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </>
                )}
              </button>
            )}

            {/* Panel minimalista de ancho completo, 100% opaco, pegado bajo el header */}
            <div
              id="header-menu-panel"
              data-testid="header-menu-panel"
              role="menu"
              aria-labelledby="header-menu-trigger"
              aria-hidden={!menuOpen}
              style={{ backgroundColor: '#121212' }}
              className={`fixed left-0 right-0 w-full z-50 bg-[#121212] border-b border-white/12 transition-opacity duration-200 ease-out ${
                isWallBuilder ? 'top-14 lg:top-16' : 'top-16'
              } ${
                menuOpen
                  ? 'opacity-100 pointer-events-auto visible'
                  : 'opacity-0 pointer-events-none invisible'
              }`}
            >
              <nav
                aria-label="Navegación principal"
                className="w-full max-w-7xl mx-auto divide-y divide-white/10"
              >
                {MENU_ITEMS.map((item) => {
                  const isActive = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="menuitem"
                      data-nav={item.key}
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => handleSelectTab(item.key)}
                      className={`w-full px-5 sm:px-6 py-3.5 text-left text-[15.5px] font-medium leading-snug tracking-[0.01em] transition-colors cursor-pointer focus:outline-none focus-visible:text-[#E2C290] ${
                        isActive
                          ? 'text-[#E2C290]'
                          : 'text-white/92 hover:text-[#E2C290]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Carrito / Selección */}
          <button
            type="button"
            onClick={() => {
              closeMenu();
              onOpenCart();
            }}
            data-testid="header-cart-btn"
            className={`relative flex items-center justify-center rounded-full text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 cursor-pointer ${
              isWallBuilder
                ? 'w-9 h-9 hover:bg-white/10 lg:w-10 lg:h-10 lg:border lg:border-white/30 lg:bg-white/10 lg:hover:bg-white/20'
                : 'w-10 h-10 border border-white/30 bg-white/10 hover:bg-white/20'
            }`}
            aria-label="Abrir carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            {cartCount > 0 && (
              <span
                id="cart-badge"
                data-testid="cart-badge"
                className="absolute -top-0.5 -right-0.5 lg:-top-1 lg:-right-1 w-4.5 h-4.5 lg:w-5 lg:h-5 rounded-full bg-algarrobo text-alabaster text-[10px] lg:text-xs font-semibold tabular-nums flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

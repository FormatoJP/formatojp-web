import { useCallback, useEffect, useRef, useState } from 'react';
import type { TabKey } from '../types';

interface HeaderProps {
  activeTab: TabKey;
  cartCount: number;
  onSwitchTab: (tab: TabKey) => void;
  onOpenCart: () => void;
}

const COLLECTION_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'autoctono', label: 'Autóctono' },
  { key: 'ciudad-secreta', label: 'Ciudad Secreta' },
];

const PROJECT_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'taller', label: 'El Taller' },
  { key: 'sobre', label: 'Sobre Formato JP' },
];

export function Header({
  activeTab,
  cartCount,
  onSwitchTab,
  onOpenCart,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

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
      style={{ backgroundColor: '#181816' }}
      className="fixed top-0 left-0 right-0 z-40 bg-[#181816] border-b border-white/15 transition-all"
    >
      <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Marca */}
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

        {/* Controles compactos a la derecha: Menú desplegable + Carrito */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Contenedor del botón Menú y panel desplegable (apertura solo por clic/toque) */}
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              id="header-menu-trigger"
              data-testid="header-menu-trigger"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls="header-menu-panel"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-full border text-sm sm:text-[15px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 ${
                menuOpen
                  ? 'bg-white/20 border-amber-200/70 text-white'
                  : 'bg-white/10 border-white/25 text-white hover:bg-white/20 hover:border-white/40'
              }`}
            >
              <span>Menú</span>
              <svg
                className={`w-3.5 h-3.5 shrink-0 text-amber-200 transition-transform duration-[250ms] ease-out ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Panel desplegable con fondo 100% sólido #181816 para que nada se transparente detrás */}
            <div
              id="header-menu-panel"
              data-testid="header-menu-panel"
              role="menu"
              aria-labelledby="header-menu-trigger"
              aria-hidden={!menuOpen}
              style={{ backgroundColor: '#181816', isolation: 'isolate' }}
              className={`fixed sm:absolute top-[70px] sm:top-full left-4 right-4 sm:left-auto sm:right-0 sm:mt-2.5 sm:w-72 z-50 rounded-2xl bg-[#181816] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-2.5 origin-top transition-all duration-[250ms] ease-out ${
                menuOpen
                  ? 'opacity-100 translate-y-0 pointer-events-auto visible'
                  : 'opacity-0 -translate-y-2 pointer-events-none invisible'
              }`}
            >
              <nav
                aria-label="Navegación principal"
                style={{ backgroundColor: '#181816' }}
                className="flex flex-col bg-[#181816] rounded-xl"
              >
                {/* 1. Enlace principal */}
                <button
                  type="button"
                  role="menuitem"
                  data-nav="inicio"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => handleSelectTab('inicio')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-left text-[15px] leading-snug flex items-center justify-between gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/60 ${
                    activeTab === 'inicio'
                      ? 'bg-white/10 text-amber-200 font-semibold'
                      : 'text-white/90 hover:bg-white/8 hover:text-white font-medium'
                  }`}
                >
                  <span>Inicio</span>
                  {activeTab === 'inicio' && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0"
                    />
                  )}
                </button>

                {/* 2. Grupo exclusivo: Colecciones de obra */}
                <div
                  role="group"
                  aria-labelledby="menu-group-collections"
                  className="mt-2 pt-2.5 border-t border-white/10 flex flex-col gap-1"
                >
                  <span
                    id="menu-group-collections"
                    className="px-3.5 pb-1 text-[11px] uppercase tracking-[0.2em] font-semibold text-amber-200/75 select-none"
                  >
                    Colecciones
                  </span>

                  {COLLECTION_ITEMS.map((item) => {
                    const isActive = activeTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="menuitem"
                        data-nav={item.key}
                        tabIndex={menuOpen ? 0 : -1}
                        onClick={() => handleSelectTab(item.key)}
                        className={`group w-full px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/60 ${
                          isActive
                            ? 'bg-amber-200/14 text-amber-200'
                            : 'text-white hover:bg-amber-200/10'
                        }`}
                      >
                        <span className="font-serif text-[17.5px] font-semibold leading-snug tracking-[0.01em]">
                          {item.label}
                        </span>
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="text-amber-200 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-sm leading-none"
                          >
                            →
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* 2b. Simulador interactivo de pared */}
                <div
                  role="group"
                  aria-labelledby="menu-group-simulator"
                  className="mt-2 pt-2.5 border-t border-white/10 flex flex-col gap-1"
                >
                  <span
                    id="menu-group-simulator"
                    className="px-3.5 pb-1 text-[10.5px] uppercase tracking-[0.18em] font-medium text-amber-200/75 select-none"
                  >
                    Tu Espacio
                  </span>
                  <button
                    type="button"
                    role="menuitem"
                    data-nav="arma-tu-pared"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => handleSelectTab('arma-tu-pared')}
                    className={`group w-full px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/60 ${
                      activeTab === 'arma-tu-pared'
                        ? 'bg-amber-200/14 text-amber-200 font-semibold'
                        : 'text-white hover:bg-amber-200/10 font-medium'
                    }`}
                  >
                    <div>
                      <span className="text-[15px] leading-snug block">Armá tu pared</span>
                      <span className="text-[11.5px] text-stone-400 font-normal block">
                        Probá varios cuadros en tu muro
                      </span>
                    </div>
                    {activeTab === 'arma-tu-pared' ? (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="text-amber-200 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-sm leading-none"
                      >
                        →
                      </span>
                    )}
                  </button>
                </div>

                {/* 3. Separador sutil + Grupo secundario: Autoría y oficio */}
                <div
                  role="group"
                  aria-labelledby="menu-group-project"
                  className="mt-2.5 pt-2.5 border-t border-amber-100/12 flex flex-col gap-0.5"
                >
                  <span
                    id="menu-group-project"
                    className="px-3.5 pb-1 text-[10.5px] uppercase tracking-[0.18em] font-medium text-stone-400 select-none"
                  >
                    El Proyecto
                  </span>

                  {PROJECT_ITEMS.map((item) => {
                    const isActive = activeTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="menuitem"
                        data-nav={item.key}
                        tabIndex={menuOpen ? 0 : -1}
                        onClick={() => handleSelectTab(item.key)}
                        className={`w-full px-3.5 py-2 rounded-xl text-left text-[14.5px] leading-snug flex items-center justify-between gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/60 ${
                          isActive
                            ? 'bg-white/10 text-amber-200 font-medium'
                            : 'text-stone-300 hover:bg-white/8 hover:text-white font-normal'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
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
            className="relative w-10 h-10 flex items-center justify-center rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70"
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
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-algarrobo text-alabaster text-xs font-semibold tabular-nums flex items-center justify-center"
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

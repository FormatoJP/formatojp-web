import type { TabKey } from '../types';

interface HeaderProps {
  activeTab: TabKey;
  cartCount: number;
  onSwitchTab: (tab: TabKey) => void;
  onOpenCart: () => void;
}

const DESKTOP_TABS: { key: TabKey; label: string }[] = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'autoctono', label: 'Autóctono' },
  { key: 'ciudad-secreta', label: 'Ciudad Secreta' },
  { key: 'taller', label: 'El Taller' },
  { key: 'sobre', label: 'Sobre Formato JP' },
];

export function Header({
  activeTab,
  cartCount,
  onSwitchTab,
  onOpenCart,
}: HeaderProps) {
  const navClass = (tabKey: TabKey) =>
    tabKey === activeTab
      ? 'nav-link whitespace-nowrap py-1 border-b border-amber-200 text-white font-medium drop-shadow-xs transition-colors'
      : 'nav-link whitespace-nowrap py-1 border-b border-transparent text-white/80 hover:text-white drop-shadow-xs transition-colors';

  const mobileNavClass = (tabKey: TabKey) =>
    tabKey === activeTab
      ? 'nav-link whitespace-nowrap py-1 border-b border-amber-200 text-white font-medium'
      : 'nav-link whitespace-nowrap py-1 border-b border-transparent text-white/80 hover:text-white';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#181816]/60 backdrop-blur-md border-b border-white/15 transition-all">
      <div className="w-full pl-4 sm:pl-6 pr-4 sm:pr-6 h-12 sm:h-16 flex items-center justify-between gap-4">
        {/* Marca */}
        <button
          type="button"
          onClick={() => onSwitchTab('inicio')}
          className="text-left group focus:outline-none shrink-0"
        >
          <span className="font-serif text-lg sm:text-[22px] tracking-[0.14em] font-medium text-white block leading-none whitespace-nowrap drop-shadow-xs">
            FORMATO JP
          </span>
          <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.24em] text-amber-200/90 block mt-1 whitespace-nowrap">
            Santiago del Estero
          </span>
        </button>

        {/* Navegación Desktop */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6 lg:gap-7 text-sm">
          {DESKTOP_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              data-nav={tab.key}
              onClick={() => onSwitchTab(tab.key)}
              className={navClass(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Acción única: Carrito / Selección */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            data-testid="header-cart-btn"
            className="relative p-2.5 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Abrir carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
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
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-algarrobo text-alabaster text-[11px] font-semibold flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Navegación Móvil Compacta */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden border-t border-white/15 px-4 py-2 flex items-center gap-5 overflow-x-auto no-scrollbar text-xs"
      >
        <button type="button" data-nav="inicio" onClick={() => onSwitchTab('inicio')} className={mobileNavClass('inicio')}>
          Inicio
        </button>
        <button
          type="button"
          data-nav="autoctono"
          onClick={() => onSwitchTab('autoctono')}
          className={mobileNavClass('autoctono')}
        >
          Autóctono
        </button>
        <button
          type="button"
          data-nav="ciudad-secreta"
          onClick={() => onSwitchTab('ciudad-secreta')}
          className={mobileNavClass('ciudad-secreta')}
        >
          Ciudad Secreta
        </button>
        <button type="button" data-nav="taller" onClick={() => onSwitchTab('taller')} className={mobileNavClass('taller')}>
          El Taller
        </button>
        <button type="button" data-nav="sobre" onClick={() => onSwitchTab('sobre')} className={mobileNavClass('sobre')}>
          Sobre Formato JP
        </button>
      </nav>
    </header>
  );
}

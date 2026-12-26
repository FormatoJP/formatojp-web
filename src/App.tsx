/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BANK_ALIAS, CATALOG, FINISH_OPTIONS } from './data/catalog';
import {
  calculateCartTotals,
  calculateItemPrice,
  createCartItemFromConfig,
  getPreferredSizeForArtwork,
} from './utils/pricing';
import { buildAppUrlSearch, parseAppUrlState } from './utils/urlState';
import { loadPersistedCartState, savePersistedCartState } from './utils/cartStorage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { CollectionView } from './components/CollectionView';
import { TallerView } from './components/TallerView';
import { SobreView } from './components/SobreView';
import { WallBuilderView, type WallBuilderSeed } from './components/WallBuilderView';
import { ConfiguratorModal } from './components/ConfiguratorModal';
import { CartDrawer } from './components/CartDrawer';
import { PaymentModal } from './components/PaymentModal';
import { HelpAssistant } from './components/HelpAssistant';
import type {
  CartItem,
  CustomerInfo,
  FinishId,
  PaymentMode,
  RoomEnvKey,
  SeriesKey,
  ShippingMode,
  SizeKey,
  TabKey,
} from './types';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

export default function App() {
  // Hidratación inicial desde URL (deep links compartibles ?tab=...&obra=...&medida=...)
  const initialUrlState = parseAppUrlState(
    typeof window !== 'undefined' ? window.location.search : '',
  );
  const initialArtwork = initialUrlState.artworkId
    ? CATALOG.find((item) => item.id === initialUrlState.artworkId) || CATALOG[0]
    : CATALOG[0];
  const initialSize: SizeKey = getPreferredSizeForArtwork(
    initialArtwork,
    initialUrlState.size ?? '40x60',
  );

  // Hidratación inicial del carrito desde localStorage
  const initialPersistedCart = loadPersistedCartState();

  const [activeTab, setActiveTab] = useState<TabKey>(initialUrlState.tab);
  const [cardSlides, setCardSlides] = useState<Record<string, number>>({});
  const [filters, setFilters] = useState<Record<SeriesKey, string>>({
    autoctono: 'Todas',
    'ciudad-secreta': 'Todas',
  });

  // Simulador / Configurador a Escala Real
  const [configurator, setConfigurator] = useState<{
    isOpen: boolean;
    artworkId: string;
    size: SizeKey;
    finish: FinishId;
    room: RoomEnvKey;
  }>({
    isOpen: Boolean(initialUrlState.artworkId),
    artworkId: initialArtwork.id,
    size: initialSize,
    finish: 'algarrobo-paspartu',
    room: 'living-claro',
  });

  // Carrito persistente y Orden de Pago
  const [cart, setCart] = useState<CartItem[]>(initialPersistedCart.cart);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartShipping, setCartShipping] = useState<ShippingMode>(initialPersistedCart.shipping);
  const [cartPayment, setCartPayment] = useState<PaymentMode>(initialPersistedCart.payment);
  const [isGift, setIsGift] = useState<boolean>(initialPersistedCart.isGift);
  const [giftNote, setGiftNote] = useState<string>(initialPersistedCart.giftNote);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: '',
    phone: '',
    province: '',
    city: '',
  });
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState<string | null>(null);
  const [directOrderItems, setDirectOrderItems] = useState<CartItem[] | null>(null);
  const [paymentModalMode, setPaymentModalMode] = useState<PaymentMode>('transferencia');
  const [paymentModalShipping, setPaymentModalShipping] = useState<ShippingMode>(
    initialPersistedCart.shipping,
  );

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [wallBuilderSeed, setWallBuilderSeed] = useState<WallBuilderSeed | null>(null);

  // Toast flotante
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isPopStateRef = useRef(false);
  const previousTabRef = useRef<TabKey>('inicio');

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  // Persistir carrito, destino, medio de pago y opción de regalo en localStorage
  useEffect(() => {
    savePersistedCartState({
      cart,
      shipping: cartShipping,
      payment: cartPayment,
      isGift,
      giftNote,
    });
  }, [cart, cartShipping, cartPayment, isGift, giftNote]);

  // Sincronizar URL con estado actual (navegación y obras compartibles)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      return;
    }

    const nextSearch = buildAppUrlSearch({
      tab: activeTab,
      artworkId: configurator.isOpen ? configurator.artworkId : null,
      size: configurator.isOpen ? configurator.size : null,
    });
    const currentSearch = window.location.search;

    if (nextSearch !== currentSearch) {
      const nextUrl = `${window.location.pathname}${nextSearch}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [activeTab, configurator.isOpen, configurator.artworkId, configurator.size]);

  // Escuchar botones Atrás / Adelante del navegador
  useEffect(() => {
    const handlePopState = () => {
      isPopStateRef.current = true;
      const parsed = parseAppUrlState(window.location.search);
      setActiveTab(parsed.tab);
      if (parsed.artworkId) {
        const art = CATALOG.find((item) => item.id === parsed.artworkId) || CATALOG[0];
        setConfigurator((prev) => ({
          ...prev,
          isOpen: true,
          artworkId: art.id,
          size: getPreferredSizeForArtwork(art, parsed.size ?? '40x60'),
          finish: 'algarrobo-paspartu',
        }));
      } else {
        setConfigurator((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Protección contra descarga directa de fotografías (clic derecho, arrastrar y guardar página)
  useEffect(() => {
    const isProtectedPhotoTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.tagName === 'IMG') return true;
      if (
        target.closest(
          '#room-stage, #cfg-frame-box, [data-carousel-id], [data-testid^="artwork-card-"], [data-protected-photo]',
        )
      ) {
        return true;
      }
      if (target.querySelector(':scope > img')) return true;
      return false;
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isProtectedPhotoTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (isProtectedPhotoTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Bloquear scroll del documento (html y body) cuando algún modal o drawer esté abierto
  const anyOverlayOpen = configurator.isOpen || cartOpen || paymentModalOpen;
  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
    };
  }, [anyOverlayOpen]);

  // Volver siempre al inicio instantáneamente al cambiar de sección/pestaña
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  const handleSwitchTab = useCallback((tabKey: TabKey) => {
    setActiveTab((prev) => {
      if (tabKey === 'arma-tu-pared' && prev !== 'arma-tu-pared') {
        previousTabRef.current = prev;
      }
      return tabKey;
    });
    if (typeof window !== 'undefined') {
      const nextSearch = buildAppUrlSearch({ tab: tabKey });
      if (nextSearch !== window.location.search) {
        window.history.pushState(null, '', `${window.location.pathname}${nextSearch}`);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleSetCardSlide = useCallback((artworkId: string, slideIdx: number) => {
    setCardSlides((prev) => ({ ...prev, [artworkId]: slideIdx }));
  }, []);

  const handleSetFilter = useCallback((series: SeriesKey, filterValue: string) => {
    setFilters((prev) => ({ ...prev, [series]: filterValue }));
  }, []);

  // Configurador (inicia estandarizado en 40 × 60 / 60 × 40 cm y Marco Claro + Paspartú en todas las obras, salvo medida forzada)
  const openConfigurator = useCallback((artworkId: string, forcedSize?: SizeKey) => {
    const art = CATALOG.find((item) => item.id === artworkId) || CATALOG[0];
    setConfigurator((prev) => ({
      ...prev,
      isOpen: true,
      artworkId: art.id,
      size: getPreferredSizeForArtwork(art, forcedSize ?? '40x60'),
      finish: 'algarrobo-paspartu',
    }));
  }, []);

  const handleAddCurrentConfigToCart = useCallback(
    (qtyToAdd: number = 1) => {
      const art = CATALOG.find((item) => item.id === configurator.artworkId) || CATALOG[0];
      const nextItem = createCartItemFromConfig(art, configurator.size, configurator.finish, qtyToAdd);

      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (item) =>
            item.artworkId === nextItem.artworkId &&
            item.size === nextItem.size &&
            item.finish === nextItem.finish,
        );
        if (existingIdx >= 0) {
          return prev.map((item, idx) =>
            idx === existingIdx ? { ...item, qty: item.qty + nextItem.qty } : item,
          );
        }
        return [...prev, nextItem];
      });

      setConfigurator((prev) => ({ ...prev, isOpen: false }));
      setCartOpen(true);
      showToast(
        nextItem.qty > 1
          ? `"${art.title}" (×${nextItem.qty}) agregada a tu selección`
          : `"${art.title}" agregada a tu selección`,
      );
    },
    [configurator, showToast],
  );

  const handleAddPairToCart = useCallback(
    (companionArtworkId: string) => {
      const primaryArt = CATALOG.find((item) => item.id === configurator.artworkId) || CATALOG[0];
      const companionArt = CATALOG.find((item) => item.id === companionArtworkId);
      if (!companionArt) return;

      const pairItems = [
        createCartItemFromConfig(primaryArt, configurator.size, configurator.finish, 1),
        createCartItemFromConfig(companionArt, configurator.size, configurator.finish, 1),
      ];

      setCart((prev) => {
        const next = [...prev];
        for (const incoming of pairItems) {
          const existingIdx = next.findIndex(
            (item) =>
              item.artworkId === incoming.artworkId &&
              item.size === incoming.size &&
              item.finish === incoming.finish,
          );
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              qty: next[existingIdx].qty + incoming.qty,
            };
          } else {
            next.push(incoming);
          }
        }
        return next;
      });

      setConfigurator((prev) => ({ ...prev, isOpen: false }));
      setCartOpen(true);
      showToast(`Dupla sumada: "${primaryArt.title}" + "${companionArt.title}"`);
    },
    [configurator, showToast],
  );

  const handleAddManyToCart = useCallback(
    (incomingItems: CartItem[]) => {
      if (incomingItems.length === 0) return;

      setCart((prev) => {
        const next = [...prev];
        for (const incoming of incomingItems) {
          const existingIdx = next.findIndex(
            (item) =>
              item.artworkId === incoming.artworkId &&
              item.size === incoming.size &&
              item.finish === incoming.finish,
          );
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              qty: next[existingIdx].qty + incoming.qty,
            };
          } else {
            next.push(incoming);
          }
        }
        return next;
      });

      const addedQty = incomingItems.reduce((sum, item) => sum + item.qty, 0);
      setCartOpen(true);
      showToast(
        addedQty === 1
          ? `"${incomingItems[0].title}" agregado a tu selección`
          : `${addedQty} cuadros de tu pared agregados al carrito`,
      );
    },
    [showToast],
  );

  const handleOpenInWallBuilder = useCallback(() => {
    const art = CATALOG.find((item) => item.id === configurator.artworkId) || CATALOG[0];
    setWallBuilderSeed({
      artworks: [
        {
          artworkId: art.id,
          size: getPreferredSizeForArtwork(art, configurator.size),
          finish: configurator.finish,
        },
      ],
      presetHint: 'single',
    });
    setConfigurator((prev) => ({ ...prev, isOpen: false }));
    handleSwitchTab('arma-tu-pared');
  }, [configurator.artworkId, configurator.size, configurator.finish, handleSwitchTab]);

  const handleOpenPairInWallBuilder = useCallback(
    (companionArtworkId: string) => {
      const primaryArt = CATALOG.find((item) => item.id === configurator.artworkId) || CATALOG[0];
      const companionArt = CATALOG.find((item) => item.id === companionArtworkId);
      if (!companionArt) return;

      setWallBuilderSeed({
        artworks: [
          {
            artworkId: primaryArt.id,
            size: getPreferredSizeForArtwork(primaryArt, configurator.size),
            finish: configurator.finish,
          },
          {
            artworkId: companionArt.id,
            size: getPreferredSizeForArtwork(companionArt, configurator.size),
            finish: configurator.finish,
          },
        ],
        presetHint: 'diptych',
      });
      setConfigurator((prev) => ({ ...prev, isOpen: false }));
      handleSwitchTab('arma-tu-pared');
    },
    [configurator.artworkId, configurator.size, configurator.finish, handleSwitchTab],
  );

  const handleOpenWallBuilderWithSize = useCallback(
    (size: SizeKey, sampleArtworkId: string) => {
      const art = CATALOG.find((item) => item.id === sampleArtworkId) || CATALOG[0];
      setWallBuilderSeed({
        artworks: [
          {
            artworkId: art.id,
            size: getPreferredSizeForArtwork(art, size),
            finish: 'algarrobo-paspartu',
          },
        ],
        presetHint: 'single',
      });
      handleSwitchTab('arma-tu-pared');
    },
    [handleSwitchTab],
  );

  const handleConsumeWallBuilderSeed = useCallback(() => {
    setWallBuilderSeed(null);
  }, []);

  const handleBuyNowFromConfigurator = useCallback(
    (qtyToBuy: number = 1) => {
      const art = CATALOG.find((item) => item.id === configurator.artworkId) || CATALOG[0];
      const directItem = createCartItemFromConfig(
        art,
        configurator.size,
        configurator.finish,
        qtyToBuy,
      );
      const randomNum = Math.floor(1000 + Math.random() * 9000);

      setDirectOrderItems([directItem]);
      setPaymentModalShipping(cartShipping);
      setPaymentModalMode('transferencia');
      setLastOrderCode(`FJP-${randomNum}`);
      setConfigurator((prev) => ({ ...prev, isOpen: false }));
      setPaymentModalOpen(true);
    },
    [configurator, cartShipping],
  );

  const handleUpdateCartQty = useCallback((index: number, delta: number) => {
    setCart((prev) => {
      const next = prev
        .map((item, idx) => (idx === index ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0);
      return next;
    });
  }, []);

  const handleRemoveCartItem = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleConvertCartToLamina = useCallback(() => {
    const laminaFinish = FINISH_OPTIONS.find((f) => f.id === 'lamina-tubo');
    const laminaName = laminaFinish?.name ?? 'Lámina sola';

    setCart((prev) => {
      const merged: CartItem[] = [];
      for (const item of prev) {
        const converted: CartItem =
          item.finish === 'lamina-tubo'
            ? item
            : {
                ...item,
                finish: 'lamina-tubo',
                finishName: laminaName,
                unitPrice: calculateItemPrice(item.size, 'lamina-tubo'),
              };
        const existingIdx = merged.findIndex(
          (entry) =>
            entry.artworkId === converted.artworkId &&
            entry.size === converted.size &&
            entry.finish === converted.finish,
        );
        if (existingIdx >= 0) {
          merged[existingIdx] = {
            ...merged[existingIdx],
            qty: merged[existingIdx].qty + converted.qty,
          };
        } else {
          merged.push(converted);
        }
      }
      return merged;
    });
    showToast('Todas las obras cambiadas a Lámina sola');
  }, [showToast]);

  const handleOpenOnlinePaymentModal = useCallback(() => {
    if (cart.length === 0) return;
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setDirectOrderItems(null);
    setPaymentModalShipping(cartShipping);
    setPaymentModalMode(cartPayment);
    setLastOrderCode(`FJP-${randomNum}`);
    setCartOpen(false);
    setPaymentModalOpen(true);
  }, [cart.length, cartShipping, cartPayment]);

  const handleCopyAlias = useCallback(() => {
    const successMsg = `Alias ${BANK_ALIAS} copiado`;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(BANK_ALIAS)
        .then(() => showToast(successMsg))
        .catch(() => showToast(`Alias: ${BANK_ALIAS}`));
      return;
    }

    const tempInput = document.createElement('input');
    tempInput.value = BANK_ALIAS;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast(`Alias: ${BANK_ALIAS}`);
    }
    document.body.removeChild(tempInput);
  }, [showToast]);

  const { totalCount } = calculateCartTotals(cart, cartPayment);

  return (
    <div className="bg-alabaster text-ink selection:bg-algarrobo selection:text-alabaster min-h-screen">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        activeTab={activeTab}
        cartCount={totalCount}
        onSwitchTab={handleSwitchTab}
        onOpenCart={() => setCartOpen(true)}
        onBack={() => handleSwitchTab(previousTabRef.current)}
        onMenuOpenChange={setMenuOpen}
      />

      <main id="app-content" className="min-h-screen">
        {activeTab === 'inicio' && (
          <HomeView
            cardSlides={cardSlides}
            onSetCardSlide={handleSetCardSlide}
            onSwitchTab={handleSwitchTab}
            onOpenConfigurator={(id) => openConfigurator(id)}
          />
        )}

        {activeTab === 'autoctono' && (
          <CollectionView
            series="autoctono"
            activeFilter={filters.autoctono}
            cardSlides={cardSlides}
            onSetFilter={handleSetFilter}
            onSetCardSlide={handleSetCardSlide}
            onOpenConfigurator={(id) => openConfigurator(id)}
            onSwitchTab={handleSwitchTab}
          />
        )}

        {activeTab === 'ciudad-secreta' && (
          <CollectionView
            series="ciudad-secreta"
            activeFilter={filters['ciudad-secreta']}
            cardSlides={cardSlides}
            onSetFilter={handleSetFilter}
            onSetCardSlide={handleSetCardSlide}
            onOpenConfigurator={(id) => openConfigurator(id)}
            onSwitchTab={handleSwitchTab}
          />
        )}

        {activeTab === 'arma-tu-pared' && (
          <WallBuilderView
            seed={wallBuilderSeed}
            onConsumeSeed={handleConsumeWallBuilderSeed}
            onAddManyToCart={handleAddManyToCart}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'taller' && (
          <TallerView onOpenWallBuilderWithSize={handleOpenWallBuilderWithSize} />
        )}

        {activeTab === 'sobre' && <SobreView onSwitchTab={handleSwitchTab} />}
      </main>

      <div className={activeTab === 'arma-tu-pared' ? 'hidden lg:block' : undefined}>
        <Footer onSwitchTab={handleSwitchTab} />
      </div>

      <ConfiguratorModal
        isOpen={configurator.isOpen}
        artworkId={configurator.artworkId}
        size={configurator.size}
        finish={configurator.finish}
        room={configurator.room}
        mapsApiKey={GOOGLE_MAPS_API_KEY}
        onShowToast={showToast}
        onCopyAlias={handleCopyAlias}
        onClose={() => setConfigurator((prev) => ({ ...prev, isOpen: false }))}
        onNavigateTab={(tab) => {
          setConfigurator((prev) => ({ ...prev, isOpen: false }));
          handleSwitchTab(tab);
        }}
        onSelectArtwork={(nextArtworkId) => openConfigurator(nextArtworkId)}
        onSelectRoom={(room) => setConfigurator((prev) => ({ ...prev, room }))}
        onSelectSize={(size) => setConfigurator((prev) => ({ ...prev, size }))}
        onSelectFinish={(finish) => setConfigurator((prev) => ({ ...prev, finish }))}
        onAddToCart={handleAddCurrentConfigToCart}
        onAddPairToCart={handleAddPairToCart}
        onOpenInWallBuilder={handleOpenInWallBuilder}
        onOpenPairInWallBuilder={handleOpenPairInWallBuilder}
        onBuyNow={handleBuyNowFromConfigurator}
      />

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        shipping={cartShipping}
        payment={cartPayment}
        isGift={isGift}
        giftNote={giftNote}
        customer={customerInfo}
        bannerMessage={cartOpen ? toastMessage : null}
        onDismissBanner={() => setToastMessage(null)}
        onClose={() => setCartOpen(false)}
        onExploreWorks={() => {
          setCartOpen(false);
          handleSwitchTab('autoctono');
        }}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onConvertAllToLamina={handleConvertCartToLamina}
        onSetShipping={setCartShipping}
        onSetPayment={setCartPayment}
        onToggleGift={setIsGift}
        onChangeGiftNote={setGiftNote}
        onChangeCustomer={setCustomerInfo}
        onOpenPaymentModal={handleOpenOnlinePaymentModal}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        orderCode={lastOrderCode}
        cart={directOrderItems ?? cart}
        shipping={directOrderItems ? paymentModalShipping : cartShipping}
        payment={paymentModalMode}
        gift={!directOrderItems ? { isGift, note: giftNote } : undefined}
        customer={!directOrderItems ? customerInfo : undefined}
        onSelectPayment={(mode) => {
          setPaymentModalMode(mode);
          if (!directOrderItems) {
            setCartPayment(mode);
          }
        }}
        onClose={() => {
          setPaymentModalOpen(false);
          setDirectOrderItems(null);
        }}
        onCopyAlias={handleCopyAlias}
      />

      <HelpAssistant
        activeTab={activeTab}
        hidden={
          cartOpen ||
          menuOpen ||
          configurator.isOpen ||
          paymentModalOpen ||
          activeTab === 'arma-tu-pared'
        }
        onOpenWallBuilder={() => handleSwitchTab('arma-tu-pared')}
      />

      {/* Notificación Toast Compacta (oculta cuando el carrito está abierto para no tapar el primer producto) */}
      {toastMessage && !cartOpen && (
        <button
          type="button"
          id="toast-msg"
          role="status"
          aria-live="polite"
          onClick={() => setToastMessage(null)}
          className="fixed top-[74px] left-1/2 -translate-x-1/2 z-50 max-w-[min(92vw,340px)] px-3.5 py-2 rounded-xl bg-[#181816]/92 backdrop-blur-md text-alabaster text-xs font-medium leading-snug shadow-lg border border-white/15 inline-flex items-center gap-2 text-left cursor-pointer transition-all"
        >
          <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </button>
      )}
    </div>
  );
}

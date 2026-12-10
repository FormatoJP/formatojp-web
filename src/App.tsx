/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BANK_ALIAS, CATALOG, FINISH_OPTIONS, SIZE_PRICES } from './data/catalog';
import {
  calculateCartTotals,
  calculateItemPrice,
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
import { ImmersiveRoomModal } from './components/ImmersiveRoomModal';
import { ConfiguratorModal } from './components/ConfiguratorModal';
import { CartDrawer } from './components/CartDrawer';
import { PaymentModal } from './components/PaymentModal';
import type {
  CartItem,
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

  // Vista de Galería Oscura (Lightbox al tocar cualquier obra)
  const [immersive, setImmersive] = useState<{
    isOpen: boolean;
    index: number;
    slideIndex: number;
  }>({
    isOpen: false,
    index: 0,
    slideIndex: 0,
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
  const [cartShipping, setCartShipping] = useState<ShippingMode>(initialPersistedCart.shipping);
  const [cartPayment, setCartPayment] = useState<PaymentMode>(initialPersistedCart.payment);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState<string | null>(null);

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Toast flotante
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isPopStateRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // Persistir carrito, destino y medio de pago en localStorage
  useEffect(() => {
    savePersistedCartState({
      cart,
      shipping: cartShipping,
      payment: cartPayment,
    });
  }, [cart, cartShipping, cartPayment]);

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
          size: getPreferredSizeForArtwork(art, parsed.size ?? prev.size),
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

  // Bloquear scroll del body cuando algún modal o drawer esté abierto
  const anyOverlayOpen = immersive.isOpen || configurator.isOpen || cartOpen || paymentModalOpen;
  useEffect(() => {
    document.body.style.overflow = anyOverlayOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  const handleSwitchTab = useCallback((tabKey: TabKey) => {
    setActiveTab(tabKey);
    if (typeof window !== 'undefined') {
      const nextSearch = buildAppUrlSearch({ tab: tabKey });
      if (nextSearch !== window.location.search) {
        window.history.pushState(null, '', `${window.location.pathname}${nextSearch}`);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSetCardSlide = useCallback((artworkId: string, slideIdx: number) => {
    setCardSlides((prev) => ({ ...prev, [artworkId]: slideIdx }));
  }, []);

  const handleSetFilter = useCallback((series: SeriesKey, filterValue: string) => {
    setFilters((prev) => ({ ...prev, [series]: filterValue }));
  }, []);

  // Vista de Galería Oscura (al hacer clic en cualquier obra)
  const openImmersiveRoom = useCallback((index = 0, slideIndex = 0) => {
    setImmersive({ isOpen: true, index, slideIndex });
  }, []);

  const closeImmersiveRoom = useCallback(() => {
    setImmersive((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const stepImmersive = useCallback((delta: number) => {
    const total = CATALOG.length;
    setImmersive((prev) => ({
      ...prev,
      index: (prev.index + delta + total) % total,
      slideIndex: 0,
    }));
  }, []);

  const setImmersiveSlide = useCallback((slideIdx: number) => {
    setImmersive((prev) => {
      const art = CATALOG[prev.index];
      const totalSlides = art ? art.images.length : 2;
      const normalized = ((slideIdx % totalSlides) + totalSlides) % totalSlides;
      return { ...prev, slideIndex: normalized };
    });
  }, []);

  // Configurador (respeta automáticamente las medidas disponibles de Edición Limitada)
  const openConfigurator = useCallback((artworkId: string, forcedSize?: SizeKey) => {
    const art = CATALOG.find((item) => item.id === artworkId) || CATALOG[0];
    setConfigurator((prev) => ({
      ...prev,
      isOpen: true,
      artworkId: art.id,
      size: getPreferredSizeForArtwork(art, forcedSize ?? prev.size),
    }));
  }, []);

  const configureFromImmersive = useCallback(
    (artworkId: string) => {
      closeImmersiveRoom();
      openConfigurator(artworkId);
    },
    [closeImmersiveRoom, openConfigurator],
  );

  const handleAddCurrentConfigToCart = useCallback(
    (qtyToAdd: number = 1) => {
      const safeQty = Math.max(1, Math.floor(qtyToAdd));
      const art = CATALOG.find((item) => item.id === configurator.artworkId) || CATALOG[0];
      const sizeKey = getPreferredSizeForArtwork(art, configurator.size);
      const sizeObj = SIZE_PRICES[sizeKey] || SIZE_PRICES['40x60'];
      const finishId = configurator.finish;
      const finishObj = FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
      const unitPrice = calculateItemPrice(sizeKey, finishId);

      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (item) => item.artworkId === art.id && item.size === sizeKey && item.finish === finishId,
        );
        if (existingIdx >= 0) {
          return prev.map((item, idx) =>
            idx === existingIdx ? { ...item, qty: item.qty + safeQty } : item,
          );
        }
        return [
          ...prev,
          {
            artworkId: art.id,
            title: art.title,
            seriesLabel: art.seriesLabel,
            image: art.image,
            size: sizeKey,
            sizeLabel: sizeObj.label,
            finish: finishId,
            finishName: finishObj.name,
            unitPrice,
            qty: safeQty,
          },
        ];
      });

      if (finishId === 'lamina-tubo') {
        setCartShipping('exterior');
      }

      setConfigurator((prev) => ({ ...prev, isOpen: false }));
      setCartOpen(true);
      showToast(
        safeQty > 1
          ? `"${art.title}" (×${safeQty}) agregada a tu selección`
          : `"${art.title}" agregada a tu selección`,
      );
    },
    [configurator, showToast],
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

  const handleOpenOnlinePaymentModal = useCallback(() => {
    if (cart.length === 0) return;
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setLastOrderCode(`FJP-${randomNum}`);
    setPaymentModalOpen(true);
  }, [cart.length]);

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
      />

      <main id="app-content" className="min-h-screen">
        {activeTab === 'inicio' && (
          <HomeView
            cardSlides={cardSlides}
            onSetCardSlide={handleSetCardSlide}
            onSwitchTab={handleSwitchTab}
            onOpenConfigurator={(id) => openConfigurator(id)}
            onOpenImmersive={openImmersiveRoom}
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
            onOpenImmersive={openImmersiveRoom}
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
            onOpenImmersive={openImmersiveRoom}
          />
        )}

        {activeTab === 'taller' && <TallerView onOpenConfigurator={openConfigurator} />}

        {activeTab === 'sobre' && <SobreView onSwitchTab={handleSwitchTab} />}
      </main>

      <Footer />

      <ImmersiveRoomModal
        isOpen={immersive.isOpen}
        index={immersive.index}
        slideIndex={immersive.slideIndex}
        onClose={closeImmersiveRoom}
        onStep={stepImmersive}
        onSetSlide={setImmersiveSlide}
        onConfigure={configureFromImmersive}
      />

      <ConfiguratorModal
        isOpen={configurator.isOpen}
        artworkId={configurator.artworkId}
        size={configurator.size}
        finish={configurator.finish}
        room={configurator.room}
        mapsApiKey={GOOGLE_MAPS_API_KEY}
        onShowToast={showToast}
        onClose={() => setConfigurator((prev) => ({ ...prev, isOpen: false }))}
        onSelectRoom={(room) => setConfigurator((prev) => ({ ...prev, room }))}
        onSelectSize={(size) => setConfigurator((prev) => ({ ...prev, size }))}
        onSelectFinish={(finish) => setConfigurator((prev) => ({ ...prev, finish }))}
        onAddToCart={handleAddCurrentConfigToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        shipping={cartShipping}
        payment={cartPayment}
        onClose={() => setCartOpen(false)}
        onExploreWorks={() => {
          setCartOpen(false);
          handleSwitchTab('autoctono');
        }}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onSetShipping={setCartShipping}
        onSetPayment={setCartPayment}
        onOpenPaymentModal={handleOpenOnlinePaymentModal}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        orderCode={lastOrderCode}
        cart={cart}
        shipping={cartShipping}
        payment={cartPayment}
        onClose={() => setPaymentModalOpen(false)}
        onCopyAlias={handleCopyAlias}
      />

      {/* Notificación Toast Flotante */}
      {toastMessage && (
        <div
          id="toast-msg"
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-ink text-alabaster text-xs font-medium shadow-xl border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

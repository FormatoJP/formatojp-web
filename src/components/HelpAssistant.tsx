import { useEffect, useState } from 'react';
import { WHATSAPP_NUMBER } from '../data/catalog';
import type { TabKey } from '../types';

interface HelpAssistantProps {
  activeTab: TabKey;
  hidden: boolean;
  onOpenWallBuilder: () => void;
}

interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  action?: {
    type: 'wall-builder';
    label: string;
  } | {
    type: 'whatsapp';
    label: string;
    message: string;
  };
}

const HELP_ENTRIES: FaqEntry[] = [
  {
    id: 'tamano',
    question: '¿Qué tamaño me conviene para mi pared?',
    answer:
      'En general, el cuadro o conjunto conviene que ocupe entre el 60% y 75% del ancho del mueble de abajo. Tenemos 20×30, 30×40, 40×60, 50×70 y 60×80 cm. Podés probar proporciones reales con referencia de mueble en "Armá tu pared".',
    action: {
      type: 'wall-builder',
      label: 'Probar en Armá tu pared',
    },
  },
  {
    id: 'marcos',
    question: '¿Cómo son los marcos y el paspartú?',
    answer:
      'Trabajamos en algarrobo santiagueño macizo (no MDF ni pino), en tonos Natural y Ahumado Oscuro, con o sin paspartú. Cada obra tiene veta única y se entrega lista para colgar con certificado de edición limitada firmado.',
  },
  {
    id: 'lamina',
    question: '¿Puedo comprar solo la lámina sin marco?',
    answer:
      'Sí. Podés pedir cualquier obra sin marco con un 35% menos: la enviamos enrollada en tubo rígido de protección para que la enmarques en tu ciudad.',
  },
  {
    id: 'envio',
    question: '¿Cuánto demora el envío o retiro?',
    answer:
      'Obras en stock inmediato salen en 24/48 hs. Obras a pedido en taller demoran de 5 a 7 días hábiles antes del despacho. Embalaje reforzado con protección contra humedad.',
  },
  {
    id: 'pagos',
    question: '¿Qué medios de pago y descuentos hay?',
    answer:
      'Podés pagar en 3 cuotas sin interés. Además, llevando un set de 2 o más cuadros desde "Armá tu pared" se aplica automáticamente un 10% OFF en el total.',
  },
  {
    id: 'cuidado',
    question: '¿Cómo cuido la madera de algarrobo?',
    answer:
      'Solo paño seco o apenas húmedo, sin químicos abrasivos, y evitar sol directo fuerte o fuentes de calor pegadas al cuadro.',
  },
  {
    id: 'especiales',
    question: 'Soy estudio, hotel o local (pedidos especiales)',
    answer:
      'Armamos presupuestos a medida, series coordinadas y asesoramiento para interioristas, arquitectos, hoteles y locales.',
    action: {
      type: 'whatsapp',
      label: 'Consultar por WhatsApp',
      message: 'Hola, soy de un estudio/hotel/local y quiero consultar por obras de Formato JP',
    },
  },
];

const GENERAL_WHATSAPP_MESSAGE = 'Hola, estoy viendo formatojp.com.ar y tengo una consulta.';

function buildWhatsAppHref(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function HelpAssistant({
  activeTab,
  hidden,
  onOpenWallBuilder,
}: HelpAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(HELP_ENTRIES[0].id);

  // Cerrar automáticamente si se abre carrito, menú, modal de obra o pago
  useEffect(() => {
    if (hidden && isOpen) {
      setIsOpen(false);
    }
  }, [hidden, isOpen]);

  // Cerrar con Escape y evitar scroll accidental del fondo mientras el panel está abierto
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (hidden) return null;

  // Evitar superposición con la barra inferior de "Armá tu pared" y con "↑ Arriba" en colecciones
  const isCollectionTab = activeTab === 'autoctono' || activeTab === 'ciudad-secreta';
  const isWallBuilderTab = activeTab === 'arma-tu-pared';
  const bottomOffsetClass = isWallBuilderTab
    ? 'bottom-[98px] sm:bottom-[104px]'
    : isCollectionTab
      ? 'bottom-[72px]'
      : 'bottom-5';

  return (
    <>
      {/* Fondo oscuro suave cuando el panel está abierto */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1.5px] transition-opacity"
        />
      )}

      {/* Panel minimalista estilo galería oscura */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Asistente Formato JP"
          data-testid="help-assistant-panel"
          style={{ backgroundColor: '#121212' }}
          className="fixed right-3 sm:right-5 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-5 z-50 w-[calc(100vw-24px)] max-w-[390px] max-h-[min(82dvh,640px)] flex flex-col rounded-2xl border border-[#C9A96E]/45 text-[#F7F4EF] shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden"
        >
          {/* Encabezado */}
          <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-white/10 shrink-0">
            <div className="min-w-0">
              <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#C9A96E] font-medium leading-none">
                Asistente Formato JP
              </p>
              <h2 className="font-serif text-[18px] sm:text-[19px] font-medium text-[#F7F4EF] leading-snug mt-1">
                ¿En qué te ayudamos?
              </h2>
            </div>

            <button
              type="button"
              data-testid="help-assistant-close"
              aria-label="Cerrar asistente"
              onClick={() => setIsOpen(false)}
              className="w-9 h-9 -mr-1 -mt-0.5 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <svg
                className="w-4.5 h-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Lista de 7 preguntas frecuentes con respuesta instantánea */}
          <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-1.5">
            {HELP_ENTRIES.map((entry) => {
              const expanded = openId === entry.id;
              return (
                <div
                  key={entry.id}
                  className={`rounded-xl border transition-colors ${
                    expanded
                      ? 'border-[#C9A96E]/45 bg-white/[0.04]'
                      : 'border-white/10 bg-transparent hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`help-answer-${entry.id}`}
                    data-testid={`help-question-${entry.id}`}
                    onClick={() => setOpenId((prev) => (prev === entry.id ? null : entry.id))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-xl"
                  >
                    <span
                      className={`text-[13.5px] leading-snug font-medium ${
                        expanded ? 'text-[#E8D5B0]' : 'text-[#F7F4EF]/92'
                      }`}
                    >
                      {entry.question}
                    </span>
                    <svg
                      className={`w-4 h-4 shrink-0 text-[#C9A96E] transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {expanded && (
                    <div
                      id={`help-answer-${entry.id}`}
                      className="px-3.5 pb-3 pt-0.5 text-[13px] leading-relaxed text-[#F7F4EF]/82 space-y-2.5"
                    >
                      <p>{entry.answer}</p>

                      {entry.action?.type === 'wall-builder' && (
                        <button
                          type="button"
                          data-testid="help-action-wall-builder"
                          onClick={() => {
                            setIsOpen(false);
                            onOpenWallBuilder();
                          }}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#C9A96E]/18 border border-[#C9A96E]/65 text-[#E8D5B0] hover:bg-[#C9A96E]/28 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <span>{entry.action.label}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </button>
                      )}

                      {entry.action?.type === 'whatsapp' && (
                        <a
                          href={buildWhatsAppHref(entry.action.message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="help-action-special-whatsapp"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#C9A96E]/18 border border-[#C9A96E]/65 text-[#E8D5B0] hover:bg-[#C9A96E]/28 text-xs font-semibold transition-colors"
                        >
                          <span>{entry.action.label}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Acción final discreta a WhatsApp */}
          <div className="px-3.5 py-3 border-t border-white/10 shrink-0 bg-[#121212]">
            <a
              href={buildWhatsAppHref(GENERAL_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="help-general-whatsapp"
              className="w-full min-h-[42px] px-4 py-2 rounded-full border border-white/20 bg-white/[0.04] hover:border-[#C9A96E]/70 hover:bg-[#C9A96E]/10 text-[#F7F4EF]/90 hover:text-[#E8D5B0] text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <svg
                className="w-4 h-4 text-[#C9A96E] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
                />
              </svg>
              <span>Hacer otra consulta por WhatsApp</span>
            </a>
          </div>
        </section>
      )}

      {/* Botón flotante minimalista abajo a la derecha */}
      {!isOpen && (
        <button
          type="button"
          data-testid="help-assistant-trigger"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label="¿Tenés dudas? Abrir asistente de ayuda"
          onClick={() => setIsOpen(true)}
          style={{ backgroundColor: '#121212' }}
          className={`fixed right-3.5 sm:right-5 ${bottomOffsetClass} z-30 h-11 sm:h-11 px-3 sm:px-4 min-w-[44px] rounded-full border border-[#C9A96E]/80 hover:border-[#C9A96E] text-[#F7F4EF] shadow-[0_8px_24px_rgba(0,0,0,0.42)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.52)] inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer`}
        >
          <svg
            className="w-5 h-5 text-[#C9A96E] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="hidden sm:inline text-xs font-medium tracking-[0.01em] whitespace-nowrap">
            ¿Tenés dudas?
          </span>
        </button>
      )}
    </>
  );
}

'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import Link from 'next/link';

import {
  ShoppingCart,
  PackageSearch,
  ArrowUpRight,
  X,
} from 'lucide-react';

import { useStoreCart } from '@/components/store/StoreCart';

// --------------------------------------------------
// WHATSAPP CONTACTS
// --------------------------------------------------

const contacts = [
  {
    name: 'Ammie',
    number: '+2347034684943',
  },
  {
    name: 'King',
    number: '+2348149193063',
  },
];

const message =
  'Hello ELI7 Foundation, I would like to make an enquiry about the Support Store.';

// --------------------------------------------------
// WHATSAPP ICON
// --------------------------------------------------

function WhatsAppIcon({
  className = 'w-5 h-5',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.224-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.447-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51-.173-.009-.372-.011-.57-.011-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.05 21.7h-.004a9.81 9.81 0 0 1-5-1.369l-.359-.213-3.72.975.993-3.626-.234-.372a9.78 9.78 0 0 1-1.5-5.207c.002-5.417 4.41-9.823 9.828-9.823 2.623.001 5.088 1.022 6.942 2.878a9.76 9.76 0 0 1 2.877 6.951c-.002 5.417-4.41 9.823-9.823 9.823zM20.394 3.593A11.75 11.75 0 0 0 12.05.15C5.53.15.223 5.456.22 11.978c0 2.085.545 4.121 1.579 5.916L.12 24l6.245-1.638a11.82 11.82 0 0 0 5.68 1.447h.005c6.52 0 11.828-5.308 11.831-11.83a11.75 11.75 0 0 0-3.487-8.386z" />
    </svg>
  );
}

// --------------------------------------------------
// FLOATING STORE ACTIONS
// --------------------------------------------------

export default function StoreFloatingActions() {
  const { count } = useStoreCart();

  const [open, setOpen] = useState(false);

  const panelId = useId();

  const wrapperRef = useRef<HTMLDivElement>(null);

  const whatsappRef = useRef<HTMLButtonElement>(null);

  // Close the WhatsApp menu when clicking outside
  // or pressing Escape.

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        whatsappRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !wrapperRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      'keydown',
      handleKeyDown
    );

    document.addEventListener(
      'pointerdown',
      handlePointerDown
    );

    return () => {
      document.removeEventListener(
        'keydown',
        handleKeyDown
      );

      document.removeEventListener(
        'pointerdown',
        handlePointerDown
      );
    };
  }, [open]);

  const actionClass =
    'relative flex flex-col items-center justify-center gap-1 min-w-[76px] min-h-[58px] px-3 py-2 text-[10px] sm:text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008066]';

  return (
    <div
      ref={wrapperRef}
      className="fixed right-3 sm:right-5 z-40 w-max max-w-[calc(100vw-24px)]"
      style={{
        bottom:
          'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
      }}
    >

      {/* WHATSAPP CONTACT MENU */}

      {open && (

        <section
          id={panelId}
          aria-label="WhatsApp support"
          className="mb-3 w-[280px] max-w-full bg-[#F4F1EA] border-2 border-black shadow-[4px_4px_0px_#000000]"
        >

          {/* CONTACT MENU HEADER */}

          <div className="flex items-center justify-between gap-3 bg-[#008066] text-white p-3 border-b-2 border-black">

            <div className="flex items-center gap-2">

              <WhatsAppIcon />

              <h2 className="text-sm font-extrabold">
                WhatsApp Support
              </h2>

            </div>

            <button
              type="button"
              aria-label="Close WhatsApp support"
              onClick={() => {
                setOpen(false);
                whatsappRef.current?.focus();
              }}
              className="p-1 hover:bg-white/20"
            >

              <X className="w-5 h-5" />

            </button>

          </div>

          {/* CONTACT OPTIONS */}

          <div className="p-3 space-y-2">

            <p className="text-xs text-[#293241]">
              Choose who you would like to chat with.
            </p>

            {contacts.map((contact) => (

              <a
                key={contact.number}
                href={`https://wa.me/${contact.number.replace(
                  /\D/g,
                  ''
                )}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 p-3 bg-white border border-black text-[#293241] hover:border-[#008066] hover:bg-[#008066]/5 transition-colors"
              >

                <span className="flex items-center justify-center w-9 h-9 shrink-0 bg-[#008066] text-white">

                  <WhatsAppIcon className="w-5 h-5" />

                </span>

                <span className="flex-1 min-w-0">

                  <span className="block text-sm font-extrabold">
                    {contact.name}
                  </span>

                  <span className="block text-xs text-[#293241]/80">
                    {contact.number}
                  </span>

                </span>

                <ArrowUpRight className="w-4 h-4 shrink-0 text-[#008066]" />

              </a>

            ))}

          </div>

        </section>

      )}

      {/* FLOATING ACTION TOOLBAR */}

      <nav
        aria-label="Quick store actions"
        className="flex bg-[#F4F1EA] text-[#293241] border-2 border-black shadow-[4px_4px_0px_#000000]"
      >

        {/* SHOPPING CART */}

        <Link
          href="/store/cart"
          aria-label={`View cart, ${count} items`}
          onClick={() => setOpen(false)}
          className={`${actionClass} hover:bg-white`}
        >

          <span className="relative">

            <ShoppingCart className="w-5 h-5" />

            <span className="absolute -top-2 -right-3 min-w-[19px] h-[19px] px-1 flex justify-center items-center bg-[#C62828] text-white border border-black text-[10px] font-bold">

              {count}

            </span>

          </span>

          Cart

        </Link>

        {/* TRACK ORDER */}

        <Link
          href="/store/track"
          onClick={() => setOpen(false)}
          className={`${actionClass} border-l-2 border-black hover:bg-white`}
        >

          <PackageSearch className="w-5 h-5" />

          Track Order

        </Link>

        {/* WHATSAPP SUPPORT */}

        <button
          ref={whatsappRef}
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() =>
            setOpen((previous) => !previous)
          }
          className={`${actionClass} border-l-2 border-black bg-[#008066] text-white hover:bg-[#006950]`}
        >

          <WhatsAppIcon />

          WhatsApp

        </button>

      </nav>

    </div>
  );
}
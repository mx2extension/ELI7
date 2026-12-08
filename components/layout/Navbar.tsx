'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, Heart, ChevronDown } from 'lucide-react';

declare global {
  interface Window {
    gtranslateSettings?: {
      default_language: string;
      languages: string[];
      wrapper_selector: string;
    };
  }
}

// --------------------------------------------------
// NAVIGATION CONFIGURATION
// --------------------------------------------------

type NavigationItem = {
  name: string;
  href?: string;
  items?: {
    name: string;
    href: string;
  }[];
};

const navigation: NavigationItem[] = [
  {
    name: 'Home',
    href: '/',
  },
  {
    name: 'About',
    items: [
      { name: 'About Us', href: '/about' },
      { name: 'Projects', href: '/projects' },
      { name: 'Impact', href: '/impact' },
      { name: 'Programs', href: '/programs' },
    ],
  },
  {
    name: 'Media',
    items: [
      { name: 'News Articles', href: '/news' },
      { name: 'Stories', href: '/stories' },
      { name: 'Gallery', href: '/gallery' },
    ],
  },
  {
    name: 'Get Involved',
    items: [
      { name: 'Become a Volunteer', href: '/volunteer' },
      { name: 'How to Help', href: '/get-involved' },
      { name: 'Partner With Us', href: '/partner' },
      { name: 'Start a Community', href: '/communities' },
    ],
  },
  {
    name: 'Donate',
    href: '/donate',
  },
  {
    name: 'Store',
    items: [
      { name: 'Merchandise', href: '/store' },
      {
        name: 'Make Love Contagious',
        href: '/make-love-contagious',
      },
    ],
  },
  {
    name: 'Contact Us',
    href: '/contact',
  },
];

// --------------------------------------------------
// NAVBAR COMPONENT
// --------------------------------------------------

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const [mobileDropdown, setMobileDropdown] =
    useState<string | null>(null);

  const [desktopDropdown, setDesktopDropdown] =
    useState<string | null>(null);

  const [desktopCommunityOpen, setDesktopCommunityOpen] = useState(false);
  const [mobileCommunityOpen, setMobileCommunityOpen] = useState(false);
  const communityLinks = [
    { name: 'Start a Community', href: '/communities' },
    { name: 'Find a Community', href: '/communities/explore' },
    { name: 'Update Your Community', href: '/communities/update' },
  ];
  const pathname = usePathname();

  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => {
    setDesktopCommunityOpen(false);
    setMobileCommunityOpen(false);
    setIsOpen(false);
    setMobileDropdown(null);
    setDesktopDropdown(null);
  }, []);

  const isActive = (href: string) =>
    pathname === href ||
    (href !== '/' && href !== '/communities' && pathname.startsWith(`${href}/`));

  const isDropdownActive = (
    items: { href: string }[]
  ) => items.some(item => isActive(item.href) || (item.href === '/communities' && pathname.startsWith('/communities/')));

  // --------------------------------------------------
  // GOOGLE TRANSLATE INITIALIZATION
  // --------------------------------------------------

  useEffect(() => {
    window.gtranslateSettings = {
      default_language: 'en',
      languages: [
        'en', 'fr', 'ha', 'ar', 'es', 'pt', 'de', 'it', 'nl',
        'zh-CN', 'zh-TW', 'ja', 'ko', 'sw', 'yo', 'ig', 'tr',
        'ru', 'hi', 'id', 'ur', 'bn', 'am', 'tl',
      ],
      wrapper_selector: '.gtranslate_wrapper',
    };

    if (document.getElementById('gtranslate-script')) return;

    const script = document.createElement('script');

    script.id = 'gtranslate-script';
    script.src =
      'https://cdn.gtranslate.net/widgets/latest/dropdown.js';

    script.defer = true;

    document.body.appendChild(script);
  }, []);

  // --------------------------------------------------
  // CLOSE MENUS AFTER NAVIGATION
  // --------------------------------------------------

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // --------------------------------------------------
  // CLOSE DESKTOP DROPDOWN WHEN CLICKING OUTSIDE
  // --------------------------------------------------

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (!target.closest('[data-desktop-dropdown]')) {
        setDesktopDropdown(null);
        setDesktopCommunityOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopDropdown(null);
        closeMenu();
      }
    };

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    );

    document.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );

      document.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [closeMenu]);

  // --------------------------------------------------
  // MOBILE MENU SCROLL LOCK
  // --------------------------------------------------

  useEffect(() => {
    document.body.style.overflow = isOpen
      ? 'hidden'
      : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // --------------------------------------------------
  // MOBILE MENU KEYBOARD ACCESSIBILITY
  // --------------------------------------------------

  useEffect(() => {
    if (!isOpen || !menuRef.current) return;

    const menu = menuRef.current;

    const getFocusableElements = () =>
      Array.from(
        menu.querySelectorAll<HTMLElement>(
          'a, button, [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        element =>
          !element.closest('[inert]') &&
          !element.hasAttribute('disabled') &&
          element.getClientRects().length > 0
      );

    getFocusableElements()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        toggleRef.current?.focus();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getFocusableElements();

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last?.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    menu.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      menu.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [isOpen, closeMenu]);

  // --------------------------------------------------
  // DROPDOWN CONTROLS
  // --------------------------------------------------

  const toggleMobileDropdown = (name: string) => {
    setMobileDropdown(current =>
      current === name ? null : name
    );
  };

  return (
    <>
      <header onMouseLeave={() => { setDesktopDropdown(null); setDesktopCommunityOpen(false); }} className="relative z-50 bg-[#FFFFFE] border-b-2 border-[#0A0A0A]">

        {/* CHRISTMAS GARLAND - DECORATIVE SEASONAL OVERLAY */}

        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-20 sm:h-[88px] overflow-hidden"
          aria-hidden="true"
        >
          <img
            src="https://res.cloudinary.com/drnrbfltr/image/upload/v1796390711/Festive_Christmas_Garland_Header_ccwuhn.png"
            alt=""
            className="h-full w-full object-fill"
          />
        </div>

        {/* SANTA WALKING ACROSS THE HEADER */}

        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-20 sm:h-[88px] overflow-hidden"
          aria-hidden="true"
        >
          <img
            src="/santa-walking.gif"
            alt=""
            className="eli7-santa-walker absolute bottom-0 left-0 h-[54px] w-[42px] sm:h-[72px] sm:w-[56px] object-contain"
          />
        </div>

        {/* MAIN HEADER */}

        <div className="relative z-[2] max-w-7xl mx-auto px-3 sm:px-6 min-h-20 flex items-center justify-between gap-2">

          {/* LOGO */}

          <Link
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-2 sm:gap-3 shrink-0 group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">

              <Image
                src="https://res.cloudinary.com/drnrbfltr/image/upload/v1793762135/a_clean_vector_style_sticker_emoji_illustration_on_bnu77d.png"
                alt="ELI7 Foundation Logo"
                width={48}
                height={48}
                priority
                className="w-full h-full object-contain"
              />

            </div>

            <div className="flex items-center gap-1 sm:gap-2 min-w-0">

              <span
                translate="no"
                className="notranslate font-extrabold text-xl sm:text-2xl text-[#293241] tracking-tight"
              >
                ELI7
              </span>

              <span
                translate="no"
                className="notranslate bg-[#00897B] text-white font-extrabold text-[9px] sm:text-xs uppercase px-1.5 sm:px-2 py-1 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] whitespace-nowrap"
              >
                FOUNDATION
              </span>

            </div>

          </Link>

          {/* ============================================
              DESKTOP NAVIGATION
          ============================================ */}

          <nav
            data-desktop-dropdown
            className="hidden lg:flex items-center gap-4 xl:gap-5"
            aria-label="Main navigation"
          >

            {navigation.map(item => {

              // DROPDOWN NAVIGATION ITEMS

              if (item.items) {
                const active = isDropdownActive(
                  item.items
                );

                const expanded =
                  desktopDropdown === item.name;

                return (
                  <button
                    key={item.name}
                    type="button"
                    onMouseEnter={() => {
                      if (desktopDropdown !== item.name) {
                        setDesktopCommunityOpen(false);
                        setDesktopDropdown(item.name);
                      }
                    }}
                    onClick={() => {
                      setDesktopCommunityOpen(false);
                      setDesktopDropdown(item.name);
                    }}
                    aria-expanded={expanded}
                    aria-controls="desktop-horizontal-menu"
                    className={`flex items-center gap-1 font-bold text-sm whitespace-nowrap py-3 transition-colors ${
                      active || expanded ? 'text-[#C62828]' : 'text-[#0A0A0A] hover:text-[#C62828]'
                    }`}
                  >
                    {item.name}
                    <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                );
              }

              // REGULAR NAVIGATION LINKS

              if (!item.href) return null;

              return (
                <Link
                  key={item.name}
                  onMouseEnter={() => { setDesktopDropdown(null); setDesktopCommunityOpen(false); }}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={
                    isActive(item.href)
                      ? 'page'
                      : undefined
                  }
                  className={`font-bold text-sm whitespace-nowrap transition-colors ${
                    isActive(item.href)
                      ? 'text-[#C62828]'
                      : 'text-[#0A0A0A] hover:text-[#C62828]'
                  }`}
                >

                  {item.name}

                </Link>
              );

            })}

          </nav>

          {/* DESKTOP DONATE NOW BUTTON */}

          <Link
            href="/donate"
            onClick={closeMenu}
            className="hidden lg:flex shrink-0 items-center gap-2 bg-[#C62828] text-white font-bold text-sm px-4 xl:px-5 py-2.5 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[5px_5px_0px_#0A0A0A] transition-all"
          >

            <Heart className="w-4 h-4 fill-current" />

            Donate Now

          </Link>

          {/* GOOGLE TRANSLATE - ALWAYS IN THE MAIN HEADER */}

          <div
            className="gtranslate_wrapper shrink-0"
            aria-label="Select website language"
          />

          {/* MOBILE MENU BUTTON */}

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setIsOpen(prev => !prev)}
            className="lg:hidden shrink-0 p-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
            aria-label={
              isOpen ? 'Close menu' : 'Open menu'
            }
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >

            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}

          </button>

        </div>

        {/* FULL-WIDTH DESKTOP HORIZONTAL NAVIGATION */}
        {desktopDropdown && (
          <div id="desktop-horizontal-menu" data-desktop-dropdown className="hidden lg:block relative z-[10] border-t-2 border-[#0A0A0A] bg-[#293241] text-white">
            <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
              {navigation.find(item => item.name === desktopDropdown)?.items?.map(link =>
                link.href === '/communities' ? (
                  <button key={link.href} type="button" aria-expanded={desktopCommunityOpen} aria-controls="desktop-community-menu" onMouseEnter={() => setDesktopCommunityOpen(true)} onClick={() => setDesktopCommunityOpen(true)} className="flex items-center gap-2 py-2 font-bold text-sm hover:text-[#8DE8C8]">
                    Start a Community <ChevronDown className={`w-4 h-4 ${desktopCommunityOpen ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <Link key={link.href} href={link.href} onClick={closeMenu} aria-current={isActive(link.href) ? 'page' : undefined} className={`py-2 font-semibold text-sm hover:text-[#8DE8C8] ${isActive(link.href) ? 'underline underline-offset-4' : ''}`}>{link.name}</Link>
                )
              )}
            </div>
            {desktopDropdown === 'Get Involved' && desktopCommunityOpen && (
              <div id="desktop-community-menu" className="bg-[#F4F1EA] text-[#293241] border-t-2 border-[#0A0A0A]">
                <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap justify-center gap-x-8 gap-y-2">
                  {communityLinks.map(link => <Link key={link.href} href={link.href} onClick={closeMenu} aria-current={isActive(link.href) ? 'page' : undefined} className={`py-2 text-sm font-bold hover:text-[#00897B] ${isActive(link.href) ? 'text-[#C62828]' : ''}`}>{link.name}</Link>)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================
            MOBILE NAVIGATION
        ============================================ */}

        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-label="Mobile navigation"
          aria-modal="true"
          aria-hidden={!isOpen}
          inert={!isOpen}
          className={`lg:hidden fixed top-20 left-0 right-0 bottom-0 bg-[#FFFFFE] z-[70] overflow-y-auto border-b-2 border-[#0A0A0A] transition-all duration-300 ease-in-out ${
            isOpen
              ? 'max-h-[100vh] opacity-100 visible'
              : 'max-h-0 opacity-0 invisible pointer-events-none border-b-0'
          }`}
        >

          <div className="px-6 py-6 pb-12 max-w-2xl mx-auto">

            {navigation.map(item => {

              // MOBILE DROPDOWN NAVIGATION

              if (item.items) {
                const expanded =
                  mobileDropdown === item.name;

                const active =
                  isDropdownActive(item.items);

                const dropdownId =
                  `mobile-dropdown-${item.name
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`;

                return (

                  <div
                    key={item.name}
                    className="border-b border-[#0A0A0A]/10"
                  >

                    <button
                      type="button"
                      onClick={() =>
                        toggleMobileDropdown(item.name)
                      }
                      aria-expanded={expanded}
                      aria-controls={dropdownId}
                      className={`w-full flex items-center justify-between py-4 font-bold text-base transition-colors ${
                        active
                          ? 'text-[#C62828]'
                          : 'text-[#293241]'
                      }`}
                    >

                      {item.name}

                      <ChevronDown
                        className={`w-5 h-5 transition-transform duration-200 ${
                          expanded
                            ? 'rotate-180'
                            : ''
                        }`}
                      />

                    </button>

                    <div
                      id={dropdownId}
                      aria-hidden={!expanded}
                      inert={!expanded}
                      className={`grid transition-all duration-300 ease-in-out ${
                        expanded
                          ? 'grid-rows-[1fr] opacity-100 pb-3'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >

                      <div className="overflow-hidden">

                        <div className="ml-3 pl-4 border-l-2 border-[#00897B] space-y-1">

                          {item.items.map(link => link.href === '/communities' ? (
                            <div key={link.href}>
                              <button type="button" aria-expanded={mobileCommunityOpen} aria-controls="mobile-community-menu" onClick={() => setMobileCommunityOpen(v => !v)} className="w-full flex items-center justify-between py-3 px-3 text-sm font-semibold text-[#293241]">
                                Start a Community <ChevronDown className={`w-4 h-4 ${mobileCommunityOpen ? 'rotate-180' : ''}`} />
                              </button>
                              {mobileCommunityOpen && <div id="mobile-community-menu" className="ml-3 pl-3 border-l-2 border-[#00897B]">
                                {communityLinks.map(child => <Link key={child.href} href={child.href} onClick={closeMenu} aria-current={isActive(child.href) ? 'page' : undefined} className={`block py-3 px-3 text-sm font-semibold ${isActive(child.href) ? 'text-[#C62828]' : 'text-[#293241]'}`}>{child.name}</Link>)}
                              </div>}
                            </div>
                          ) : (
                            <Link key={link.href} href={link.href} onClick={closeMenu} aria-current={isActive(link.href) ? 'page' : undefined} className={`block py-3 px-3 text-sm font-semibold transition-colors ${isActive(link.href) ? 'text-[#C62828] bg-[#C62828]/5' : 'text-[#293241] hover:text-[#C62828]'}`}>{link.name}</Link>
                          ))}

                        </div>

                      </div>

                    </div>

                  </div>

                );
              }

              // MOBILE REGULAR NAVIGATION LINKS

              if (!item.href) return null;

              return (

                <Link
                  key={item.name}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={
                    isActive(item.href)
                      ? 'page'
                      : undefined
                  }
                  className={`block py-4 border-b border-[#0A0A0A]/10 font-bold text-base transition-colors ${
                    isActive(item.href)
                      ? 'text-[#C62828]'
                      : 'text-[#293241]'
                  }`}
                >

                  {item.name}

                </Link>

              );

            })}

            {/* MOBILE DONATE BUTTON */}

            <div className="pt-7">

              <Link
                href="/donate"
                onClick={closeMenu}
                className="w-full bg-[#C62828] text-white font-bold text-center py-4 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center gap-2 hover:bg-red-700 transition-colors"
              >

                <Heart className="w-5 h-5 fill-current" />

                Donate Now

              </Link>

            </div>

            <p className="text-center text-xs text-[#293241]/50 mt-8">
              Women-led. Be the change you want to see.
            </p>

          </div>

        </div>

      </header>

      {/* ============================================
          GOOGLE TRANSLATE & SEASONAL STYLING
      ============================================ */}

      <style jsx global>{`

        @keyframes eli7-santa-walk-across {
          0% {
            transform: translateX(-90px);
          }

          100% {
            transform: translateX(calc(100vw + 100px));
          }
        }

        .eli7-santa-walker {
          animation: eli7-santa-walk-across 32s linear infinite;
          will-change: transform;
        }

        @media (max-width: 640px) {
          .eli7-santa-walker {
            animation-duration: 24s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .eli7-santa-walker {
            animation: none;
            transform: translateX(12px);
          }
        }

        .gtranslate_wrapper {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          min-width: 0 !important;
          flex-shrink: 0 !important;
          z-index: 80 !important;
          visibility: visible !important;
          opacity: 1 !important;
        }

        .gtranslate_wrapper select {
          display: block !important;
          visibility: visible !important;
          opacity: 1 !important;
          font-family: inherit !important;
          font-size: 12px !important;
          font-weight: 700 !important;
          color: #293241 !important;
          background-color: #fffffe !important;
          border: 2px solid #0a0a0a !important;
          border-radius: 0 !important;
          padding: 7px 18px 7px 6px !important;
          max-width: 105px;
          width: 100%;
          cursor: pointer;
          outline-offset: 2px;
        }

        .gtranslate_wrapper select:focus {
          outline: 2px solid #00897b;
        }

        @media (max-width: 480px) {
          .gtranslate_wrapper select {
            max-width: 82px;
            font-size: 10px !important;
            padding: 6px 14px 6px 5px !important;
          }
        }

        @media (max-width: 360px) {
          .gtranslate_wrapper select {
            max-width: 70px;
            font-size: 9px !important;
            padding: 5px 10px 5px 4px !important;
          }
        }

      `}</style>
    </>
  );
}
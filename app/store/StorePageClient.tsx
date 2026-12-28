
'use client';

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';

import { supabase } from '@/lib/supabase/client';
import { StoreProduct } from '@/types';
import StoreFront from '../../components/store/StoreFront';

import Image from 'next/image';
import Link from 'next/link';

import {
  X,
  Heart,
  ArrowRight,
  ArrowDown,
  ArrowLeft,
  ShoppingBag,
  Shirt,
  Search,
  Sparkles,
  ShieldCheck,
  HandHeart,
  Globe2,
  BookOpen,
  Loader2,
  AlertCircle,
  RefreshCw,
  Download,
  SlidersHorizontal,
  Package,
  ChevronRight,
  Play,
  Pause,
  Video,
  ExternalLink,
} from 'lucide-react';

// ==================================================
// STORE CONFIGURATION
// ==================================================

const PARTNER_LOGO =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1787826175/ChatGPT_Image_Aug_27_2026_11_10_03_AM_txadns.png';

const FOUNDATION_LOGO = '/logo.png';

const CAMPAIGN_URL = '/make-love-contagious';

// Paste your YouTube video URL here when available.

const STORE_VIDEO_URL: string = '';

// The existing partnership logo is the video cover.

const STORE_VIDEO_COVER = PARTNER_LOGO;

const STORE_SCROLL_KEY = 'eli7-store-scroll-position';

const CAMPAIGN_INTERVAL = 4000;

// ==================================================
// CAMPAIGN MESSAGES
// ==================================================

const CAMPAIGN_MESSAGES = [
  {
    firstLine: 'Do you',
    secondLine: 'need a pad?',
  },
  {
    firstLine: 'Do you',
    secondLine: 'need a meal?',
  },
  {
    firstLine: 'Do you',
    secondLine: 'need clothes?',
  },
  {
    firstLine: 'Do you',
    secondLine: 'need footwear?',
  },
  {
    firstLine: 'Do you',
    secondLine: 'need a book?',
  },
  {
    firstLine: 'Need someone',
    secondLine: 'to talk to?',
  },
  {
    firstLine: 'Do you',
    secondLine: 'need a hug?',
  },
];

// ==================================================
// SCROLL POSITION HELPERS
// ==================================================

function saveStoreScrollPosition() {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.setItem(
      STORE_SCROLL_KEY,
      JSON.stringify({
        pathname: window.location.pathname,
        search: window.location.search,
        position: window.scrollY,
      })
    );
  } catch {
    // The store remains usable if session storage
    // is unavailable.
  }
}

function readStoreScrollPosition() {
  if (typeof window === 'undefined') return null;

  try {
    const stored = window.sessionStorage.getItem(
      STORE_SCROLL_KEY
    );

    if (!stored) return null;

    const data = JSON.parse(stored);

    if (
      data.pathname !== '/store' ||
      typeof data.position !== 'number' ||
      !Number.isFinite(data.position)
    ) {
      return null;
    }

    return {
      position: Math.max(0, data.position),
      search: String(data.search || ''),
    };
  } catch {
    return null;
  }
}

// ==================================================
// YOUTUBE VIDEO HELPER
// ==================================================

function getYouTubeVideoId(value: string) {
  const input = value.trim();

  if (!input) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const url = new URL(input);

    const hostname = url.hostname
      .toLowerCase()
      .replace(/^www\./, '');

    let videoId: string | null = null;

    if (hostname === 'youtu.be') {
      videoId = url.pathname.split('/')[1] || null;
    }

    if (
      hostname === 'youtube.com' ||
      hostname === 'm.youtube.com' ||
      hostname === 'youtube-nocookie.com'
    ) {
      videoId = url.searchParams.get('v');

      if (!videoId) {
        const parts = url.pathname
          .split('/')
          .filter(Boolean);

        if (
          ['embed', 'shorts', 'live'].includes(parts[0])
        ) {
          videoId = parts[1] || null;
        }
      }
    }

    return videoId &&
      /^[a-zA-Z0-9_-]{11}$/.test(videoId)
      ? videoId
      : null;
  } catch {
    return null;
  }
}

// ==================================================
// PRODUCT IMAGE HELPER
// ==================================================

function getProductImage(product: StoreProduct) {
  const firstColorImage = product.colors
    ?.map((color) => product.color_images?.[color])
    .find((image) => Boolean(image));

  return firstColorImage || product.image_url;
}

// ==================================================
// HERO MERCHANDISE SHOWCASE
// ==================================================

type HeroSlide = {
  productId: string;
  title: string;
  image: string;
};

const HERO_SLIDE_INTERVAL = 5500;

function buildHeroSlides(products: StoreProduct[]): HeroSlide[] {
  const slides: HeroSlide[] = [];
  const usedImages = new Set<string>();

  function addSlide(
    product: StoreProduct,
    image?: string | null,
    color?: string
  ) {
    const url = typeof image === 'string' ? image.trim() : '';
    if (!url || usedImages.has(url) || slides.length >= 8) return;

    usedImages.add(url);
    slides.push({
      productId: product.id,
      title: color ? `${product.title} — ${color}` : product.title,
      image: url,
    });
  }

  const isClothing = (product: StoreProduct) =>
    /hoodie|shirt|sweatshirt|jacket|apparel|clothing|wear|polo|top/i.test(
      `${product.category} ${product.title}`
    );

  // Feature apparel first, followed by the other merchandise.
  const orderedProducts = [
    ...products.filter(isClothing),
    ...products.filter((product) => !isClothing(product)),
  ];

  // Show distinct products before displaying alternate colours.
  for (const product of orderedProducts) {
    addSlide(product, getProductImage(product));
  }

  for (const product of orderedProducts) {
    for (const color of product.colors || []) {
      addSlide(product, product.color_images?.[color], color);
    }
  }

  return slides;
}

// ==================================================
// TYPEWRITER SCRIPTURE
// ==================================================

function TypewriterQuote() {
  const fullText =
    '“And why take ye thought for raiment? Consider the lilies of the field, how they grow; they toil not, neither do they spin: And yet I say unto you, That even Solomon in all his glory was not arrayed like one of these.”';

  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reduceMotion) {
      setDisplayedText(fullText);
      setIsComplete(true);
      return;
    }

    let i = 0;

    const timer = window.setInterval(() => {
      if (i < fullText.length) {
        i++;
        setDisplayedText(fullText.substring(0, i));
      } else {
        setIsComplete(true);
        window.clearInterval(timer);
      }
    }, 25);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-5">

      <blockquote className="italic text-lg md:text-xl text-[#293241] leading-relaxed font-serif text-center min-h-[160px]">

        <span>{displayedText}</span>

        {!isComplete && (
          <span className="inline-block w-1.5 h-5 bg-[#008066] ml-1 animate-pulse" />
        )}

      </blockquote>

      <p className="text-xs uppercase tracking-[0.2em] text-[#008066] font-bold text-center">
        Matthew 6:28–29 · KJV
      </p>

    </div>
  );
}

// ==================================================
// MAKE LOVE CONTAGIOUS CAMPAIGN
// ==================================================

function MakeLoveContagiousBanner() {
  const [activeMessage, setActiveMessage] = useState(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const updatePreference = () => {
      setReducedMotion(media.matches);
    };

    updatePreference();

    media.addEventListener(
      'change',
      updatePreference
    );

    return () => {
      media.removeEventListener(
        'change',
        updatePreference
      );
    };
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;

    const timer = window.setTimeout(() => {
      setActiveMessage(
        (previous) =>
          (previous + 1) % CAMPAIGN_MESSAGES.length
      );

      setAnimationKey((previous) => previous + 1);
    }, CAMPAIGN_INTERVAL);

    return () => window.clearTimeout(timer);
  }, [
    activeMessage,
    animationKey,
    paused,
    reducedMotion,
  ]);

  function selectMessage(index: number) {
    setActiveMessage(index);
    setAnimationKey((previous) => previous + 1);
  }

  const currentMessage =
    CAMPAIGN_MESSAGES[activeMessage];

  return (
    <section className="relative bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] overflow-hidden">

      <div className="grid lg:grid-cols-[1.1fr_0.9fr]">

        {/* CAMPAIGN CONTENT */}

        <div className="p-6 sm:p-9 lg:p-12 space-y-6">

          <div className="inline-flex items-center gap-2 bg-[#F4F1EA] border border-[#0A0A0A] px-3 py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#293241]">

            <Globe2 className="w-4 h-4 text-[#008066] shrink-0" />

            A Global Movement by ELI7 Foundation

          </div>

          <div className="space-y-4">

            <h2 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[0.95] tracking-tight text-[#293241]">

              Make Love

              <span className="block text-[#008066]">
                Contagious.
              </span>

            </h2>

            <h3 className="text-lg sm:text-xl font-bold text-[#293241]">
              Everyone has something to give.
            </h3>

            <p className="text-sm sm:text-base text-[#293241]/75 leading-relaxed max-w-xl">

              Make your willingness to give visible.
              Create a personalized message of love,
              download your printable artwork for free
              and inspire kindness wherever you go.

              Print it yourself or let us create your
              personalized T-shirt.

            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <Link
              href={CAMPAIGN_URL}
              onClick={saveStoreScrollPosition}
              className="group inline-flex items-center justify-center gap-3 bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] px-5 py-3.5 text-sm font-bold hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >

              <Sparkles className="w-4 h-4" />

              Create Your Design

              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

            </Link>

            <Link
              href={CAMPAIGN_URL}
              onClick={saveStoreScrollPosition}
              className="inline-flex items-center justify-center gap-2 bg-[#FFFFFE] text-[#293241] border-2 border-[#0A0A0A] px-5 py-3.5 text-sm font-bold hover:bg-[#F4F1EA] transition-colors"
            >

              <Shirt className="w-4 h-4" />

              Order Your T-shirt

            </Link>

          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-4 border-t border-[#0A0A0A]/15">

            <span className="flex items-center gap-2 text-xs font-bold text-[#008066]">

              <Download className="w-4 h-4" />

              Free Artwork

            </span>

            <span className="flex items-center gap-2 text-xs font-bold text-[#008066]">

              <Heart className="w-4 h-4" />

              No Purchase Necessary

            </span>

          </div>

        </div>

        {/* ORIGINAL ANIMATED ARTWORK SHOWCASE */}

        <div className="relative min-h-[340px] sm:min-h-[420px] bg-[#008066] border-t-2 lg:border-t-0 lg:border-l-2 border-[#0A0A0A] flex items-center justify-center p-8 overflow-hidden">

          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                'radial-gradient(#FFFFFF 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          />

          <div
            aria-hidden="true"
            className="absolute w-[330px] h-[330px] rounded-full border border-white/20"
          />

          <div
            aria-hidden="true"
            className="absolute w-[420px] h-[420px] rounded-full border border-white/10"
          />

          <div className="relative z-10 w-full max-w-[310px]">

            <div className="absolute -top-4 -right-3 z-20 bg-[#C62828] text-white border-2 border-[#0A0A0A] px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider rotate-3 shadow-[3px_3px_0px_#0A0A0A]">

              Wear What You Can Give

            </div>

            {/* ORIGINAL TILTED CARD */}

            <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] shadow-[9px_9px_0px_#0A0A0A] p-7 sm:p-9 text-center space-y-6 rotate-[-3deg] hover:rotate-0 transition-transform duration-500">

              <div className="text-[#008066] font-extrabold leading-tight text-sm uppercase">

                Make Love

                <span className="block">
                  Contagious.
                </span>

              </div>

              <div className="w-12 h-1 bg-[#C62828] mx-auto" />

              {/* AUTOMATICALLY ROTATING MESSAGE */}

              <div
                className="relative h-[105px] sm:h-[115px] flex items-center justify-center overflow-hidden"
                aria-live="off"
              >

                <h3
                  key={animationKey}
                  className="campaign-message-slide w-full text-[clamp(1.35rem,5vw,2rem)] sm:text-[2rem] font-extrabold leading-[1.05] text-[#008066] uppercase break-words"
                >

                  <span className="block">
                    {currentMessage.firstLine}
                  </span>

                  <span className="block">
                    {currentMessage.secondLine}
                  </span>

                </h3>

              </div>

              <p className="font-bold text-[#008066]">
                Please, ask me.
              </p>

              <div className="flex flex-col items-center gap-2 pt-2">

                <img
                  src={FOUNDATION_LOGO}
                  alt="ELI7 Foundation"
                  loading="lazy"
                  className="w-12 h-12 object-contain"
                />

                <p className="text-[8px] uppercase font-bold tracking-wider text-[#008066]">
                  An ELI7 Foundation Initiative
                </p>

              </div>

            </div>

            {/* SLIDE INDICATORS */}

            <div className="relative z-20 flex items-center justify-center gap-1 mt-6">

              {CAMPAIGN_MESSAGES.map((message, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => selectMessage(index)}
                  aria-label={`Show message: ${message.firstLine} ${message.secondLine}`}
                  aria-pressed={activeMessage === index}
                  className="flex items-center justify-center w-6 h-6 cursor-pointer"
                >

                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      activeMessage === index
                        ? 'w-5 bg-white'
                        : 'w-2 bg-white/40 hover:bg-white/80'
                    }`}
                  />

                </button>
              ))}

              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() =>
                    setPaused((previous) => !previous)
                  }
                  aria-label={
                    paused
                      ? 'Resume campaign messages'
                      : 'Pause campaign messages'
                  }
                  className="ml-1 w-7 h-7 flex items-center justify-center text-white/80 hover:text-white transition-colors"
                >

                  {paused ? (
                    <Play className="w-3.5 h-3.5" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}

                </button>
              )}

            </div>

            <p className="text-center text-white/90 text-xs font-medium mt-3">

              Your message. Your kindness. Your impact.

            </p>

          </div>

        </div>

      </div>

    </section>
  );
}

// ==================================================
// MERCHANDISE VIDEO SECTION
// ==================================================

function StoreVideoSection() {
  const [isPlaying, setIsPlaying] = useState(false);

  const videoId = useMemo(
    () => getYouTubeVideoId(STORE_VIDEO_URL),
    []
  );

  const embedUrl = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`
    : '';

  return (
    <section
      id="store-video"
      className="space-y-7 scroll-mt-28"
    >

      {/* VIDEO SECTION HEADING */}

      <div className="space-y-3 max-w-3xl">

        <div className="inline-flex items-center gap-2 text-[#008066] text-xs font-bold uppercase tracking-[0.18em]">

          <Video className="w-4 h-4" />

          Behind the Merchandise

        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight tracking-tight text-[#293241]">

          More Than What
          <span className="block text-[#008066]">
            We Wear.
          </span>

        </h2>

        <p className="text-sm md:text-base leading-relaxed text-[#293241]/75 max-w-2xl">

          Discover the story behind our merchandise,
          the purpose of our partnership with Arrayed
          Like None, and how what we wear can become
          a meaningful expression of love, generosity
          and humanitarian impact.

        </p>

      </div>

      {/* VIDEO CONTAINER */}

      <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] overflow-hidden">

        <div className="relative aspect-video w-full bg-[#F4F1EA] overflow-hidden">

          {isPlaying && videoId ? (

            /* YOUTUBE PLAYER */

            <iframe
              src={embedUrl}
              title="The Story Behind Our Merchandise — ELI7 Foundation"
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />

          ) : (

            /* VIDEO COVER */

            <div className="absolute inset-0 flex items-center justify-center overflow-hidden">

              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage:
                    'radial-gradient(#008066 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              <div
                aria-hidden="true"
                className="absolute w-[280px] h-[280px] md:w-[480px] md:h-[480px] rounded-full border border-[#008066]/10"
              />

              <div
                aria-hidden="true"
                className="absolute w-[220px] h-[220px] md:w-[380px] md:h-[380px] rounded-full border border-[#008066]/10"
              />

              <div className="relative z-10 flex flex-col items-center justify-center gap-4 sm:gap-6 px-6">

                <Image
                  src={STORE_VIDEO_COVER}
                  alt="Arrayed Like None — Merchandise Video Cover"
                  width={420}
                  height={160}
                  className="w-[160px] sm:w-[240px] md:w-[340px] h-auto object-contain"
                />

                {videoId ? (

                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    aria-label="Play merchandise video"
                    className="group relative flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:scale-110 hover:bg-[#293241] transition-all duration-300"
                  >

                    <span
                      aria-hidden="true"
                      className="absolute inset-[-7px] rounded-full border border-[#008066]/40 store-play-ring"
                    />

                    <Play
                      fill="currentColor"
                      className="w-6 h-6 sm:w-8 sm:h-8 ml-1"
                    />

                  </button>

                ) : (

                  <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#008066]/70 text-white border-2 border-[#0A0A0A] flex items-center justify-center">

                    <Video className="w-6 h-6 sm:w-8 sm:h-8" />

                  </div>

                )}

                <p className="text-[9px] sm:text-xs uppercase tracking-[0.2em] font-bold text-[#008066] text-center">

                  {videoId
                    ? 'Watch Our Story'
                    : 'Our Video Is Coming Soon'}

                </p>

              </div>

              <div className="absolute top-3 left-3 sm:top-5 sm:left-5 bg-[#FFFFFE] border border-[#0A0A0A] px-2.5 py-1.5 flex items-center gap-2">

                <span className="w-2 h-2 rounded-full bg-[#C62828]" />

                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#293241]">

                  ELI7 Foundation

                </span>

              </div>

              <div className="hidden sm:flex absolute bottom-5 right-5 items-center gap-2 text-[#293241]/70">

                <Video className="w-4 h-4" />

                <span className="text-[10px] uppercase tracking-wider font-bold">

                  Official Store Video

                </span>

              </div>

            </div>

          )}

        </div>

        {/* VIDEO INFORMATION BAR */}

        <div className="border-t-2 border-[#0A0A0A] p-5 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">

          <div className="flex items-start gap-4">

            <div className="w-11 h-11 shrink-0 bg-[#F4F1EA] border border-[#0A0A0A] flex items-center justify-center">

              <Video className="w-5 h-5 text-[#008066]" />

            </div>

            <div className="space-y-2">

              <h3 className="text-base md:text-lg font-extrabold text-[#293241]">

                The Story Behind Our Merchandise

              </h3>

              <p className="text-xs sm:text-sm leading-relaxed text-[#293241]/70">

                ELI7 Foundation in partnership with
                Arrayed Like None.

              </p>

            </div>

          </div>

          {videoId && (

            <div className="flex flex-wrap items-center gap-3">

              {isPlaying && (
                <button
                  type="button"
                  onClick={() => setIsPlaying(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#293241] bg-[#F4F1EA] border border-[#0A0A0A] hover:bg-[#E8E5DE] transition-colors"
                >

                  <X className="w-4 h-4" />

                  Close Player

                </button>
              )}

              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#C62828] border border-[#0A0A0A] hover:bg-[#A91F1F] transition-colors"
              >

                <Play className="w-4 h-4" />

                Watch on YouTube

                <ExternalLink className="w-3 h-3" />

              </a>

            </div>

          )}

        </div>

      </div>

    </section>
  );
}

// ==================================================
// MAIN STORE PAGE
// ==================================================

export default function StorePageContainer() {
  const [products, setProducts] = useState<StoreProduct[]>([]);

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [viewAbout, setViewAbout] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const pendingRestore = useRef<number | null>(null);
  const aboutReturnPosition = useRef(0);
  const navigationReady = useRef(false);
  const quoteTriggerRef = useRef<HTMLButtonElement | null>(null);

  // ------------------------------------------------
  // FETCH EXISTING STORE PRODUCTS
  // ------------------------------------------------

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError('');

      const { data, error } = await supabase
        .from('store_products')
        .select('*')
        .eq('is_available', true)
        .order('created_at', {
          ascending: false,
        });

      if (error) {
        console.error(
          'Store products fetch failed:',
          {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code,
          }
        );

        setFetchError(
          'We could not load our merchandise. Please try again.'
        );

        return;
      }

      setProducts(
        (data || []) as StoreProduct[]
      );

    } catch (err) {
      console.error(
        'Unexpected error fetching store products:',
        err
      );

      setFetchError(
        'Something went wrong while loading the store.'
      );

    } finally {
      setLoading(false);
    }
  }, []);

  // ------------------------------------------------
  // INITIALIZE STORE NAVIGATION
  // ------------------------------------------------

  useEffect(() => {
    const checkView = () => {
      const searchParams = new URLSearchParams(
        window.location.search
      );

      setViewAbout(
        searchParams.get('view') === 'about'
      );
    };

    checkView();

    const historyState = window.history.state;

    const savedPosition =
      readStoreScrollPosition();

    const navigationEntry =
      performance.getEntriesByType(
        'navigation'
      )[0] as PerformanceNavigationTiming | undefined;

    const isHistoryReturn =
      navigationEntry?.type === 'back_forward';

    const historyPosition =
      historyState?.eli7StoreScroll;

    if (
      typeof historyPosition === 'number' &&
      Number.isFinite(historyPosition)
    ) {
      pendingRestore.current = Math.max(
        0,
        historyPosition
      );
    } else if (
      isHistoryReturn &&
      savedPosition &&
      savedPosition.search === window.location.search
    ) {
      pendingRestore.current =
        savedPosition.position;
    }

    navigationReady.current = true;

    fetchProducts();

    const handlePopState = (
      event: PopStateEvent
    ) => {
      checkView();

      const position =
        event.state?.eli7StoreScroll;

      if (
        typeof position === 'number' &&
        Number.isFinite(position)
      ) {
        pendingRestore.current =
          Math.max(0, position);
      } else {
        const saved =
          readStoreScrollPosition();

        pendingRestore.current =
          saved &&
          saved.search === window.location.search
            ? saved.position
            : 0;
      }

      if (window.location.pathname === '/store') {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (pendingRestore.current !== null) {
              window.scrollTo({
                top: pendingRestore.current,
                behavior: 'instant',
              });
            }
          });
        });
      }
    };

    const handlePageHide = () => {
      if (window.location.pathname === '/store') {
        saveStoreScrollPosition();
      }
    };

    window.addEventListener(
      'popstate',
      handlePopState
    );

    window.addEventListener(
      'pagehide',
      handlePageHide
    );

    return () => {
      window.removeEventListener(
        'popstate',
        handlePopState
      );

      window.removeEventListener(
        'pagehide',
        handlePageHide
      );
    };
  }, [fetchProducts]);

  // ------------------------------------------------
  // RESTORE SCROLL AFTER PRODUCTS HAVE LOADED
  // ------------------------------------------------

  useEffect(() => {
    if (
      loading ||
      !navigationReady.current ||
      pendingRestore.current === null
    ) {
      return;
    }

    const target = pendingRestore.current;

    let firstFrame = 0;
    let secondFrame = 0;
    let timeout = 0;
    let cancelled = false;

    const restore = () => {
      if (cancelled) return;

      window.scrollTo({
        top: target,
        behavior: 'instant',
      });
    };

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        restore();

        timeout = window.setTimeout(() => {
          restore();
          pendingRestore.current = null;
        }, 150);
      });
    });

    const cancelRestore = () => {
      cancelled = true;
      pendingRestore.current = null;
    };

    window.addEventListener(
      'wheel',
      cancelRestore,
      { passive: true }
    );

    window.addEventListener(
      'touchstart',
      cancelRestore,
      { passive: true }
    );

    window.addEventListener(
      'pointerdown',
      cancelRestore
    );

    window.addEventListener(
      'keydown',
      cancelRestore
    );

    return () => {
      cancelled = true;

      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(timeout);

      window.removeEventListener(
        'wheel',
        cancelRestore
      );

      window.removeEventListener(
        'touchstart',
        cancelRestore
      );

      window.removeEventListener(
        'pointerdown',
        cancelRestore
      );

      window.removeEventListener(
        'keydown',
        cancelRestore
      );
    };
  }, [loading, viewAbout]);

  // ------------------------------------------------
  // SAVE POSITION BEFORE LEAVING THE STORE
  // ------------------------------------------------

  useEffect(() => {
    function rememberPosition() {
      if (
        window.location.pathname !== '/store'
      ) {
        return;
      }

      saveStoreScrollPosition();

      window.history.replaceState(
        {
          ...window.history.state,
          eli7StoreScroll: window.scrollY,
        },
        '',
        window.location.href
      );
    }

    function handleNavigationClick(
      event: MouseEvent
    ) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;

      if (!(target instanceof Element)) return;

      const anchor = target.closest('a[href]');

      if (
        !(anchor instanceof HTMLAnchorElement)
      ) {
        return;
      }

      if (
        anchor.target === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return;
      }

      try {
        const destination = new URL(
          anchor.href,
          window.location.origin
        );

        if (
          destination.origin !==
          window.location.origin
        ) {
          return;
        }

        if (
          destination.pathname ===
            window.location.pathname &&
          destination.search ===
            window.location.search
        ) {
          return;
        }

        rememberPosition();

      } catch {
        // Ignore invalid navigation URLs.
      }
    }

    document.addEventListener(
      'click',
      handleNavigationClick,
      true
    );

    return () => {
      document.removeEventListener(
        'click',
        handleNavigationClick,
        true
      );
    };
  }, []);

  // ------------------------------------------------
  // SCRIPTURE MODAL KEYBOARD AND SCROLL HANDLING
  // ------------------------------------------------

  useEffect(() => {
    if (!showQuoteModal) return;

    const previousOverflow =
      document.body.style.overflow;

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === 'Escape') {
        setShowQuoteModal(false);
      }
    };

    document.body.style.overflow = 'hidden';

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        'keydown',
        handleKeyDown
      );

      quoteTriggerRef.current?.focus({
        preventScroll: true,
      });
    };
  }, [showQuoteModal]);

  // ------------------------------------------------
  // PRODUCT SEARCH AND SORTING
  // ------------------------------------------------

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = products.filter((product) => {
      if (!query) return true;

      const searchableText = [
        product.title,
        product.category,
        ...(product.colors || []),
        ...(product.sizes || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });

    switch (sortBy) {
      case 'price-low':
        return result.sort(
          (a, b) =>
            Number(a.price) - Number(b.price)
        );

      case 'price-high':
        return result.sort(
          (a, b) =>
            Number(b.price) - Number(a.price)
        );

      case 'name-az':
        return result.sort(
          (a, b) =>
            a.title.localeCompare(b.title)
        );

      case 'name-za':
        return result.sort(
          (a, b) =>
            b.title.localeCompare(a.title)
        );

      default:
        return result;
    }
  }, [products, search, sortBy]);

  // ------------------------------------------------
  // STORE ABOUT VIEW
  // ------------------------------------------------

  const toggleView = (
    isAbout: boolean,
    e?: React.MouseEvent
  ) => {
    if (e) e.preventDefault();

    if (isAbout) {
      aboutReturnPosition.current =
        window.scrollY;

      saveStoreScrollPosition();

      window.history.replaceState(
        {
          ...window.history.state,
          eli7StoreScroll: window.scrollY,
        },
        '',
        window.location.href
      );
    }

    const newUrl = isAbout
      ? '/store?view=about'
      : '/store';

    const targetPosition = isAbout
      ? 0
      : aboutReturnPosition.current;

    pendingRestore.current = targetPosition;

    window.history.pushState(
      {
        ...window.history.state,
        eli7StoreScroll: targetPosition,
      },
      '',
      newUrl
    );

    setViewAbout(isAbout);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({
          top: targetPosition,
          behavior: 'instant',
        });
      });
    });
  };

  // All hero images come from the available store products.
  const heroSlides = useMemo(() => buildHeroSlides(products), [products]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroHovered, setHeroHovered] = useState(false);
  const [heroReducedMotion, setHeroReducedMotion] = useState(false);
  const heroTouchStart = useRef<{ x: number; y: number } | null>(null);

  const heroCount = heroSlides.length;
  const activeHeroIndex = heroCount > 0 ? heroIndex % heroCount : 0;
  const heroSlide = heroSlides[activeHeroIndex];

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setHeroReducedMotion(media.matches);

    syncPreference();
    media.addEventListener('change', syncPreference);
    return () => media.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    if (
      heroCount < 2 ||
      heroPaused ||
      heroHovered ||
      heroReducedMotion ||
      viewAbout
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setHeroIndex((previous) => (previous + 1) % heroCount);
    }, HERO_SLIDE_INTERVAL);

    return () => window.clearTimeout(timer);
  }, [
    heroCount,
    heroIndex,
    heroPaused,
    heroHovered,
    heroReducedMotion,
    viewAbout,
  ]);

  function changeHeroSlide(direction: number) {
    if (heroCount < 2) return;

    // Let a customer browse at their own pace after manual navigation.
    setHeroPaused(true);
    setHeroIndex(
      (previous) => ((previous % heroCount) + direction + heroCount) % heroCount
    );
  }

  function handleHeroTouchStart(event: React.TouchEvent<HTMLElement>) {
    const target = event.target;

    if (
      event.touches.length !== 1 ||
      (target instanceof Element && target.closest('a, button'))
    ) {
      heroTouchStart.current = null;
      return;
    }

    const touch = event.touches[0];
    heroTouchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleHeroTouchEnd(event: React.TouchEvent<HTMLElement>) {
    const start = heroTouchStart.current;
    heroTouchStart.current = null;
    const touch = event.changedTouches[0];

    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      changeHeroSlide(dx < 0 ? 1 : -1);
    }
  }

  // ==================================================
  // ABOUT STORE DISPLAY
  // ==================================================

  if (viewAbout) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-16 space-y-10">

        <button
          type="button"
          onClick={(e) => toggleView(false, e)}
          className="inline-flex items-center gap-2 bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-4 py-3 text-sm font-bold hover:bg-[#F4F1EA] transition-colors"
        >

          <ArrowLeft className="w-4 h-4" />

          Back to Store

        </button>

        <header className="space-y-5">

          <div className="inline-flex items-center gap-2 bg-[#008066] text-white border border-[#0A0A0A] px-3 py-2 text-xs font-bold uppercase tracking-wider">

            <ShoppingBag className="w-4 h-4" />

            More Than Merchandise

          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold leading-tight tracking-tight text-[#293241]">

            About Our Store

            <span className="block text-[#008066]">
              & Partnership.
            </span>

          </h1>

          <p className="text-base md:text-lg text-[#293241]/75 leading-relaxed max-w-3xl">

            Welcome to our store! Every piece of
            merchandise you purchase is more than
            just an item—it is a direct form of
            support. In proud partnership with{' '}

            <strong>Arrayed Like None</strong>,

            {' '}we ensure that every supporter receives
            something truly authentic and unique.

          </p>

        </header>

        <div className="grid md:grid-cols-2 gap-6">

          <section className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-6 md:p-8 space-y-5">

            <ShieldCheck className="w-9 h-9 text-[#008066]" />

            <h2 className="text-2xl font-extrabold text-[#293241]">

              Unmatched Authenticity:
              Serialized QR Codes

            </h2>

            <p className="text-sm leading-relaxed text-[#293241]/80">

              We know how important trust is. That
              is why we are introducing a strict
              limitation on selected merchandise drops.

              For example, if we release a special
              sweatshirt, we may produce a limited
              run of exactly 300 pieces.

            </p>

            <p className="text-sm leading-relaxed text-[#293241]/80">

              Each item is assigned a unique serial
              number, from 001 to 300, embedded
              within a special QR code attached to
              the apparel.

              This helps supporters verify the item's
              official registration and authenticity.

            </p>

          </section>

          <section className="bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-6 md:p-8 space-y-5">

            <Heart className="w-9 h-9" />

            <h2 className="text-2xl font-extrabold">

              Interactive Goodwill Messages

            </h2>

            <p className="text-sm leading-relaxed text-white/90">

              When scanned with a smartphone, the
              unique QR code takes you directly to
              our official website.

            </p>

            <p className="text-sm leading-relaxed text-white/90">

              There, it will display a personalized
              message of goodwill, acknowledge your
              support and celebrate your connection
              to this cause.

            </p>

          </section>

        </div>

        {/* PARTNERSHIP */}

        <section className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-7 md:p-10">

          <div className="flex flex-col md:flex-row items-center justify-between gap-8">

            <div className="space-y-3">

              <p className="text-xs uppercase tracking-[0.2em] text-[#008066] font-bold">

                In Partnership With

              </p>

              <h2 className="text-3xl font-extrabold text-[#293241]">

                Arrayed Like None

              </h2>

              <p className="text-sm text-[#293241]/70 leading-relaxed max-w-lg">

                Merchandise with meaning, connecting
                your support to humanitarian impact
                and sustainable community development.

              </p>

            </div>

            <Image
              src={PARTNER_LOGO}
              alt="Arrayed Like None Logo"
              width={200}
              height={80}
              className="object-contain"
            />

          </div>

        </section>

        {/* CAMPAIGN INFORMATION */}

        <MakeLoveContagiousBanner />

        <p className="text-sm leading-relaxed text-[#293241]/70">

          Make Love Contagious is a separate,
          open-participation campaign. Its free
          downloadable artwork and personalized
          T-shirts are not part of the serialized
          QR merchandise system.

        </p>

        <StoreVideoSection />

        <StoreStyles />

      </main>
    );
  }

  // ==================================================
  // MAIN STORE DISPLAY
  // ==================================================

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12 md:space-y-16">

      {/* ==========================================
          COMMUNITY OUTREACH BANNER
      ========================================== */}

      <section
        className="relative bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] overflow-hidden touch-pan-y"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHeroHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setHeroHovered(false);
        }}
        onFocusCapture={(event) => {
          if (
            event.target.matches(':focus-visible') &&
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setHeroPaused(true);
          }
        }}
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
        onTouchCancel={() => {
          heroTouchStart.current = null;
        }}
      >

        {heroSlide && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-full lg:w-[44%] overflow-hidden pointer-events-none"
          >
            <div
              key={heroSlide.image}
              className="absolute inset-0 store-hero-image-enter"
            >
              <img
                src={heroSlide.image}
                alt=""
                className="w-full h-full object-cover object-center opacity-[0.20] lg:opacity-70"
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden';
                }}
              />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-[#008066] via-[#008066]/65 to-[#00664F]/35 lg:to-[#008066]/20" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 w-[350px] h-[350px] rounded-full border-[50px] border-white/5 pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="absolute -left-20 -bottom-40 w-[350px] h-[350px] rounded-full border-[50px] border-white/5 pointer-events-none"
        />

        <div className="relative z-10 p-6 sm:p-9 lg:p-12">

          <div className="grid lg:grid-cols-[1.5fr_0.5fr] items-center gap-5 lg:gap-8">

            <div className="space-y-5">

              <div className="inline-flex items-center gap-2 border border-white/50 px-3 py-2 text-[10px] sm:text-xs uppercase tracking-wider font-bold">

                <Heart className="w-4 h-4" />

                Shop With Purpose

              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">

                100% Proceeds to

                <span className="block">
                  Community Outreach.
                </span>

              </h1>

              <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-2xl">

                This is a support store, not a
                commercial enterprise. Every purchase
                you make directly funds our community
                outreaches, aids to persons with
                disabilities, menstrual hygiene kits
                and social initiatives, keeping some
                of our projects self-sustaining.

              </p>

              <div className="flex flex-wrap gap-3 pt-2">

                <a
                  href="#products-section"
                  className="inline-flex items-center gap-3 bg-[#FFFFFE] text-[#008066] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] px-5 py-3 text-sm font-extrabold hover:translate-y-[-2px] transition-transform"
                >

                  <ShoppingBag className="w-4 h-4" />

                  Explore Our Store

                  <ArrowDown className="w-4 h-4" />

                </a>

                <Link
                  href="/impact"
                  onClick={saveStoreScrollPosition}
                  className="inline-flex items-center gap-2 border border-white/60 px-5 py-3 text-sm font-bold hover:bg-white/10 transition-colors"
                >

                  Discover Our Impact

                  <ArrowRight className="w-4 h-4" />

                </Link>

              </div>

            </div>

            {heroSlide ? (
              <div className="min-w-0 flex flex-wrap items-center justify-between gap-2 lg:self-end lg:flex-col lg:items-end">
                <Link
                  href={`/store/${heroSlide.productId}`}
                  onClick={saveStoreScrollPosition}
                  className="min-w-0 max-w-full text-xs font-bold leading-snug text-white bg-black/35 px-2.5 py-2 border border-white/35 hover:underline break-words"
                  title={heroSlide.title}
                >
                  {heroSlide.title}
                </Link>

                {heroCount > 1 && (
                  <div
                    role="group"
                    aria-label="Browse merchandise images"
                    className="flex shrink-0 items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => changeHeroSlide(-1)}
                      aria-label="Previous merchandise image"
                      className="w-10 h-10 flex items-center justify-center bg-black/30 border border-white/60 hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    <span
                      aria-live={heroPaused || heroReducedMotion ? 'polite' : 'off'}
                      className="text-[11px] font-bold bg-black/30 px-2 py-1.5"
                    >
                      {activeHeroIndex + 1}/{heroCount}
                    </span>

                    <button
                      type="button"
                      onClick={() => changeHeroSlide(1)}
                      aria-label="Next merchandise image"
                      className="w-10 h-10 flex items-center justify-center bg-black/30 border border-white/60 hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {!heroReducedMotion && (
                      <button
                        type="button"
                        onClick={() => setHeroPaused((previous) => !previous)}
                        aria-label={heroPaused ? 'Resume merchandise slideshow' : 'Pause merchandise slideshow'}
                        className="w-10 h-10 flex items-center justify-center bg-black/30 border border-white/60 hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      >
                        {heroPaused ? (
                          <Play className="w-4 h-4" />
                        ) : (
                          <Pause className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:flex items-center justify-center">
                <div className="relative w-44 h-44 border-2 border-white/40 rounded-full flex items-center justify-center">
                  <div className="absolute inset-3 border border-white/25 rounded-full" />
                  <HandHeart strokeWidth={1.2} className="w-24 h-24 text-white" />
                </div>
              </div>
            )}

          </div>

        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-3 border-t border-white/30 bg-black/10">

          {[
            {
              icon: HandHeart,
              title: 'Humanitarian Impact',
            },
            {
              icon: Heart,
              title: 'Purpose-Driven Merchandise',
            },
            {
              icon: Globe2,
              title: 'Supporting Communities',
            },
          ].map((item, index) => (
            <div
              key={item.title}
              className={`flex items-center justify-center gap-3 p-4 text-xs sm:text-sm font-bold ${
                index > 0
                  ? 'border-t sm:border-t-0 sm:border-l border-white/25'
                  : ''
              }`}
            >

              <item.icon className="w-5 h-5 shrink-0" />

              {item.title}

            </div>
          ))}

        </div>

      </section>

      {/* ==========================================
          PRODUCT COLLECTION
      ========================================== */}

      <section
        id="products-section"
        className="scroll-mt-28 space-y-7"
      >

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">

          <div className="space-y-3">

            <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#008066]">

              Explore Our Merchandise

            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#293241] tracking-tight">

              The Collection.

            </h2>

            <p className="text-sm text-[#293241]/70 max-w-lg">

              Every item carries a purpose.
              Find something meaningful and become
              part of the impact.

            </p>

          </div>

          {!loading && !fetchError && (
            <div className="inline-flex items-center gap-2 self-start md:self-auto bg-[#FFFFFE] border border-[#0A0A0A] px-4 py-2 text-xs font-bold text-[#293241]">

              <ShoppingBag className="w-4 h-4 text-[#008066]" />

              {products.length}{' '}

              {products.length === 1
                ? 'Product'
                : 'Products'}{' '}

              Available

            </div>
          )}

        </div>

        {/* SEARCH AND SORTING */}

        {!loading && !fetchError && products.length > 0 && (

          <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-4 md:p-5 space-y-4">

            <div className="flex flex-col md:flex-row gap-3">

              <div className="relative flex-1">

                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#008066]" />

                <input
                  type="search"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search merchandise..."
                  aria-label="Search merchandise"
                  className="w-full bg-[#F4F1EA] border border-[#0A0A0A] px-12 py-3.5 text-sm text-[#293241] outline-none focus:ring-2 focus:ring-[#008066]/30"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-black/10"
                  >

                    <X className="w-4 h-4" />

                  </button>
                )}

              </div>

              <div className="relative md:min-w-[220px]">

                <SlidersHorizontal className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#008066] pointer-events-none" />

                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value)
                  }
                  aria-label="Sort merchandise"
                  className="w-full bg-[#FFFFFE] border border-[#0A0A0A] pl-11 pr-4 py-3.5 text-sm font-bold text-[#293241] outline-none focus:ring-2 focus:ring-[#008066]/30 cursor-pointer"
                >

                  <option value="newest">
                    Newest Arrivals
                  </option>

                  <option value="price-low">
                    Price: Low to High
                  </option>

                  <option value="price-high">
                    Price: High to Low
                  </option>

                  <option value="name-az">
                    Name: A–Z
                  </option>

                  <option value="name-za">
                    Name: Z–A
                  </option>

                </select>

              </div>

            </div>

            <div className="flex items-center justify-between gap-4">

              <p
                aria-live="polite"
                className="text-xs text-[#293241]/65 font-medium"
              >

                Showing {filteredProducts.length} of{' '}
                {products.length} products

              </p>

              {(search || sortBy !== 'newest') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSortBy('newest');
                  }}
                  className="text-xs font-bold text-[#008066] hover:underline"
                >

                  Reset Filters

                </button>
              )}

            </div>

          </div>

        )}

        {/* PRODUCT LOADING STATE */}

        {loading ? (

          <div
            role="status"
            className="space-y-6"
          >

            <div className="flex items-center justify-center gap-3 text-sm font-bold text-[#008066]">

              <Loader2 className="w-5 h-5 animate-spin" />

              Loading store products...

            </div>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">

              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] overflow-hidden animate-pulse"
                >

                  <div className="aspect-square bg-[#E8E5DE]" />

                  <div className="p-3 sm:p-4 space-y-2">

                    <div className="h-4 w-3/4 bg-[#E8E5DE]" />

                    <div className="h-4 w-1/2 bg-[#E8E5DE]" />

                  </div>

                </div>
              ))}

            </div>

          </div>

        ) : fetchError ? (

          /* ERROR STATE */

          <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-10 md:p-16 text-center space-y-5">

            <AlertCircle className="w-12 h-12 text-[#C62828] mx-auto" />

            <h3 className="text-xl font-extrabold text-[#293241]">

              Unable to Load Merchandise

            </h3>

            <p className="text-sm text-[#293241]/70">

              {fetchError}

            </p>

            <button
              type="button"
              onClick={fetchProducts}
              className="inline-flex items-center gap-2 bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-5 py-3 text-sm font-bold"
            >

              <RefreshCw className="w-4 h-4" />

              Try Again

            </button>

          </div>

        ) : filteredProducts.length === 0 ? (

          /* EMPTY STATE */

          <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-10 md:p-16 text-center space-y-5">

            <ShoppingBag className="w-12 h-12 mx-auto text-[#008066]/60" />

            <h3 className="text-xl font-extrabold text-[#293241]">

              {products.length === 0
                ? 'New Merchandise Coming Soon'
                : 'No Matching Products'}

            </h3>

            <p className="text-sm text-[#293241]/70 max-w-md mx-auto">

              {products.length === 0
                ? 'Our collection is currently empty. You can still participate in the Make Love Contagious movement.'
                : 'Try another search term or reset your filters to explore the entire collection.'}

            </p>

            {products.length > 0 ? (

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSortBy('newest');
                }}
                className="inline-flex items-center gap-2 bg-[#008066] text-white border-2 border-[#0A0A0A] px-5 py-3 text-sm font-bold"
              >

                Reset Filters

              </button>

            ) : (

              <Link
                href={CAMPAIGN_URL}
                onClick={saveStoreScrollPosition}
                className="inline-flex items-center gap-2 bg-[#008066] text-white border-2 border-[#0A0A0A] px-5 py-3 text-sm font-bold"
              >

                Create Free Artwork

                <ArrowRight className="w-4 h-4" />

              </Link>

            )}

          </div>

        ) : (

          /* EXISTING STOREFRONT COMPONENT */

          <StoreFront products={filteredProducts} />

        )}

      </section>

      {/* ==========================================
          MAKE LOVE CONTAGIOUS
      ========================================== */}

      <MakeLoveContagiousBanner />

      {/* ==========================================
          ARRAYED LIKE NONE PARTNERSHIP
      ========================================== */}

      <section className="space-y-10">

        <div className="grid lg:grid-cols-[1fr_0.8fr] items-center gap-8">

          <div className="space-y-5">

            <div className="inline-flex items-center gap-2 text-[#008066] text-xs font-bold uppercase tracking-[0.18em]">

              <Sparkles className="w-4 h-4" />

              Official Merchandise

            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight tracking-tight text-[#293241]">

              Support the Cause

              <span className="block text-[#008066]">
                With Every Purchase.
              </span>

            </h2>

            <p className="text-sm md:text-base text-[#293241]/75 leading-relaxed max-w-xl">

              Discover purpose-driven merchandise
              created in partnership with Arrayed
              Like None.

              Our serialized merchandise comes with
              a unique QR code and a personal message
              of gratitude.

            </p>

            <div className="flex flex-wrap items-center gap-3">

              <button
                type="button"
                onClick={(e) => toggleView(true, e)}
                className="inline-flex items-center gap-2 bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-5 py-3 text-sm font-bold text-[#293241] hover:bg-[#F4F1EA] transition-colors"
              >

                Learn About Our Store

                <ArrowRight className="w-4 h-4" />

              </button>

            </div>

          </div>

          {/* PARTNERSHIP LOGO */}

          <div className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-6 md:p-9 flex flex-col items-center text-center space-y-5">

            <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#293241]/60">

              In Proud Partnership With

            </p>

            <button
              ref={quoteTriggerRef}
              type="button"
              onClick={() => setShowQuoteModal(true)}
              className="group relative p-4 cursor-pointer"
              title="Click to view scripture"
              aria-label="View Arrayed Like None scripture"
            >

              <Image
                src={PARTNER_LOGO}
                alt="Arrayed Like None Logo"
                width={230}
                height={90}
                className="object-contain store-partner-glow group-hover:scale-105 transition-transform duration-300"
              />

            </button>

            <div className="w-12 h-0.5 bg-[#008066]" />

            <button
              type="button"
              onClick={() => setShowQuoteModal(true)}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#008066] hover:underline"
            >

              <BookOpen className="w-4 h-4" />

              Discover the Scripture Behind the Name

            </button>

          </div>

        </div>

        {/* TRUST INFORMATION */}

        <div className="grid sm:grid-cols-3 gap-4">

          {[
            {
              icon: ShieldCheck,
              title: 'Serialized Merchandise',
              description:
                'Unique serial references for eligible limited-edition merchandise.',
            },
            {
              icon: Heart,
              title: 'Meaningful Support',
              description:
                'Your purchases contribute to our humanitarian initiatives.',
            },
            {
              icon: Package,
              title: 'Purposeful Collections',
              description:
                'Explore merchandise that connects your support to a greater cause.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-[#FFFFFE] border-2 border-[#0A0A0A] p-5 flex items-start gap-4"
            >

              <div className="w-10 h-10 shrink-0 bg-[#F4F1EA] border border-[#0A0A0A] flex items-center justify-center">

                <item.icon className="w-5 h-5 text-[#008066]" />

              </div>

              <div className="space-y-2">

                <h3 className="text-sm font-extrabold text-[#293241]">

                  {item.title}

                </h3>

                <p className="text-xs leading-relaxed text-[#293241]/70">

                  {item.description}

                </p>

              </div>

            </div>
          ))}

        </div>

      </section>

      {/* ==========================================
          NEW MERCHANDISE VIDEO SECTION
          DIRECTLY BEFORE DONATION SECTION
      ========================================== */}

      <StoreVideoSection />

      {/* ==========================================
          CLOSING IMPACT AND DONATION SECTION
      ========================================== */}

      <section className="bg-[#293241] text-white border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-6 md:p-10">

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-7">

          <div className="flex items-start gap-4">

            <div className="w-12 h-12 shrink-0 border border-white/40 flex items-center justify-center">

              <HandHeart className="w-7 h-7" />

            </div>

            <div className="space-y-3">

              <h2 className="text-xl md:text-3xl font-extrabold">

                There is more than one way to give.

              </h2>

              <p className="text-sm text-white/75 leading-relaxed max-w-xl">

                Shop with purpose, support our
                humanitarian initiatives or simply
                make your willingness to give visible
                through Make Love Contagious.

              </p>

            </div>

          </div>

          <Link
            href="/donate"
            onClick={saveStoreScrollPosition}
            className="inline-flex items-center justify-center gap-3 bg-[#FFFFFE] text-[#293241] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] px-6 py-3.5 font-bold text-sm shrink-0 hover:bg-[#F4F1EA] transition-colors"
          >

            <Heart className="w-4 h-4 text-[#C62828]" />

            Support Our Work

            <ChevronRight className="w-4 h-4" />

          </Link>

        </div>

      </section>

      {/* ==========================================
          SCRIPTURE QUOTE MODAL
      ========================================== */}

      {showQuoteModal && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShowQuoteModal(false)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scripture-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="relative bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-9 space-y-7 text-center store-modal-enter"
          >

            <button
              type="button"
              autoFocus
              onClick={() =>
                setShowQuoteModal(false)
              }
              className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center border border-[#0A0A0A] bg-[#F4F1EA] hover:bg-[#E8E5DE] transition-colors"
              aria-label="Close scripture quote"
            >

              <X className="w-5 h-5" />

            </button>

            <div className="space-y-5 pt-4">

              <div className="flex justify-center">

                <Image
                  src={PARTNER_LOGO}
                  alt="Arrayed Like None Logo"
                  width={160}
                  height={60}
                  className="object-contain"
                />

              </div>

              <h2
                id="scripture-title"
                className="text-xs uppercase tracking-[0.2em] font-bold text-[#008066]"
              >

                The Inspiration Behind the Name

              </h2>

              <div className="w-12 h-0.5 bg-[#008066] mx-auto" />

            </div>

            <TypewriterQuote />

            <button
              type="button"
              onClick={() =>
                setShowQuoteModal(false)
              }
              className="inline-flex items-center justify-center bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-7 py-3 text-sm font-bold hover:translate-y-[-1px] transition-transform"
            >

              Close

            </button>

          </div>

        </div>

      )}

      <StoreStyles />

    </main>
  );
}

// ==================================================
// STORE-SPECIFIC STYLES
// ==================================================

function StoreStyles() {
  return (
    <style jsx global>{`

      /* PRODUCT SCROLLBAR */

      .store-scrollbar {
        scrollbar-width: thin;
        scrollbar-color: #008066 #F4F1EA;
      }

      .store-scrollbar::-webkit-scrollbar {
        height: 6px;
      }

      .store-scrollbar::-webkit-scrollbar-track {
        background: #F4F1EA;
      }

      .store-scrollbar::-webkit-scrollbar-thumb {
        background: #008066;
      }

      /* PARTNERSHIP LOGO ANIMATION */

      .store-partner-glow {
        animation: storeSunShine 3s infinite alternate;
      }

      @keyframes storeSunShine {

        0% {
          filter:
            drop-shadow(
              0 0 2px rgba(255, 215, 0, 0.3)
            );
        }

        50% {
          filter:
            drop-shadow(
              0 0 12px rgba(255, 204, 0, 0.65)
            )
            drop-shadow(
              0 0 24px rgba(255, 240, 100, 0.4)
            );
        }

        100% {
          filter:
            drop-shadow(
              0 0 2px rgba(255, 215, 0, 0.3)
            );
        }

      }

      /* CAMPAIGN MESSAGE TRANSITION */

      .campaign-message-slide {
        animation:
          campaignMessageSlide
          0.65s
          cubic-bezier(0.22, 1, 0.36, 1)
          both;
      }

      @keyframes campaignMessageSlide {

        from {
          opacity: 0;
          transform: translateX(25px);
          filter: blur(3px);
        }

        to {
          opacity: 1;
          transform: translateX(0);
          filter: blur(0);
        }

      }

      /* VIDEO PLAY BUTTON */

      .store-play-ring {
        animation: storePlayPulse 2s infinite;
      }

      @keyframes storePlayPulse {

        0% {
          transform: scale(1);
          opacity: 0.8;
        }

        70% {
          transform: scale(1.18);
          opacity: 0;
        }

        100% {
          transform: scale(1.18);
          opacity: 0;
        }

      }

      /* SCRIPTURE MODAL */

      .store-modal-enter {
        animation: storeModalEnter 0.25s ease-out;
      }

      @keyframes storeModalEnter {

        from {
          opacity: 0;
          transform: translateY(12px) scale(0.98);
        }

        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

      }

      /* HERO MERCHANDISE TRANSITION */

      .store-hero-image-enter {
        animation: storeHeroImageEnter 0.55s ease-out both;
      }

      @keyframes storeHeroImageEnter {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      /* ACCESSIBILITY */

      @media (prefers-reduced-motion: reduce) {

        .store-hero-image-enter,
        .store-partner-glow,
        .store-modal-enter,
        .campaign-message-slide,
        .store-play-ring {
          animation: none !important;
        }

      }

    `}</style>
  );
}

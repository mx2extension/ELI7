'use client';

import {
  MLCCheckoutDialog,
  MLCRecovery,
  type MLCDraft,
} from '@/components/make-love-contagious/MLCPayment';

import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type FormEvent,
} from 'react';

import HeroShirtShowcase from '@/components/make-love-contagious/HeroShirtShowcase';
import AnimatedShirtMockup from '@/components/make-love-contagious/AnimatedShirtMockup';
import QRCode from 'qrcode';
import JSZip from 'jszip';

function canvasPNG(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Unable to export PNG artwork.')), 'image/png');
  });
}

import {
  Heart,
  Download,
  Shirt,
  ArrowRight,
  Globe2,
  CheckCircle2,
  Sparkles,
  Loader2,
  X,
  Share2,
  AlertCircle,
  HandHeart,
  Play,
  Pause,
  ChevronDown,
  LayoutGrid,
  Type,
  Palette,
  Layers,
  Copy,
  Camera,
  QrCode,
  Check,
  Eye,
} from 'lucide-react';

import {
  MLC_COLORS,
  MLC_ARTWORK_COLORS,
  MLC_SIZES,
  MLC_MESSAGES,
  MLC_SLIDES,
  MLC_BACKGROUND,
  MLC_TEMPLATES,
  MLC_TEMPLATE_VERSION,
  MLC_URL,
  type MLCStyle,
  generateMLCArtwork,
  getMLCTemplateName,
} from '@/lib/make-love-contagious';

const inputClass =
  'w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] px-3 py-3 text-sm text-[#293241] outline-none focus:border-[#008066]';

const buttonClass =
  'inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] px-4 py-3 text-sm font-bold shadow-[3px_3px_0px_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed';

const panelClass =
  'bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A]';

const campaignWatermarkStyle = {

  backgroundColor: '#FFFFFE',

  backgroundImage:
    'linear-gradient(rgba(255,255,254,0.84), rgba(255,255,254,0.84)), url("https://res.cloudinary.com/drnrbfltr/image/upload/v1797611628/Make_Love_Contagious_Hand-Lettered_Graphic_lywsqj.png")',

  backgroundSize: '100% 100%, contain',

  backgroundPosition: 'center, center',

  backgroundRepeat: 'no-repeat',

};

const patternStyle = {
  backgroundColor: '#F4F1EA',
  backgroundImage: `url("${MLC_BACKGROUND}")`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
};

const transparentStyle = {
  backgroundColor: '#FFFFFF',
  backgroundImage:
    'conic-gradient(#E5E7EB 25%, transparent 0 50%, #E5E7EB 0 75%, transparent 0)',
  backgroundSize: '16px 16px',
};

const DELIVERY_COUNTRIES =
  (["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW"])
    .map(code => ({
      code,

      name: new Intl.DisplayNames(
        ['en'],
        { type: 'region' }
      ).of(code) || code,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

const initialOrder = {
  customer_name: '',
  email: '',
  phone: '',
  delivery_address: '',
  city: '',
  state: '',
  country: 'NG',
  shirt_size: 'L',
  quantity: 1,
  customer_notes: '',
};

const HASHTAGS = [
  '#MakeLoveContagious',
  '#ELI7Foundation',
  '#WearWhatYouCanGive',
];

const MESSAGE_SUGGESTIONS = Array.from(new Set([
  ...MLC_MESSAGES,
  'Do you need a pad?',
  'Do you need a wheelchair?',
  'Do you need a hearing aid?',
  'Do you need crutches?',
]));

type PanelName =
  | 'design'
  | 'message'
  | 'colours'
  | 'background'
  | null;

// ==================================================
// SOCIAL MEDIA BRAND ICONS
// ==================================================

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52C22 2.68 21.31 2 20.45 2ZM7.93 18.74H4.96V9.19h2.97v9.55ZM6.45 7.88a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.29 10.86h-2.96V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.72H9.48V9.19h2.84v1.3h.04c.4-.75 1.36-1.54 2.8-1.54 3 0 3.58 1.98 3.58 4.55v5.24Z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.9 2.9 0 1 1-2.9-2.9c.3 0 .59.05.87.14V9.39a6.36 6.36 0 1 0 5.48 6.29V8.75a8.16 8.16 0 0 0 4.77 1.52V6.82c-.34 0-.67-.04-1-.13Z" />
    </svg>
  );
}

function XSocialIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.4L5.5 22H2.3l7.3-8.4L1.8 2h6.5l4.4 6.7L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z" />
    </svg>
  );
}
function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.099 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.972h-1.513c-1.491 0-1.956.931-1.956 1.887v2.262h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.099 24 12.073Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/profile.php?id=61590597776339',
    icon: FacebookIcon,
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/elih7foundation/',
    icon: InstagramIcon,
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/eli7-foundation/',
    icon: LinkedInIcon,
  },
  {
    name: 'TikTok',
    url: 'https://www.tiktok.com/@eli7foundation',
    icon: TikTokIcon,
  },
  {
    name: 'X',
    url: 'https://x.com/elih7foundation',
    icon: XSocialIcon,
  },
  {
    name: 'YouTube',
    url: 'https://www.youtube.com/@eli7foundation',
    icon: YouTubeIcon,
  },
];

// ==================================================
// OFFICIAL BACK-PRINT QR ARTWORK
// ==================================================

async function generateBackPrintQR(
  width = 4500
): Promise<HTMLCanvasElement> {
  await document.fonts.ready;

  const canvas = document.createElement('canvas');

  canvas.width = width;
  canvas.height = Math.round(width * 1.2);

  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas is unavailable.');
  }

  // Explicit non-null context fixes TypeScript errors
  // inside the nested drawing functions.
  const ctx: CanvasRenderingContext2D = context;

  const scale = width / 4500;

  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, 4500, 5400);

  const green = '#008066';
  const white = '#FFFFFF';
  const black = '#0A0A0A';

  const computed = getComputedStyle(
    document.documentElement
  );

  const headingFont =
    computed
      .getPropertyValue('--font-bricolage')
      .trim() || 'Arial, sans-serif';

  const bodyFont =
    computed
      .getPropertyValue('--font-space-grotesk')
      .trim() || 'Arial, sans-serif';

  function roundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number
  ) {
    const r = Math.min(radius, w / 2, h / 2);

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(
      x + w,
      y + h,
      x + w - r,
      y + h
    );
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function centeredText(
    text: string,
    y: number,
    fontSize: number,
    color: string,
    fontFamily: string,
    weight = 900,
    maxWidth = 4000
  ) {
    let size = fontSize;

    ctx.font = `${weight} ${size}px ${fontFamily}`;

    while (
      ctx.measureText(text).width > maxWidth &&
      size > 40
    ) {
      size -= 5;
      ctx.font = `${weight} ${size}px ${fontFamily}`;
    }

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(text, 2250, y);
  }

  centeredText(
    'MAKE LOVE',
    620,
    570,
    green,
    headingFont
  );

  centeredText(
    'CONTAGIOUS.',
    1200,
    570,
    green,
    headingFont
  );

  const qr = QRCode.create(
    'https://eli7foundation.org/make-love-contagious',
    {
      errorCorrectionLevel: 'M',
    }
  );

  const moduleCount = qr.modules.size;
  const quietZone = 4;

  const totalModules =
    moduleCount + quietZone * 2;

  const moduleSize = Math.floor(
    2700 / totalModules
  );

  const qrSize = moduleSize * totalModules;

  const qrX = Math.round(
    (4500 - qrSize) / 2
  );

  const qrY = 1600;

  ctx.fillStyle = white;

  ctx.fillRect(
    qrX,
    qrY,
    qrSize,
    qrSize
  );

  ctx.fillStyle = black;
  ctx.imageSmoothingEnabled = false;

  for (let row = 0; row < moduleCount; row++) {
    for (
      let column = 0;
      column < moduleCount;
      column++
    ) {
      if (qr.modules.get(row, column)) {
        ctx.fillRect(
          qrX + (column + quietZone) * moduleSize,
          qrY + (row + quietZone) * moduleSize,
          moduleSize,
          moduleSize
        );
      }
    }
  }

  const labelY = qrY + qrSize + 210;

  ctx.fillStyle = green;

  roundedRect(
    850,
    labelY,
    2800,
    420,
    100
  );

  ctx.fill();

  centeredText(
    'SCAN TO JOIN',
    labelY + 210,
    260,
    white,
    headingFont,
    900,
    2500
  );

  centeredText(
    'AN ELI7 FOUNDATION INITIATIVE',
    5150,
    115,
    green,
    bodyFont,
    800,
    4000
  );

  return canvas;
}

async function downloadBackPrintQR() {
  const canvas = await generateBackPrintQR(4500);

  const blob = await new Promise<Blob>(
    (resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) {
          resolve(result);
        } else {
          reject(
            new Error('Unable to generate QR artwork.')
          );
        }
      }, 'image/png');
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download =
    'make-love-contagious-official-back-print-qr.png';

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

// ==================================================
// QR DOWNLOAD BUTTON
// ==================================================

function QRDownloadButton({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleDownload() {
    if (loading || disabled) return;

    setLoading(true);
    setError('');

    try {
      await downloadBackPrintQR();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to download QR artwork.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading || disabled}
        onClick={handleDownload}
        className={`${buttonClass} bg-[#008066] text-white w-full`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}

        {loading
          ? 'Generating...'
          : 'Download QR Artwork'}
      </button>

      {error && (
        <p
          role="alert"
          className="text-xs text-[#C62828]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ==================================================
// QR PREVIEW
// ==================================================

function QRPreview({
  className = '',
}: {
  className?: string;
}) {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    generateBackPrintQR(900)
      .then((artwork) => {
        if (!active || !canvasRef.current) return;

        const canvas = canvasRef.current;

        canvas.width = artwork.width;
        canvas.height = artwork.height;

        canvas
          .getContext('2d')
          ?.drawImage(artwork, 0, 0);
      })
      .catch(() => {
        if (active) {
          setError('Unable to load QR preview.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      className={`relative bg-[#F4F1EA] flex items-center justify-center ${className}`}
    >
      <canvas
        ref={canvasRef}
        width={900}
        height={1080}
        className="w-full h-auto object-contain"
        aria-label="Make Love Contagious. Scan to join."
      />

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#008066]" />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F4F1EA] p-3">
          <p className="text-xs text-[#C62828]">
            {error}
          </p>
        </div>
      )}
    </div>
  );
}

function CampaignQRCard({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`${panelClass} overflow-hidden w-full ${
        compact
          ? 'max-w-[280px]'
          : 'max-w-[340px]'
      }`}
    >
      <div className="flex items-center justify-center gap-2 bg-[#008066] text-white px-3 py-2 border-b-2 border-[#0A0A0A]">
        <QrCode className="w-4 h-4" />

        <p className="text-[10px] uppercase font-extrabold tracking-wider">
          Official Back-Print Artwork
        </p>
      </div>

      <div className="bg-[#F4F1EA] p-3 flex justify-center">
        <QRPreview
          className={
            compact
              ? 'w-full max-w-[175px]'
              : 'w-full max-w-[245px]'
          }
        />
      </div>

      <div style={campaignWatermarkStyle}
  className="p-3 border-t-2 border-[#0A0A0A] space-y-2">
        <QRDownloadButton />

        <p className="text-[10px] text-center text-[#293241]/65">
          Free PNG · Print on the back of your T-shirt
        </p>
      </div>
    </div>
  );
}

// ==================================================
// RESPONSIVE SECTIONS
// ==================================================

function ResponsiveSection({
  title,
  description,
  sectionId,
  icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  description: string;
  sectionId?: string;
  icon: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div id={sectionId} className="bg-[#FFFFFE] border-2 border-[#0A0A0A] scroll-mt-28" style={{
    ...campaignWatermarkStyle,
    overflowAnchor: sectionId ? 'none' : undefined,
  }}>

      {/* Desktop: always expanded */}

      <div className="hidden lg:flex items-center gap-3 p-4 border-b border-[#0A0A0A]/15">
        <div className="w-10 h-10 shrink-0 bg-[#008066] text-white flex items-center justify-center border border-[#0A0A0A]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="font-extrabold text-[#293241]">
            {title}
          </h3>

          <p className="text-xs text-[#293241]/65 mt-1">
            {description}
          </p>
        </div>
      </div>

      {/* Mobile: collapsible */}

      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="lg:hidden w-full flex items-center gap-3 p-3 text-left"
      >
        <div
          className={`w-10 h-10 shrink-0 flex items-center justify-center border border-[#0A0A0A] ${
            open
              ? 'bg-[#008066] text-white'
              : 'bg-[#F4F1EA] text-[#293241]'
          }`}
        >
          {icon}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-extrabold">
            {title}
          </p>

          <p className="text-xs text-[#293241]/65 truncate">
            {description}
          </p>
        </div>

        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div className={`${open ? 'block' : 'hidden'} lg:block`}>
        <div className="p-3 sm:p-4 lg:p-5 border-t border-[#0A0A0A]/15 lg:border-t-0">
          {children}
        </div>
      </div>
    </div>
  );
}

// ==================================================
// TEMPLATE CARD
// ==================================================

function TemplateCard({
  template,
  selected,
  onSelect,
  message, invitation, artworkColor, includeBackground, shirtColor,
}: {
  template: (typeof MLC_TEMPLATES)[number];
  selected: boolean;
  message: string; invitation: string; artworkColor: string; includeBackground: boolean; shirtColor: string;
  onSelect: () => void;
}) {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);

    generateMLCArtwork(
      {
        message: message.trim(),
        invitation: invitation.trim(),
        artworkColor,
        designStyle: template.id,
        includeBackground,
        templateVersion: MLC_TEMPLATE_VERSION,
      },
      300
    )
      .then((artwork) => {
        if (!active || !canvasRef.current) return;

        const canvas = canvasRef.current;

        canvas.width = artwork.width;
        canvas.height = artwork.height;

        canvas
          .getContext('2d')
          ?.drawImage(artwork, 0, 0);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [template.id, message, invitation, artworkColor, includeBackground]);

  return (
    <button
      type="button"
      aria-pressed={selected}
      title={template.description}
      onClick={onSelect}
      className={`relative overflow-hidden text-left border-2 transition-all ${
        selected
          ? 'border-[#008066] shadow-[3px_3px_0px_#008066]'
          : 'border-[#0A0A0A] hover:border-[#008066]'
      }`}
    >
      <div
        className="relative aspect-[5/6] p-1.5 flex items-center justify-center"
        style={{ backgroundColor: includeBackground ? '#F4F1EA' : shirtColor }}
      >
        {loading && (
          <Loader2 className="absolute w-4 h-4 animate-spin text-[#008066]" />
        )}

        {failed && (
          <p className="text-[10px] font-bold text-center">
            Preview unavailable
          </p>
        )}
          <canvas
            ref={canvasRef}
            className={`w-full h-full object-contain ${loading || failed ? 'invisible' : ''}`}
            aria-label={`${template.name}: ${message}`}
          />

        {selected && (
          <div className="absolute top-1 right-1 bg-[#008066] text-white p-1">
            <Check className="w-3 h-3" />
          </div>
        )}
      </div>

      <div
        className={`px-2 py-2.5 border-t-2 border-[#0A0A0A] ${
          selected
            ? 'bg-[#008066] text-white'
            : 'bg-[#FFFFFE] text-[#293241]'
        }`}
      >
        <p className="text-[10px] sm:text-xs font-extrabold">
          {template.name}
        </p>
        <p className="mt-1 text-[10px] leading-snug break-words">{message}</p>
      </div>
    </button>
  );
}

// ==================================================
// COLOUR PICKER
// ==================================================

function ColourPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (colour: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold">
          {label}
        </p>

        <p className="text-xs font-bold text-[#008066]">
          {
            MLC_COLORS.find(
              (colour) => colour.hex === value
            )?.name
          }
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {MLC_COLORS.map((colour) => (
          <button
            key={colour.hex}
            type="button"
            title={colour.name}
            aria-label={`${label}: ${colour.name}`}
            aria-pressed={value === colour.hex}
            onClick={() => onChange(colour.hex)}
            style={{ backgroundColor: colour.hex }}
            className={`w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 border-2 border-[#0A0A0A] flex items-center justify-center transition-all ${
              value === colour.hex
                ? 'ring-2 ring-[#008066] ring-offset-2'
                : 'hover:scale-105'
            }`}
          >
            {value === colour.hex && (
              <Check
                className={`w-4 h-4 ${
                  ['#FFFFFF', '#F4F1EA'].includes(
                    colour.hex
                  )
                    ? 'text-[#293241]'
                    : 'text-white'
                }`}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ==================================================
// SOCIAL MEDIA PARTICIPATION
// ==================================================

function SocialParticipation() {
  const [feedback, setFeedback] = useState('');

  async function copyHashtags() {
    try {
      await navigator.clipboard.writeText(
        HASHTAGS.join(' ')
      );

      setFeedback('Hashtags copied!');
    } catch {
      setFeedback('Please copy the hashtags manually.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#008066]">
            <Camera className="w-4 h-4" />
            Love in action
          </div>

          <h3 className="text-2xl sm:text-3xl font-extrabold font-['Bricolage_Grotesque'] text-[#293241]">
            Kindness is contagious.
            <span className="block text-[#008066]">
              Let the world see yours.
            </span>
          </h3>

          <p className="text-sm leading-relaxed text-[#293241]/80">
            Whenever you wear your Make Love Contagious
            T-shirt, capture moments of yourself
            participating in the movement and putting
            love into action.
          </p>

          <p className="text-sm leading-relaxed text-[#293241]/80">
            Take pictures, record videos and share your
            experiences on your favourite social media
            platforms. Let your kindness inspire others.
          </p>

          <div className="border-l-4 border-[#008066] bg-[#008066]/5 p-3 flex items-start gap-3">
            <HandHeart className="w-5 h-5 shrink-0 text-[#008066]" />

            <p className="text-xs leading-relaxed">
              Always respect the privacy, dignity and
              consent of anyone featured in your pictures
              or videos.
            </p>
          </div>
        </div>

        <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] p-4 sm:p-5 space-y-4">
          <h4 className="text-lg font-extrabold">
            Don&apos;t forget to tag us!
          </h4>

          <p className="text-sm leading-relaxed">
            Find and tag us across social media by
            searching for:
          </p>

          <p className="text-xl font-extrabold text-[#008066]">
            ELI7 Foundation
          </p>

          <p className="text-xs text-[#293241]/65">
            or our full foundation name
          </p>

          <p className="text-sm font-bold">
            Extend Love Initiative Humanitarian Foundation
          </p>

          <div className="flex flex-wrap gap-2.5">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;

              return (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.name}
                  aria-label={social.name}
                  className="w-11 h-11 flex items-center justify-center bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] hover:bg-[#008066] hover:text-white transition-all"
                >
                  <Icon />
                </a>
              );
            })}
          </div>

          <p className="text-xs leading-relaxed text-[#293241]/65">
            You can also find us on Facebook and other
            platforms using our foundation name.
          </p>
        </div>
      </div>

      <div className="border-t border-[#0A0A0A]/15 pt-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {HASHTAGS.map((hashtag) => (
            <span
              key={hashtag}
              className="text-xs font-bold text-[#008066] border border-[#008066]/30 bg-[#008066]/5 px-2 py-1.5"
            >
              {hashtag}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={copyHashtags}
          className={`${buttonClass} bg-[#FFFFFE] text-[#008066] self-start`}
        >
          <Copy className="w-4 h-4" />
          Copy hashtags
        </button>
      </div>

      {feedback && (
        <p role="status" className="text-xs text-[#008066]">
          {feedback}
        </p>
      )}
    </div>
  );
}

// ==================================================
// MAIN CLIENT
// ==================================================

function PrintPackFrontPreview({
  message, invitation, artworkColor, designStyle, includeBackground,
}: {
  message: string;
  invitation: string;
  artworkColor: string;
  designStyle: MLCStyle;
  includeBackground: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    generateMLCArtwork({
      message,
      invitation,
      artworkColor,
      designStyle,
      includeBackground,
      templateVersion: MLC_TEMPLATE_VERSION,
    }, 900)
      .then((artwork) => {
        if (!active || !canvasRef.current) return;
        const canvas = canvasRef.current;
        canvas.width = artwork.width;
        canvas.height = artwork.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Preview unavailable.');
        context.drawImage(artwork, 0, 0);
      })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [message, invitation, artworkColor, designStyle, includeBackground]);

  return (
    <div className="relative aspect-[5/6] flex items-center justify-center overflow-hidden" style={includeBackground ? { backgroundColor: '#F4F1EA' } : transparentStyle} aria-busy={loading}>
      <canvas ref={canvasRef} width={900} height={1080} className={`w-full h-full object-contain ${loading || failed ? 'invisible' : ''}`} aria-label="Complete personalized front-print artwork" />
      {loading && <Loader2 className="absolute w-5 h-5 animate-spin text-[#008066]" aria-label="Loading front artwork" />}
      {failed && <p role="alert" className="absolute inset-0 flex items-center justify-center p-2 text-center text-xs bg-[#FFFFFE] text-[#C62828]">Preview unavailable. Close and reopen to retry.</p>}
    </div>
  );
}

export default function MakeLoveContagiousClient() {
  const [message, setMessage] =
    useState('Do you need a pad?');

  const [invitation, setInvitation] =
    useState('Please, ask me.');

  const [artworkColor, setArtworkColor] =
    useState('#008066');

  const [shirtColor, setShirtColor] =
    useState('#F4F1EA');

  const [designStyle, setDesignStyle] =
    useState<MLCStyle>('signature');

  const [includeBackground, setIncludeBackground] =
    useState(false);

  const [activePanel, setActivePanel] =
    useState<PanelName>(null);

  const [showAbout, setShowAbout] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const [autoRotate, setAutoRotate] = useState(true);
  const [galleryOffset, setGalleryOffset] = useState(0);
  const [galleryPaused, setGalleryPaused] = useState(false);
  const [galleryHovered, setGalleryHovered] = useState(false);
  const [galleryFocused, setGalleryFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [previewLoading, setPreviewLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(true);

  const [previewError, setPreviewError] = useState('');
  const [messageError, setMessageError] = useState('');

  const [paymentDraft, setPaymentDraft] =
    useState<MLCDraft | null>(null);

  const [showDownload, setShowDownload] = useState(false);
  const [showOrder, setShowOrder] = useState(false);

  const [downloading, setDownloading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');
  const submitting = false;

  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [shareFeedback, setShareFeedback] = useState('');

  const [orderReference, setOrderReference] = useState('');
  const [order, setOrder] = useState(initialOrder);

  const [studioVisible, setStudioVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(true);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const messageRef = useRef<HTMLCanvasElement>(null);

  const generatorRef = useRef<HTMLElement>(null);
  const customizationRef = useRef<HTMLDivElement>(null);
  const backPrintRef = useRef<HTMLElement>(null);
  const previewSectionRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [showGuide, setShowGuide] = useState(false);
  const [guideRequested, setGuideRequested] = useState(false);
  const guideSeen = useRef(false);
  const pendingScroll = useRef<PanelName | 'preview'>(null);
  const modalOpen = showDownload || showOrder || showGuide;
  const steps = ['design', 'message', 'colours', 'background'] as const;
  const stepIndex = activePanel ? steps.indexOf(activePanel) : -1;

  useEffect(() => {
    if ((!studioVisible && !guideRequested) || modalOpen || guideSeen.current) return;
    guideSeen.current = true;
    try {
      if (localStorage.getItem('mlc-guide-v1')) return;
      localStorage.setItem('mlc-guide-v1', '1');
    } catch { /* Storage may be unavailable. */ }
    setShowGuide(true);
  }, [studioVisible, guideRequested, modalOpen]);

  useEffect(() => {
    if (!pendingScroll.current || modalOpen) return;
    const target = pendingScroll.current;
    pendingScroll.current = null;
    const frame = requestAnimationFrame(() => {
      const element = target === 'preview' ? previewSectionRef.current : document.getElementById(`mlc-step-${target}`);
      element?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [activePanel, modalOpen, reducedMotion]);

  const galleryMessages = Array.from(new Set(MLC_MESSAGES));
  const gallerySize = Math.min(7, galleryMessages.length, MLC_TEMPLATES.length);
  const galleryInks = MLC_ARTWORK_COLORS.filter(ink => ink.hex !== shirtColor && !['#FFFFFF', '#F4F1EA'].includes(ink.hex));
  const safeInks = ['#000000', '#293241'].includes(shirtColor) && !includeBackground ? MLC_ARTWORK_COLORS.filter(ink => ['#FFFFFF', '#F4F1EA'].includes(ink.hex)) : galleryInks;
  const galleryExamples = Array.from({ length: gallerySize }, (_, i) => ({
    message: galleryMessages[(galleryOffset * 3 + i) % galleryMessages.length],
    ink: safeInks[(galleryOffset + i) % safeInks.length].hex,
    prompt: /abused|violence|bullied|safety|discriminated/i.test(galleryMessages[(galleryOffset * 3 + i) % galleryMessages.length]) ? 'I can help you find support.' : invitation,
    template: MLC_TEMPLATES[(galleryOffset + i) % MLC_TEMPLATES.length],
  }));

  useEffect(() => {
    if (galleryPaused || galleryHovered || galleryFocused || reducedMotion || modalOpen || downloading) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setGalleryOffset(current => current + 1);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [galleryPaused, galleryHovered, galleryFocused, reducedMotion, modalOpen, downloading]);

  const artworkUnavailable =
    previewLoading ||
    messageLoading ||
    Boolean(previewError) ||
    Boolean(messageError);

  const templateName =
    getMLCTemplateName(designStyle);

  const artworkColourName =
    MLC_ARTWORK_COLORS.find(
      (colour) => colour.hex === artworkColor
    )?.name || artworkColor;

  const shirtColourName =
    MLC_COLORS.find(
      (colour) => colour.hex === shirtColor
    )?.name || shirtColor;

  const contrastInvalid =
    includeBackground
      ? ['#FFFFFF', '#F4F1EA'].includes(artworkColor)
      : artworkColor === shirtColor;

  // ==================================================
  // REDUCED MOTION
  // ==================================================

  useEffect(() => {
    const media = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const update = () => {
      setReducedMotion(media.matches);
    };

    update();

    media.addEventListener('change', update);

    return () => {
      media.removeEventListener('change', update);
    };
  }, []);

  // ==================================================
  // MOBILE ACTION BAR
  // ==================================================

  useEffect(() => {
    const studio = generatorRef.current;
    const preview = previewSectionRef.current;

    if (!studio || !preview) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const studioObserver = new IntersectionObserver(
      ([entry]) => {
        setStudioVisible(entry.isIntersecting);
      }
    );

    const previewObserver = new IntersectionObserver(
      ([entry]) => {
        setPreviewVisible(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    studioObserver.observe(studio);
    previewObserver.observe(preview);

    return () => {
      studioObserver.disconnect();
      previewObserver.disconnect();
    };
  }, []);

  // ==================================================
  // ROTATING TEMPLATES AND MESSAGES
  // ==================================================

  useEffect(() => {
    if (
      !autoRotate ||
      reducedMotion ||
      modalOpen ||
      downloading
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setMessage((current) => {
        const slides = MLC_SLIDES;
        const unique = Array.from(new Set(slides));
        return unique[(unique.indexOf(current) + 1) % unique.length];
      });
      setDesignStyle((current) => {
        const index = MLC_TEMPLATES.findIndex((template) => template.id === current);
        return MLC_TEMPLATES[(index + 1) % MLC_TEMPLATES.length].id;
      });
    }, 4000);

    return () => window.clearInterval(timer);
  }, [
    autoRotate,
    reducedMotion,
    modalOpen,
    downloading,
  ]);

  // ==================================================
  // FIXED ARTWORK LAYER
  // ==================================================

  useEffect(() => {
    let active = true;

    setPreviewLoading(true);
    setPreviewError('');

    generateMLCArtwork(
      {
        message: '',
        invitation: invitation.trim(),
        artworkColor,
        designStyle,
        includeBackground,
        templateVersion: MLC_TEMPLATE_VERSION,
      },
      750,
      'fixed'
    )
      .then((artwork) => {
        if (!active || !previewRef.current) return;

        const canvas = previewRef.current;

        canvas.width = artwork.width;
        canvas.height = artwork.height;

        canvas
          .getContext('2d')
          ?.drawImage(artwork, 0, 0);
      })
      .catch(() => {
        if (active) {
          setPreviewError(
            'Unable to load artwork preview.'
          );
        }
      })
      .finally(() => {
        if (active) setPreviewLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    invitation,
    artworkColor,
    designStyle,
    includeBackground,
  ]);

  // ==================================================
  // ANIMATED MESSAGE LAYER
  // ==================================================

  useEffect(() => {
    let active = true;
    let animation: Animation | undefined;

    setMessageLoading(true);
    setMessageError('');

    generateMLCArtwork(
      {
        message: message.trim() || 'Your message here',
        invitation: '',
        artworkColor,
        designStyle,
        includeBackground: false,
        templateVersion: MLC_TEMPLATE_VERSION,
      },
      750,
      'message'
    )
      .then((artwork) => {
        if (!active || !messageRef.current) return;

        const canvas = messageRef.current;

        canvas.width = artwork.width;
        canvas.height = artwork.height;

        canvas
          .getContext('2d')
          ?.drawImage(artwork, 0, 0);

        if (autoRotate && !reducedMotion) {
          animation = canvas.animate(
            [
              {
                opacity: 0,
                transform: 'translateX(10px)',
                filter: 'blur(2px)',
              },
              {
                opacity: 1,
                transform: 'translateX(0)',
                filter: 'blur(0)',
              },
            ],
            {
              duration: 650,
              easing: 'cubic-bezier(0.22,1,0.36,1)',
            }
          );
        }
      })
      .catch(() => {
        if (active) {
          setMessageError('Unable to generate message.');
        }
      })
      .finally(() => {
        if (active) setMessageLoading(false);
      });

    return () => {
      active = false;
      animation?.cancel();
    };
  }, [
    message,
    artworkColor,
    designStyle,
    autoRotate,
    reducedMotion,
  ]);

  // ==================================================
  // MODAL ACCESSIBILITY
  // ==================================================

  useEffect(() => {
    if (!modalOpen) return;

    const previousFocus =
      document.activeElement as HTMLElement | null;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    const frame = window.requestAnimationFrame(() => {
      modalRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);

      document.body.style.overflow =
        previousOverflow;

      previousFocus?.focus({ preventScroll: true });
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        !submitting &&
        !downloading
      ) {
        setShowDownload(false);
        setShowOrder(false);
        setShowGuide(false);
        setError('');
      }

      if (event.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
          )
        ).filter(
          (element) => element.offsetParent !== null
        );

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (!first || !last) {
          event.preventDefault();
          return;
        }

        if (
          event.shiftKey &&
          (
            document.activeElement === first ||
            document.activeElement === modalRef.current
          )
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [modalOpen, submitting, downloading]);

  // ==================================================
  // HELPERS
  // ==================================================

  function personalize() {
    setAutoRotate(false);
    setError('');
  }

  function goToPanel(panel: Exclude<PanelName, null>) {
    personalize();
    if (window.matchMedia('(max-width: 1023px)').matches) {
      if (activePanel === panel && !modalOpen) {
        scrollTo(document.getElementById(`mlc-step-${panel}`));
        return;
      }
      pendingScroll.current = panel;
    }
    setActivePanel(panel);
  }

  function startCustomization() {
    setGuideRequested(true);
    goToPanel('design');
    if (window.matchMedia('(min-width: 1024px)').matches) scrollTo(customizationRef.current);
  }

  function togglePanel(panel: Exclude<PanelName, null>) {
    personalize();
    if (activePanel === panel) setActivePanel(null);
    else goToPanel(panel);
  }

  function scrollTo(
    element: HTMLElement | null
  ) {
    element?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  function validateArtwork(
    background: boolean,
    forOrder = false
  ) {
    if (
      !message.trim() ||
      message.trim().length > 100
    ) {
      setError(
        'Your message must contain between 1 and 100 characters.'
      );
      return false;
    }

    if (invitation.trim().length > 60) {
      setError('Your invitation is too long.');
      return false;
    }

    if (!accepted) {
      setError(
        'Please accept the participation guidelines.'
      );
      return false;
    }

    if (
      (!background || forOrder) &&
      artworkColor === shirtColor
    ) {
      setError(
        'Choose contrasting artwork and shirt colours.'
      );
      return false;
    }

    if (
      background &&
      ['#FFFFFF', '#F4F1EA'].includes(artworkColor)
    ) {
      setError(
        'Choose a darker artwork colour for the patterned background.'
      );
      return false;
    }

    return true;
  }

  function openDownload() {
    personalize();
    setAccepted(false);
    setDownloadNotice('');
    setShowDownload(true);
  }

  function openOrder() {
    personalize();
    setOrderReference('');
    setShowOrder(true);
  }


  function handleDownload(background: boolean) {

    personalize();

    if (!validateArtwork(background)) return;

    setShowDownload(false);

    setPaymentDraft({
      kind: 'digital',
      accepted: true,
      shirtColor,

      design: {
        message: message.trim(),
        invitation: invitation.trim(),
        artworkColor,
        designStyle,
        includeBackground: background,
        templateVersion:
          designStyle === 'classic'
            ? 1
            : MLC_TEMPLATE_VERSION,
      },
    });
  }

  function handleOrder(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();

    personalize();

    if (!validateArtwork(includeBackground, true)) {
      return;
    }

    setShowOrder(false);

    setPaymentDraft({
      kind: 'shirt',
      accepted: true,
      shirtColor,
      order: { ...order },

      design: {
        message: message.trim(),
        invitation: invitation.trim(),
        artworkColor,
        designStyle,
        includeBackground,
        templateVersion:
          designStyle === 'classic'
            ? 1
            : MLC_TEMPLATE_VERSION,
      },
    });
  }

  async function downloadPaidPack(
    design: import('@/lib/make-love-contagious').MLCDesign
  ) {

    setDownloading(true);

    try {

      const front = await generateMLCArtwork(
        design,
        4500
      );

      let frontBlob: Blob;

      try {
        frontBlob = await canvasPNG(front);
      } finally {
        front.width = front.height = 1;
      }

      const back = await generateBackPrintQR(4500);

      let backBlob: Blob;

      try {
        backBlob = await canvasPNG(back);
      } finally {
        back.width = back.height = 1;
      }

      const zip = new JSZip();

      zip.file(
        '01-front-' +
          (design.includeBackground
            ? 'patterned'
            : 'transparent') +
          '.png',
        frontBlob
      );

      zip.file(
        '02-back-official-qr.png',
        backBlob
      );

      const pack = await zip.generateAsync({
        type: 'blob',
        compression: 'STORE',
      });

      const url = URL.createObjectURL(pack);

      const link = document.createElement('a');

      link.href = url;
      link.download = 'make-love-contagious-print-pack.zip';

      document.body.appendChild(link);

      link.click();
      link.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        60000
      );

      setDownloadNotice(
        'Your verified print pack is ready. Extract both PNG files.'
      );

    } finally {
      setDownloading(false);
    }
  }

  async function handleShare() {
    setShareFeedback('');

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Make Love Contagious',
          text: 'Everyone has something to give. Join the movement.',
          url: MLC_URL,
        });
      } else {
        await navigator.clipboard.writeText(MLC_URL);
        setShareFeedback('Campaign link copied.');
      }
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === 'AbortError'
      ) {
        return;
      }

      setShareFeedback(
        'Unable to share. Please copy the page URL.'
      );
    }
  }

  function renderAgreement() {
    return (
      <label className="flex items-start gap-3 text-xs sm:text-sm leading-relaxed">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => {
            setAccepted(event.target.checked);
            setError('');
          }}
          className="mt-0.5 w-5 h-5 shrink-0 accent-[#008066]"
        />

        <span>
          I commit to giving freely, respecting dignity,
          consent and personal boundaries. I will not use
          this campaign identity for discrimination,
          exploitation, misleading claims or unauthorized
          commercial resale.
        </span>
      </label>
    );
  }

  // ==================================================
  // PAGE
  // ==================================================

  return (
    <main className="min-h-screen w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 pt-8 md:pt-12 pb-28 lg:pb-16 space-y-8 md:space-y-12">

      <MLCRecovery onDownload={downloadPaidPack} />

      {/* HERO */}

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-[#008066] text-white border-2 border-[#0A0A0A] px-3 py-1.5 text-[10px] sm:text-xs font-bold uppercase shadow-[3px_3px_0px_#0A0A0A]">
            <Globe2 className="w-3.5 h-3.5" />
            A Global Movement by ELI7 Foundation
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#008066]"
          >
            <Share2 className="w-4 h-4" />
            Share Movement
          </button>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] gap-6 lg:gap-10 items-center">
          <div className="space-y-5">
            <h1 className="font-['Bricolage_Grotesque'] text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.98] text-[#293241]">
              Make Love{' '}
              <span className="text-[#008066]">
                Contagious.
              </span>
            </h1>

            <p className="text-base sm:text-xl font-bold">
              Everyone has something to give.
            </p>

            <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-[#293241]/75">
              Wear what you can freely give. Make kindness
              visible and create a world where people can
              ask for what they need without fear or
              embarrassment.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={startCustomization}
                className={`${buttonClass} bg-[#008066] text-white`}
              >
                Create My Own Design
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo(backPrintRef.current)}
                className={`${buttonClass} bg-[#FFFFFE] text-[#008066]`}
              >
                <QrCode className="w-4 h-4" />
                Back-Print QR
              </button>

              <a
                href="/make-love-contagious-guide.pdf"
                download="make-love-contagious-guide.pdf"
                className={`${buttonClass} bg-[#FFFFFE] text-[#008066]`}
              >
                <Download className="w-4 h-4" />
                Download Guide
              </a>
            </div>

            <p className="flex items-center gap-2 text-xs font-bold text-[#008066]">
              <CheckCircle2 className="w-4 h-4" />
              Free to participate
            </p>
          </div>

          <div className="w-full min-w-0 max-w-[440px] mx-auto lg:mx-0 lg:justify-self-end">
            <HeroShirtShowcase
              renderFront={(heroMessage, heroTemplate) => generateMLCArtwork({ message: heroMessage, invitation: 'Please, ask me.', artworkColor: '#008066', designStyle: heroTemplate, includeBackground: false, templateVersion: MLC_TEMPLATE_VERSION }, 900)}
              renderBack={() => generateBackPrintQR(900)}
            />
          </div>
        </div>

        {shareFeedback && (
          <p role="status" className="text-xs text-[#008066]">
            {shareFeedback}
          </p>
        )}
      </section>

      {/* DESIGN STUDIO */}

      <section
        ref={generatorRef}
        className="scroll-mt-24 space-y-5"
      >
        <div className="flex items-center gap-3 border-b-2 border-[#0A0A0A] pb-3">
          <div className="w-10 h-10 bg-[#FFD23F] border-2 border-[#0A0A0A] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-['Bricolage_Grotesque']">
              Design Studio
            </h2>

            <p className="text-xs text-[#293241]/65">
              Your message. Your style. Your impact.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-5 lg:gap-8 items-start">

          {/* LIVE PREVIEW */}

          <div
            ref={previewSectionRef}
            className="min-w-0 w-full space-y-3 lg:sticky lg:top-24 scroll-mt-24"
          >
            <div className={`${panelClass} overflow-hidden`}>
              <div style={campaignWatermarkStyle}
  className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-[#0A0A0A]">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#008066]">
                    Live Artwork Preview
                  </p>

                  <p className="text-sm font-extrabold">
                    {templateName}
                  </p>
                </div>

                <span className="text-[10px] font-bold bg-[#F4F1EA] border border-[#0A0A0A] px-2 py-1">
                  {includeBackground
                    ? 'Patterned'
                    : 'Transparent'}
                </span>
              </div>

              <div
                className="relative flex items-center justify-center p-3 sm:p-5 lg:p-6 overflow-hidden"
                style={{ backgroundColor: shirtColor }}
              >
                <div className="relative w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[min(440px,48vh)] aspect-[5/6] overflow-hidden">
                  <canvas
                    ref={previewRef}
                    width={750}
                    height={900}
                    className="absolute inset-0 w-full h-full object-contain"
                    aria-label="Campaign artwork"
                  />

                  <canvas
                    ref={messageRef}
                    width={750}
                    height={900}
                    className="absolute inset-0 w-full h-full object-contain"
                    aria-label={message}
                  />

                  {(previewLoading || messageLoading) && (
                    <div className="absolute inset-0 bg-[#F4F1EA]/50 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-[#008066]" />
                    </div>
                  )}

                  {(previewError || messageError) && (
                    <div className="absolute inset-0 bg-[#FFFFFE] flex flex-col items-center justify-center p-4 gap-3">
                      <AlertCircle className="w-6 h-6 text-[#C62828]" />

                      <p className="text-sm text-[#C62828]">
                        {previewError || messageError}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div style={campaignWatermarkStyle}
  className="border-t-2 border-[#0A0A0A] px-3 py-2 flex items-center justify-between gap-3 min-w-0">
                <div className="flex flex-wrap flex-1 min-w-0 items-center gap-1">
                  {MLC_SLIDES.map((item, index) => (
                    <button
                      key={item}
                      type="button"
                      aria-label={`Message ${index + 1}: ${item}`}
                      aria-pressed={message === item}
                      onClick={() => {
                        personalize();
                        setMessage(item);
                        const template = MLC_TEMPLATES[index % MLC_TEMPLATES.length];
                        if (template) setDesignStyle(template.id);
                      }}
                      className="w-5 shrink-0 min-h-8 flex items-center justify-center"
                    >
                      <span
                        className={`h-2 transition-all ${
                          message === item
                            ? 'w-5 bg-[#008066]'
                            : 'w-2 bg-[#293241]/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {!reducedMotion && (
                  <button
                    type="button"
                    aria-label={autoRotate ? 'Pause example designs' : 'Resume example designs (changes template and message)'}
                    onClick={() => setAutoRotate(!autoRotate)}
                    className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#008066]"
                  >
                    {autoRotate ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}

                    {autoRotate ? 'Pause' : 'Play'}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={startCustomization}
                className={`${buttonClass} col-span-2 xl:col-span-1 bg-[#008066] text-white`}
              >
                <Palette className="w-4 h-4 shrink-0" />
                Create My Own Design
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                disabled={artworkUnavailable}
                onClick={openDownload}
                className={`${buttonClass} bg-[#FFFFFE] text-[#008066]`}
              >
                <Download className="w-4 h-4" />
                Download Print Pack
              </button>

              <button
                type="button"
                disabled={artworkUnavailable}
                onClick={openOrder}
                className={`${buttonClass} bg-[#FFD23F] text-[#0A0A0A]`}
              >
                <Shirt className="w-4 h-4" />
                Order T-shirt
              </button>
            </div>

            <p className="text-center text-[11px] text-[#293241]/65">
              Customize for free · Digital print pack from $1 or ₦1,500
            </p>

            <button
              type="button"
              onClick={() => scrollTo(backPrintRef.current)}
              className="w-full flex items-center justify-center gap-2 text-xs font-bold text-[#008066] py-2"
            >
              <QrCode className="w-4 h-4" />
              Get the official QR for the back
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* CUSTOMIZATION */}

          <div ref={customizationRef} className="space-y-3 lg:space-y-5 scroll-mt-28" onFocusCapture={() => setAutoRotate(false)}>
            <h3 className="text-xl font-extrabold font-['Bricolage_Grotesque']">
              Make it yours.
            </h3>
            <p className="text-sm leading-relaxed text-[#293241]/75">
              Choose your template, write your own message, select your colours and background. Create a design that represents what you can freely give.
            </p>

            <button type="button" onClick={() => setShowGuide(true)} className="text-xs font-bold text-[#008066] underline underline-offset-4">How to use this studio</button>
            <div className="lg:hidden space-y-2" aria-label="Customization progress">
              <p className="text-xs font-bold text-[#008066]">{stepIndex < 0 ? 'Customize in four steps' : `Step ${stepIndex + 1} of 4`}</p>
              <div className="grid grid-cols-4 gap-1">{steps.map((step, i) => <button key={step} type="button" aria-label={`Go to step ${i + 1}: ${step}`} aria-current={activePanel === step ? 'step' : undefined} onClick={() => goToPanel(step)} className={`min-h-11 border text-xs font-bold ${i === stepIndex ? 'bg-[#008066] text-white' : 'bg-[#F4F1EA] text-[#293241]'}`}>{i + 1}</button>)}</div>
            </div>
            <ResponsiveSection
              title="Choose your design"
              description={templateName}
              icon={<LayoutGrid className="w-5 h-5" />}
              sectionId="mlc-step-design"
              open={activePanel === 'design'}
              onToggle={() => togglePanel('design')}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold">Explore campaign designs</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setGalleryOffset(value => value + gallerySize)} className="border border-[#0A0A0A] px-2 py-1 text-xs font-bold text-[#008066]">More designs</button>
                    <button type="button" aria-pressed={galleryPaused} onClick={() => setGalleryPaused(value => !value)} className="border border-[#0A0A0A] px-2 py-1 text-xs font-bold text-[#008066]">{galleryPaused ? 'Play gallery' : 'Pause gallery'}</button>
                  </div>
                </div>
                <p className="text-xs text-[#293241]/70">Different messages and creative arrangements. Select any design to personalize it.</p>
                <div className="max-h-[420px] lg:max-h-[640px] overflow-y-auto min-w-0 p-1"
                  onMouseEnter={() => setGalleryHovered(true)}
                  onMouseLeave={() => setGalleryHovered(false)}
                  onFocusCapture={() => setGalleryFocused(true)}
                  onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setGalleryFocused(false); }}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 min-w-0">
                    {galleryExamples.map(({ template, message: exampleMessage, ink, prompt }) => (
                      <TemplateCard
                        key={`${template.id}-${exampleMessage}-${ink}`}
                        template={template}
                        message={exampleMessage}
                        invitation={prompt}
                        artworkColor={ink}
                        includeBackground={includeBackground}
                        shirtColor={shirtColor}
                        selected={designStyle === template.id && message === exampleMessage && artworkColor === ink && invitation === prompt}
                        onSelect={() => {
                          personalize();
                          setGalleryPaused(true);
                          setMessage(exampleMessage);
                          setArtworkColor(ink);
                          setInvitation(prompt);
                          setDesignStyle(template.id);
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {MLC_TEMPLATES.map(template => (
                    <button key={template.id} type="button" aria-pressed={designStyle === template.id} onClick={() => { personalize(); setDesignStyle(template.id); }} className={`border px-2 py-1 text-[10px] font-bold ${designStyle === template.id ? 'bg-[#008066] text-white border-[#008066]' : 'border-[#0A0A0A] text-[#293241]'}`}>
                      {template.name}
                    </button>
                  ))}
                </div>

                <p className="text-xs text-[#293241]/70">
                  {
                    MLC_TEMPLATES.find(
                      (template) =>
                        template.id === designStyle
                    )?.description
                  }
                </p>

                <button
                  type="button"
                  onClick={() => goToPanel('message')}
                  className="lg:hidden w-full flex items-center justify-end gap-2 text-xs font-bold text-[#008066]"
                >
                  Personalize message
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ResponsiveSection>

            <ResponsiveSection
              title="Personalize your message"
              description={message || 'Enter your message'}
              icon={<Type className="w-5 h-5" />}
              sectionId="mlc-step-message"
              open={activePanel === 'message'}
              onToggle={() => {
                personalize();
                togglePanel('message');
              }}
            >
              <div className="space-y-4">
                <label className="block space-y-2 text-xs font-bold">
                  <span>Message suggestions</span>

                  <select
                    value={
                      MESSAGE_SUGGESTIONS.includes(message)
                        ? message
                        : ''
                    }
                    onChange={(event) => {
                      personalize();
                      setMessage(event.target.value);
                    }}
                    className={inputClass}
                  >
                    <option value="">
                      Write your own message
                    </option>

                    {MESSAGE_SUGGESTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-2 text-xs font-bold">
                  <span className="flex justify-between">
                    Your message
                    <span>{message.length}/100</span>
                  </span>

                  <textarea
                    value={message}
                    rows={2}
                    maxLength={100}
                    onFocus={personalize}
                    onChange={(event) => {
                      personalize();
                      setMessage(event.target.value);
                    }}
                    className={inputClass}
                    placeholder="What can you freely give?"
                  />
                </label>

                <label className="block space-y-2 text-xs font-bold">
                  <span className="flex justify-between">
                    Your invitation
                    <span>{invitation.length}/60</span>
                  </span>

                  <input
                    value={invitation}
                    maxLength={60}
                    onFocus={personalize}
                    onChange={(event) => {
                      personalize();
                      setInvitation(event.target.value);
                    }}
                    className={inputClass}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => goToPanel('colours')}
                  className="lg:hidden w-full flex justify-end items-center gap-2 text-xs font-bold text-[#008066]"
                >
                  Customize colours
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ResponsiveSection>

            <ResponsiveSection
              title="Artwork & shirt colours"
              description={`${artworkColourName} artwork · ${shirtColourName} shirt`}
              icon={<Palette className="w-5 h-5" />}
              sectionId="mlc-step-colours"
              open={activePanel === 'colours'}
              onToggle={() => togglePanel('colours')}
            >
              <div className="space-y-5">
                <ColourPicker
                  label="Artwork colour"
                  value={artworkColor}
                  onChange={(colour) => {
                    personalize();
                    setArtworkColor(colour);
                  }}
                />

                <div className="border-t border-[#0A0A0A]/15" />

                <ColourPicker
                  label="T-shirt colour"
                  value={shirtColor}
                  onChange={(colour) => {
                    personalize();
                    setShirtColor(colour);
                  }}
                />

                {contrastInvalid && (
                  <p className="text-xs text-[#C62828] bg-red-50 border border-[#C62828] p-3">
                    Choose contrasting colours for a readable design.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => goToPanel('background')}
                  className="lg:hidden w-full flex justify-end items-center gap-2 text-xs font-bold text-[#008066]"
                >
                  Choose background
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ResponsiveSection>

            <ResponsiveSection
              title="Artwork background"
              description={
                includeBackground
                  ? 'Official campaign pattern'
                  : 'Transparent PNG'
              }
              icon={<Layers className="w-5 h-5" />}
              sectionId="mlc-step-background"
              open={activePanel === 'background'}
              onToggle={() => togglePanel('background')}
            >
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[false, true].map((background) => (
                    <button
                      key={String(background)}
                      type="button"
                      aria-pressed={includeBackground === background}
                      onClick={() => {
                        personalize();
                        setIncludeBackground(background);
                      }}
                      className={`overflow-hidden border-2 text-left ${
                        includeBackground === background
                          ? 'border-[#008066] shadow-[3px_3px_0px_#008066]'
                          : 'border-[#0A0A0A]'
                      }`}
                    >
                      <div
                        className="h-20 lg:h-24 flex items-center justify-center"
                        style={
                          background
                            ? patternStyle
                            : transparentStyle
                        }
                      >
                        <Heart className="w-7 h-7 text-[#008066]" />
                      </div>

                      <div className="p-3 border-t border-[#0A0A0A]">
                        <p className="text-xs font-extrabold">
                          {background
                            ? 'Campaign Pattern'
                            : 'Transparent'}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <p className="text-xs text-[#293241]/65">
                  Transparent PNG is the default. Choose Campaign Pattern if you prefer a printed background.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    pendingScroll.current = 'preview';
                    setActivePanel(null);
                  }}
                  className="lg:hidden w-full flex justify-end items-center gap-2 text-xs font-bold text-[#008066]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Finish customization
                </button>
              </div>
            </ResponsiveSection>

            <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] p-4 space-y-3">
              <p className="text-[10px] uppercase font-extrabold text-[#008066]">
                Your current design
              </p>

              <p className="font-extrabold break-words">
                {message || 'Your message here'}
              </p>

              <p className="text-xs break-words">
                {invitation}
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  templateName,
                  artworkColourName,
                  shirtColourName,
                  includeBackground
                    ? 'Patterned'
                    : 'Transparent',
                ].map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className="bg-[#FFFFFE] border border-[#0A0A0A]/25 px-2 py-1 text-[10px] font-bold"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollTo(previewSectionRef.current)}
                className="lg:hidden w-full flex items-center justify-center gap-2 text-xs font-bold text-[#008066]"
              >
                <Eye className="w-4 h-4" />
                View My Artwork
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT THE MOVEMENT */}

      <section className="space-y-3 lg:space-y-6">
        <h2 className="text-xl sm:text-2xl font-extrabold font-['Bricolage_Grotesque']">
          More about the movement
        </h2>

        <ResponsiveSection
          title="About Make Love Contagious"
          description="Wear what you can give. One day. Every day."
          icon={<HandHeart className="w-5 h-5" />}
          open={showAbout}
          onToggle={() => setShowAbout(!showAbout)}
        >
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-[#F4F1EA] border border-[#0A0A0A]/20 p-5 space-y-3">
              <HandHeart className="w-8 h-8 text-[#008066]" />

              <h3 className="text-2xl font-extrabold">
                Wear what you can give.
              </h3>

              <p className="text-sm leading-relaxed">
                Somewhere around you is someone who needs
                something you can freely offer. It could be
                a sanitary pad, a meal, a book, your time,
                knowledge, encouragement or a listening ear.
              </p>

              <p className="text-sm leading-relaxed">
                Whenever you wear your personalized message,
                you communicate your willingness to give
                within your available capacity.
              </p>
            </div>

            <div className="bg-[#008066] text-white border border-[#0A0A0A] p-5 space-y-3">
              <Heart className="w-8 h-8" />

              <h3 className="text-2xl font-extrabold">
                One day. Every day.
              </h3>

              <p className="text-sm leading-relaxed">
                Make Love Contagious Day will bring people
                together in a collective expression of
                kindness, compassion and generosity.
              </p>

              <p className="text-sm leading-relaxed">
                But love does not have to wait for a date.
                Create your message today and participate
                whenever and wherever you choose.
              </p>

              <p className="border-t border-white/30 pt-3 text-xs font-bold">
                Everyday is an opportunity to campaign for love - make your love contagious.
              </p>
            </div>
          </div>
        </ResponsiveSection>

        <ResponsiveSection
          title="How to participate"
          description="Create. Print. Wear. Inspire."
          icon={<Sparkles className="w-5 h-5" />}
          open={showHow}
          onToggle={() => setShowHow(!showHow)}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                title: 'Create',
                text: 'Choose something you can freely offer and personalize your message.',
                icon: Type,
              },
              {
                title: 'Print',
                text: 'Download your front artwork and official back-print QR. Print locally or order a shirt.',
                icon: Download,
              },
              {
                title: 'Wear',
                text: 'Make your willingness to give visible and invite others to scan and join.',
                icon: Shirt,
              },
              {
                title: 'Inspire',
                text: 'Give with dignity, share your experience and inspire others.',
                icon: Heart,
              },
            ].map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="bg-[#F4F1EA] border border-[#0A0A0A]/25 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between text-[#008066]">
                    <span className="text-2xl font-extrabold">
                      0{index + 1}
                    </span>

                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="font-extrabold">
                    {step.title}
                  </h3>

                  <p className="text-xs leading-relaxed">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </ResponsiveSection>
      </section>

      {/* OFFICIAL BACK-PRINT QR */}

      <section
        ref={backPrintRef}
        id="official-back-print"
        style={campaignWatermarkStyle}
  className={`${panelClass} scroll-mt-24`}
      >
        <div className="flex items-center gap-3 p-4 border-b-2 border-[#0A0A0A]">
          <QrCode className="w-7 h-7 text-[#008066]" />

          <div>
            <h2 className="text-lg font-extrabold">
              Download Your Back-Print QR
            </h2>

            <p className="text-xs text-[#293241]/65">
              One universal QR code. A global invitation.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 grid md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_340px] gap-6 items-center">
          <div className="space-y-4">
            <p className="text-xs font-extrabold uppercase text-[#008066]">
              Carry the movement everywhere
            </p>

            <h3 className="text-3xl lg:text-4xl font-extrabold font-['Bricolage_Grotesque']">
              Let your T-shirt
              <span className="block text-[#008066]">
                invite others.
              </span>
            </h3>

            <p className="text-sm leading-relaxed">
              Your message starts a conversation. Your QR
              code extends the movement.
            </p>

            <p className="text-sm leading-relaxed">
              Your digital print pack includes both your personalized
              front artwork and the official campaign QR artwork.
              You can also download the back-print QR separately below.
            </p>

            <p className="text-sm leading-relaxed">
              Anyone who sees you wearing your T-shirt can
              scan the code, discover the movement and
              create their own personalized message of love.
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="bg-[#F4F1EA] border border-[#0A0A0A]/25 p-4 space-y-2">
                <Shirt className="w-6 h-6 text-[#008066]" />

                <p className="text-sm font-extrabold">
                  Front of your T-shirt
                </p>

                <p className="text-xs leading-relaxed">
                  Your personalized message of what you
                  can freely give.
                </p>
              </div>

              <div className="bg-[#F4F1EA] border border-[#0A0A0A]/25 p-4 space-y-2">
                <QrCode className="w-6 h-6 text-[#008066]" />

                <p className="text-sm font-extrabold">
                  Back of your T-shirt
                </p>

                <p className="text-xs leading-relaxed">
                  The official campaign QR inviting others
                  to join.
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#293241]/65">
              Keep the white scanning area intact and ask
              your printer to test the QR code after printing.
            </p>
          </div>

          <div className="flex justify-center">
            <CampaignQRCard />
          </div>
        </div>
      </section>

      {/* SOCIAL MEDIA */}

      <ResponsiveSection
        title="Wear It. Share It. Spread the Love."
        description="Capture your moments and tag ELI7 Foundation."
        icon={<Camera className="w-5 h-5" />}
        open={showSocial}
        onToggle={() => setShowSocial(!showSocial)}
      >
        <SocialParticipation />
      </ResponsiveSection>

      {/* GUIDELINES */}

      <ResponsiveSection
        title="Participation guidelines"
        description="Give freely. Respect dignity and consent."
        icon={<CheckCircle2 className="w-5 h-5" />}
        open={showGuidelines}
        onToggle={() => setShowGuidelines(!showGuidelines)}
      >
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              Participation is voluntary and free. Your
              message should reflect something you are
              genuinely willing and able to offer.
            </p>

            <p>
              Respect personal boundaries, privacy,
              dignity and consent. No participant is
              required to give beyond their capacity.
            </p>

            <p>
              No purchase is required. Download your
              artwork and print it locally.
            </p>
          </div>

          <div className="bg-[#F4F1EA] border border-[#0A0A0A]/20 p-4">
            {renderAgreement()}
          </div>
        </div>
      </ResponsiveSection>

      {/* CLOSING */}

      <section className="bg-[#008066] text-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-5 sm:p-7 lg:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-['Bricolage_Grotesque']">
            Love is something we do.
          </h2>

          <p className="text-sm text-white/85 mt-2">
            One message can make it easier for someone
            to ask for help.
          </p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className={`${buttonClass} bg-[#FFFFFE] text-[#008066]`}
        >
          <Share2 className="w-4 h-4" />
          Spread the Movement
        </button>
      </section>

      {/* MOBILE STICKY ACTION BAR */}

      {studioVisible && !modalOpen && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFE] border-t-2 border-[#0A0A0A] p-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          <div className="flex items-stretch gap-1.5 max-w-xl mx-auto">
            <button
              type="button"
              onClick={startCustomization}
              aria-label="Create My Own Design"
              className="flex-[1.3] min-w-0 min-h-11 px-1 bg-[#008066] text-white border-2 border-[#0A0A0A] flex items-center justify-center gap-1 text-[11px] leading-tight font-bold"
            >
              <Palette className="w-4 h-4 shrink-0" />
              Create My Own Design
            </button>
            {!previewVisible && (
              <button
                type="button"
                aria-label="View artwork"
                onClick={() => scrollTo(previewSectionRef.current)}
                className="w-11 h-11 shrink-0 border-2 border-[#0A0A0A] flex items-center justify-center"
              >
                <Eye className="w-5 h-5 text-[#008066]" />
              </button>
            )}

            <button
              type="button"
              disabled={artworkUnavailable}
              onClick={openDownload}
              className="flex-1 min-w-0 min-h-11 px-1 bg-[#FFFFFE] text-[#008066] border-2 border-[#0A0A0A] flex items-center justify-center gap-1 text-[11px] leading-tight font-bold disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Print Pack
            </button>

            <button
              type="button"
              disabled={artworkUnavailable}
              onClick={openOrder}
              className="flex-1 min-w-0 min-h-11 px-1 bg-[#FFD23F] border-2 border-[#0A0A0A] flex items-center justify-center gap-1 text-[11px] leading-tight font-bold disabled:opacity-50"
            >
              <Shirt className="w-4 h-4" />
              Order T-shirt
            </button>
          </div>
        </div>
      )}

      {downloadNotice && (
        <div role="status" className="fixed bottom-24 lg:bottom-5 right-4 left-4 sm:left-auto sm:max-w-sm z-50 bg-[#FFFFFE] border-2 border-[#008066] shadow-[4px_4px_0px_#0A0A0A] p-4 flex items-start gap-3 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-[#008066]" />
          <span className="flex-1">{downloadNotice}</span>
          <button type="button" aria-label="Dismiss download notice" onClick={() => setDownloadNotice('')}><X className="w-5 h-5" /></button>
        </div>
      )}

      {/* DOWNLOAD MODAL */}

      {showGuide && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={() => setShowGuide(false)}>
          <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="mlc-guide-title" tabIndex={-1} onClick={event => event.stopPropagation()} className={`${panelClass} w-full max-w-md max-h-[85dvh] overflow-y-auto p-5 space-y-4`}>
            <div className="flex items-start justify-between gap-3"><Heart className="w-8 h-8 text-[#008066]"/><button type="button" aria-label="Close guide" onClick={() => setShowGuide(false)} className="p-2"><X className="w-5 h-5"/></button></div>
            <h2 id="mlc-guide-title" className="text-2xl font-extrabold">Create your own message of love.</h2>
            <p className="text-sm">Create and preview your design for free. The digital print pack starts at $1 or ₦1,500.</p>
            <ol className="space-y-3 text-sm list-decimal pl-5">
              <li><strong>Choose a design.</strong> Select one of the seven templates.</li>
              <li><strong>Personalize your message.</strong> Write what you can freely offer and your invitation.</li>
              <li><strong>Choose colours and background.</strong> Keep your message readable against the shirt.</li>
              <li><strong>Review and print.</strong> Open Print Pack, accept the guidelines, complete your contribution and download both PNG files in the ZIP. Extract them before printing.</li>
            </ol>
            <p className="text-xs bg-[#F4F1EA] p-3">Model illustrations are previews only. Print the official front artwork and back QR artwork, not the model.</p>
            <button type="button" className={`${buttonClass} bg-[#008066] text-white w-full`} onClick={() => { startCustomization(); setShowGuide(false); }}>Create my artwork <ArrowRight className="w-4 h-4"/></button>
            <a href="/make-love-contagious-guide.pdf" download className={`${buttonClass} w-full text-[#008066]`}><Download className="w-4 h-4"/> Download instruction guide (PDF)</a>
            <button type="button" className="w-full text-xs font-bold" onClick={() => setShowGuide(false)}>Not now</button>
          </div>
        </div>
      )}
      {showDownload && (
        <div className="fixed inset-0 z-[100] bg-black/60 p-4 flex items-center justify-center">
          <div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Review and download print pack"
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[7px_7px_0px_#0A0A0A] outline-none"
          >
            <div className="flex items-center justify-between p-5 border-b-2 border-[#0A0A0A]">
              <div>
                <h2 className="text-lg font-extrabold">
                  Review your print pack
                </h2>

                <p className="text-xs text-[#293241]/65">
                  From $1 or ₦1,500 · Digital artwork only
                </p>
              </div>

              <button
                type="button"
                aria-label="Close"
                disabled={downloading}
                onClick={() => {
                  setShowDownload(false);
                  setError('');
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="bg-[#F4F1EA] border border-[#0A0A0A]/20 p-3">
                <p className="text-xs font-bold text-[#008066]">
                  {templateName}
                </p>

                <p className="font-extrabold break-words">
                  {message}
                </p>

                <p className="text-xs mt-1">
                  4500 × 5400 pixels · PNG
                </p>
              </div>

              <AnimatedShirtMockup message={message}
              shirtColor={shirtColor}
              artworkKey={JSON.stringify([message, invitation, artworkColor, designStyle, includeBackground])}
              renderFront={() => generateMLCArtwork({ message: message.trim(), invitation: invitation.trim(), artworkColor, designStyle, includeBackground, templateVersion: MLC_TEMPLATE_VERSION }, 900)}
              renderBack={() => generateBackPrintQR(900)}
              onPause={() => setAutoRotate(false)}
              onPlay={() => setAutoRotate(true)} rotating={false} compact />
              <div className="grid grid-cols-2 gap-3">
                <div className="border-2 border-[#0A0A0A] p-2 space-y-2">
                  <PrintPackFrontPreview
                    message={message.trim()}
                    invitation={invitation.trim()}
                    artworkColor={artworkColor}
                    designStyle={designStyle}
                    includeBackground={includeBackground}
                  />
                  <p className="text-xs font-extrabold">01 · Front artwork</p>
                  <p className="text-[10px]">{includeBackground ? 'Patterned PNG' : 'Transparent PNG'}</p>
                </div>
                <div className="border-2 border-[#0A0A0A] p-2 space-y-2">
                  <QRPreview className="aspect-[5/6]" />
                  <p className="text-xs font-extrabold">02 · Back artwork</p>
                  <p className="text-[10px]">Official campaign QR · PNG</p>
                </div>
              </div>
              <div className="bg-[#F4F1EA] p-3 space-y-2 text-xs leading-relaxed">
                <p><strong>Selected format:</strong> {includeBackground ? 'With background' : 'Transparent PNG'}</p>
                <p>{includeBackground ? 'The campaign pattern is part of the front image and will print with your design.' : 'The front image has no background pattern. Your shirt colour will show through transparent areas.'}</p>
                <p><strong>Artwork colour:</strong> {artworkColourName} · <strong>Shirt colour:</strong> {shirtColourName}</p>
                <p>Both PNG files are 4500 × 5400 pixels. Extract the ZIP and give both files to your printer. The front design and official back QR must be printed separately. The shirt colour is a preview, not a separate shirt image.</p>
                <button type="button" disabled={downloading} onClick={() => { setShowDownload(false); setError(''); }} className="underline font-bold text-[#008066]">Return to studio to change selection</button>
              </div>
              <fieldset disabled={downloading} className="space-y-3">
                {renderAgreement()}
                <button type="button" disabled={!accepted || downloading} onClick={() => handleDownload(includeBackground)} className={`${buttonClass} w-full min-h-12 bg-[#008066] text-white`}>
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {downloading ? 'Preparing both files...' : 'Review Contribution & Download'}
                </button>
              </fieldset>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#C62828] border border-[#C62828] bg-red-50 p-3"
                >
                  {error}
                </p>
              )}

              {downloading && (
                <p className="flex items-center justify-center gap-2 text-sm font-bold text-[#008066]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating your artwork...
                </p>
              )}

              <p className="text-xs leading-relaxed text-[#293241]/65">
                When you wear your T-shirt, capture your
                moments, share them on social media and tag
                ELI7 Foundation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ORDER MODAL */}

      {showOrder && (
        <div className="fixed inset-0 z-[100] bg-black/60 p-3 sm:p-5 flex items-center justify-center">
          <div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Personalized T-shirt order"
            className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[7px_7px_0px_#0A0A0A] outline-none"
          >
            <div className="sticky top-0 z-10 bg-[#FFFFFE] border-b-2 border-[#0A0A0A] p-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold">
                  Your Personalized T-shirt
                </h2>

                <p className="text-xs text-[#293241]/65">
                  Make your message wearable.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close order form"
                disabled={submitting}
                onClick={() => {
                  setShowOrder(false);
                  setError('');
                  setOrderReference('');
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {orderReference ? (
                <div className="text-center space-y-5 py-5">
                  <CheckCircle2 className="w-14 h-14 mx-auto text-[#008066]" />

                  <h3 className="text-2xl font-extrabold">
                    Order request received!
                  </h3>

                  <p className="text-sm">
                    Your personalized message and shirt
                    preferences have been saved.
                  </p>

                  <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] p-4 break-all">
                    <p className="text-xs font-bold text-[#008066]">
                      Your order reference
                    </p>

                    <p className="font-extrabold mt-2">
                      {orderReference}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed">
                    Check your payment details before production begins.
                  </p>

                  <div className="bg-[#F4F1EA] border border-[#0A0A0A]/25 p-4 space-y-3">
                    <p className="font-extrabold text-[#008066]">
                      Invite others to join.
                    </p>

                    <QRDownloadButton />
                  </div>

                  <p className="text-sm leading-relaxed">
                    Remember to share pictures and videos
                    of yourself putting love into action
                    and tag ELI7 Foundation.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setShowOrder(false);
                      setOrderReference('');
                      setOrder(initialOrder);
                    }}
                    className={`${buttonClass} bg-[#008066] text-white w-full`}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleOrder}
                  className="space-y-5"
                >
                  <fieldset
                    disabled={submitting}
                    className="space-y-5 min-w-0"
                  >
                    <div className="bg-[#F4F1EA] border border-[#0A0A0A]/25 p-4 space-y-2">
                      <p className="text-xs font-bold text-[#008066]">
                        Your design is attached
                      </p>

                      <p className="text-lg font-extrabold break-words">
                        {message}
                      </p>

                      <p className="text-xs break-words">
                        {invitation}
                      </p>

                      <p className="text-xs">
                        {templateName} · {artworkColourName}
                        {' '}artwork · {shirtColourName} shirt
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="space-y-2 text-xs font-bold">
                        <span>Size</span>

                        <select
                          value={order.shirt_size}
                          onChange={(event) =>
                            setOrder({
                              ...order,
                              shirt_size: event.target.value,
                            })
                          }
                          className={inputClass}
                        >
                          {MLC_SIZES.map((size) => (
                            <option key={size} value={size}>
                              {size}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-2 text-xs font-bold">
                        <span>Quantity</span>

                        <input
                          type="number"
                          min={1}
                          max={100}
                          required
                          value={order.quantity}
                          onChange={(event) =>
                            setOrder({
                              ...order,
                              quantity: Number(event.target.value),
                            })
                          }
                          className={inputClass}
                        />
                      </label>
                    </div>

                    <h3 className="font-extrabold">
                      Contact information
                    </h3>

                    {([
                      ['customer_name', 'Full name', 'text'],
                      ['email', 'Email address', 'email'],
                      ['phone', 'Phone / WhatsApp number', 'tel'],
                    ] as const).map(([key, label, type]) => (
                      <label
                        key={key}
                        className="block space-y-2 text-xs font-bold"
                      >
                        <span>{label}</span>

                        <input
                          required
                          type={type}
                          value={order[key]}
                          maxLength={key === 'phone' ? 30 : 200}
                          onChange={(event) =>
                            setOrder({
                              ...order,
                              [key]: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </label>
                    ))}

                    <h3 className="font-extrabold">
                      Delivery information
                    </h3>

                    <label className="block space-y-2 text-xs font-bold">
                      <span>Delivery address</span>

                      <textarea
                        required
                        rows={2}
                        maxLength={500}
                        value={order.delivery_address}
                        onChange={(event) =>
                          setOrder({
                            ...order,
                            delivery_address: event.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      {([
                        ['city', 'City'],
                        ['state', 'State / Region'],
                      ] as const).map(([key, label]) => (
                        <label
                          key={key}
                          className="space-y-2 text-xs font-bold"
                        >
                          <span>{label}</span>

                          <input
                            required
                            value={order[key]}
                            onChange={(event) =>
                              setOrder({
                                ...order,
                                [key]: event.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </label>
                      ))}
                    </div>

                    <label className="block space-y-2 text-xs font-bold">
                      <span>Country</span>

                      <select
                        required
                        autoComplete="country"
                        value={order.country}
                        onChange={(event) =>
                          setOrder({
                            ...order,
                            country: event.target.value,
                          })
                        }
                        className={inputClass}
                      >
                        <option value="">
                          Select your country
                        </option>

                        {DELIVERY_COUNTRIES.map(country => (
                          <option
                            key={country.code}
                            value={country.code}
                          >
                            {country.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-2 text-xs font-bold">
                      <span>Additional instructions (optional)</span>

                      <textarea
                        rows={2}
                        maxLength={500}
                        value={order.customer_notes}
                        onChange={(event) =>
                          setOrder({
                            ...order,
                            customer_notes: event.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </label>

                    <div className="bg-[#F4F1EA] border border-[#0A0A0A]/20 p-3">
                      {renderAgreement()}
                    </div>
                  </fieldset>

                  <div className="bg-[#008066]/5 border border-[#008066]/30 p-3 text-xs leading-relaxed">
                    Review your shirt price and calculated delivery cost before secure payment. Production starts after payment is verified.
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-xs text-[#C62828] bg-red-50 border border-[#C62828] p-3"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`${buttonClass} bg-[#008066] text-white w-full`}
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}

                    {submitting
                      ? 'Submitting Order...'
                      : 'Review Price & Delivery'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
      {paymentDraft && (
        <MLCCheckoutDialog
          key={paymentDraft.kind}
          draft={paymentDraft}
          onClose={() => setPaymentDraft(null)}
        />
      )}

    </main>
  );
}
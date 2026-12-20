'use client';

import {
  useEffect,
  useRef,
  useState,
  useMemo,
} from 'react';

import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';

import {
  CreditCard,
  Download,
  Loader2,
  Plus,
  Trash2,
  X,
  QrCode,
  Barcode,
  Scan,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

import { readTeamMember } from './actions';

// ==================================================
// OFFICIAL ELI7 FOUNDATION BRAND ASSETS
// ==================================================

const OFFICIAL_LOGO =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1793762135/a_clean_vector_style_sticker_emoji_illustration_on_bnu77d.png';

const FRONT_PATTERN =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1794763399/681d4e2f-777f-43b6-9624-31e52c494f44.png';

const ORGANIZATION_NAME = 'ELI7 FOUNDATION';

const FULL_ORGANIZATION_NAME =
  'Extend Love Initiative Humanitarian Foundation';

const WEBSITE = 'https://eli7foundation.org';

const VERIFICATION_PAGE =
  'https://eli7foundation.org/verify/member';

const LOST_CARD_NOTICE =
  'If found, please return this card to ELI7 Foundation.';

const CONTACT_PAGE =
  'eli7foundation.org/contact';

// ==================================================
// TYPES
// ==================================================

type Template =
  | 'classic'
  | 'executive'
  | 'minimal';

type CodePreference =
  | 'qr'
  | 'barcode'
  | 'both';

interface Member {
  id: string;
  member_id: string;
  name: string;
  role: string;
  category: 'board' | 'team';
  area: string;
  image: string;
  membership_status: string;
  credential_status: string;
  credential_code: string | null;
  issued_at: string | null;
  expires_at: string | null;
}

interface ExtraField {
  label: string;
  value: string;
}

interface CardOptions {
  template: Template;
  codePreference: CodePreference;
  phone: string;
  email: string;
  extras: ExtraField[];
}

interface Props {
  member: Member;
  adminPassword: string;
}

// ==================================================
// PRINT DIMENSIONS
// ==================================================

const CARD_WIDTH_MM = 85.6;
const CARD_HEIGHT_MM = 53.98;

// Approximately 300 DPI.

const PRINT_WIDTH = 1011;
const PRINT_HEIGHT = 638;

// Drawing coordinates.

const W = 856;
const H = 540;

const COLORS = {
  green: '#008066',
  darkGreen: '#006C57',
  cream: '#F4F1EA',
  indigo: '#293241',
  black: '#0A0A0A',
  white: '#FFFFFF',
};

const TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Signature ELI7 pattern and green',
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Signature pattern and dark indigo',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean centred layout',
  },
] as const;

const CODE_OPTIONS = [
  {
    value: 'qr',
    label: 'QR Code Only',
    description: 'Smartphone camera verification',
    icon: QrCode,
  },
  {
    value: 'barcode',
    label: 'Barcode Only',
    description: 'Compatible barcode readers',
    icon: Barcode,
  },
  {
    value: 'both',
    label: 'Both Codes',
    description: 'QR code and barcode',
    icon: Scan,
  },
] as const;

// ==================================================
// INTERFACE STYLES
// ==================================================

const control =
  'w-full border-2 border-[#293241] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#008066] focus:ring-2 focus:ring-[#008066]/20';

const button =
  'inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-white px-3 py-2 text-sm font-bold hover:bg-[#F4F1EA] disabled:cursor-not-allowed disabled:opacity-50';

const primary =
  'inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#008066] px-4 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#0A0A0A] hover:bg-[#006C57] disabled:cursor-not-allowed disabled:opacity-50';

// ==================================================
// GENERAL UTILITIES
// ==================================================

function verificationURL(code: string) {
  return (
    VERIFICATION_PAGE +
    '#code=' +
    encodeURIComponent(code)
  );
}

function todayInLagos() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find(part => part.type === type)?.value || '';

  return [
    get('year'),
    get('month'),
    get('day'),
  ].join('-');
}

function validCredential(member: Member) {
  return (
    member.membership_status === 'active' &&
    member.credential_status === 'active' &&
    Boolean(member.credential_code) &&
    (
      !member.expires_at ||
      member.expires_at >= todayInLagos()
    )
  );
}

// DATE IS RETRIEVED FROM SUPABASE.
// NOT GENERATED FROM THE CURRENT DATE.

function formatIssueDate(value: string | null) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function categoryLabel(member: Member) {
  return member.category === 'board'
    ? 'BOARD OF DIRECTORS'
    : 'TEAM MEMBER';
}

function getError(
  error: unknown,
  fallback: string
) {
  return (
    (error as { message?: string })?.message ||
    fallback
  );
}

function createCanvas() {
  const canvas =
    document.createElement('canvas');

  canvas.width = PRINT_WIDTH;
  canvas.height = PRINT_HEIGHT;

  const ctx =
    canvas.getContext('2d');

  if (!ctx) {
    throw new Error(
      'Your browser does not support canvas.'
    );
  }

  ctx.scale(
    PRINT_WIDTH / W,
    PRINT_HEIGHT / H
  );

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  return {
    canvas,
    ctx,
  };
}

function loadImage(
  src: string
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    if (/^https?:\/\//i.test(src)) {
      image.crossOrigin = 'anonymous';
    }

    image.onload = () => resolve(image);

    image.onerror = () => {
      reject(
        new Error(
          'Unable to load a required photograph or brand image. Check its URL and access permissions.'
        )
      );
    };

    image.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) {
        resolve(blob);
      } else {
        reject(
          new Error('Unable to export image.')
        );
      }
    }, 'image/png');
  });
}

function downloadBlob(
  blob: Blob,
  filename: string
) {
  const url = URL.createObjectURL(blob);

  const anchor =
    document.createElement('a');

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 3000);
}

// ==================================================
// DRAWING UTILITIES
// ==================================================

function rectangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string
) {
  ctx.fillStyle = color;

  ctx.fillRect(
    x,
    y,
    width,
    height
  );
}

function lineText(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  maxWidth: number,
  weight = 400,
  align: CanvasTextAlign = 'left'
) {
  let fontSize = size;

  ctx.font =
    `${weight} ${fontSize}px Arial, sans-serif`;

  while (
    ctx.measureText(value).width > maxWidth &&
    fontSize > 14
  ) {
    fontSize--;

    ctx.font =
      `${weight} ${fontSize}px Arial, sans-serif`;
  }

  if (
    ctx.measureText(value).width > maxWidth
  ) {
    throw new Error(
      `This text is too long for the card: ${value}`
    );
  }

  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';

  ctx.fillText(value, x, y);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number
) {
  const words =
    value.trim().split(/\s+/);

  const lines: string[] = [];

  let current = '';

  for (const word of words) {
    const candidate = current
      ? `${current} ${word}`
      : word;

    if (
      current &&
      ctx.measureText(candidate).width > maxWidth
    ) {
      lines.push(current);

      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) lines.push(current);

  return lines;
}

function multilineText(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  color: string,
  maxLines = 2,
  weight = 700,
  align: CanvasTextAlign = 'left'
) {
  let fontSize = size;
  let lines: string[] = [];

  while (fontSize >= 14) {
    ctx.font =
      `${weight} ${fontSize}px Arial, sans-serif`;

    lines = wrapLines(
      ctx,
      value,
      maxWidth
    );

    if (
      lines.length <= maxLines &&
      lines.every(
        line =>
          ctx.measureText(line).width <= maxWidth
      )
    ) {
      break;
    }

    fontSize--;
  }

  if (
    fontSize < 14 ||
    lines.length > maxLines
  ) {
    throw new Error(
      `This text is too long for the selected design: ${value}`
    );
  }

  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';

  lines.forEach((line, index) => {
    ctx.fillText(
      line,
      x,
      y + index * fontSize * 1.15
    );
  });
}

// ==================================================
// IMAGE COVER
// ==================================================

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  verticalPosition = 0.5
) {
  const imageRatio =
    image.naturalWidth / image.naturalHeight;

  const targetRatio =
    width / height;

  let sourceWidth =
    image.naturalWidth;

  let sourceHeight =
    image.naturalHeight;

  if (imageRatio > targetRatio) {
    sourceWidth =
      image.naturalHeight * targetRatio;
  } else {
    sourceHeight =
      image.naturalWidth / targetRatio;
  }

  const sourceX =
    (image.naturalWidth - sourceWidth) / 2;

  const sourceY =
    (image.naturalHeight - sourceHeight) *
    verticalPosition;

  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
}

// ==================================================
// ORIGINAL FRONT PATTERN
// ==================================================

function drawFrontPattern(
  ctx: CanvasRenderingContext2D,
  pattern: HTMLImageElement
) {
  rectangle(
    ctx,
    0,
    0,
    W,
    H,
    COLORS.cream
  );

  // Use the original contour-line background.
  // No replacement or artificial pattern.

  drawImageCover(
    ctx,
    pattern,
    0,
    0,
    W,
    H
  );
}

// ==================================================
// OFFICIAL LOGO WATERMARK — BACK ONLY
// ==================================================

function drawBackWatermark(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement
) {
  const maxWidth = 525;
  const maxHeight = 390;

  const scale = Math.min(
    maxWidth / logo.naturalWidth,
    maxHeight / logo.naturalHeight
  );

  const width =
    logo.naturalWidth * scale;

  const height =
    logo.naturalHeight * scale;

  const x =
    (W - width) / 2;

  const y =
    (H - height) / 2;

  ctx.save();

  // The logo should remain visible but should
  // not interfere with printed text or scanning.

  ctx.globalAlpha = 0.13;

  ctx.drawImage(
    logo,
    x,
    y,
    width,
    height
  );

  ctx.restore();
}

// ==================================================
// PROFILE PHOTOGRAPH
// ==================================================

function drawPhoto(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  borderColor: string
) {
  rectangle(
    ctx,
    x - 4,
    y - 4,
    width + 8,
    height + 8,
    borderColor
  );

  drawImageCover(
    ctx,
    image,
    x,
    y,
    width,
    height,
    0.2
  );
}

// ==================================================
// ORGANIZATION HEADER
// ==================================================

function drawHeader(
  ctx: CanvasRenderingContext2D,
  background: string,
  textColor: string,
  centered = false
) {
  rectangle(
    ctx,
    0,
    0,
    W,
    100,
    background
  );

  const textX = centered
    ? W / 2
    : 34;

  const align = centered
    ? 'center'
    : 'left';

  lineText(
    ctx,
    ORGANIZATION_NAME,
    textX,
    19,
    35,
    textColor,
    788,
    800,
    align
  );

  lineText(
    ctx,
    FULL_ORGANIZATION_NAME,
    textX,
    61,
    20,
    textColor,
    788,
    400,
    align
  );
}

// ==================================================
// FRONT FOOTER — DATE OF ISSUE
// ==================================================

function drawFrontFooter(
  ctx: CanvasRenderingContext2D,
  member: Member,
  background: string,
  textColor: string
) {
  rectangle(
    ctx,
    0,
    450,
    W,
    90,
    background
  );

  lineText(
    ctx,
    categoryLabel(member),
    35,
    469,
    23,
    textColor,
    455,
    800
  );

  lineText(
    ctx,
    'OFFICIAL PERSONNEL ID',
    35,
    500,
    16,
    textColor,
    455,
    500
  );

  const issuedDate =
    formatIssueDate(member.issued_at);

  if (issuedDate) {
    lineText(
      ctx,
      'DATE OF ISSUE',
      815,
      469,
      15,
      textColor,
      280,
      600,
      'right'
    );

    lineText(
      ctx,
      issuedDate,
      815,
      493,
      22,
      textColor,
      280,
      800,
      'right'
    );
  }
}

// ==================================================
// TEMPLATE ONE — CLASSIC
// ==================================================

function drawClassic(
  ctx: CanvasRenderingContext2D,
  member: Member,
  photo: HTMLImageElement,
  pattern: HTMLImageElement
) {
  drawFrontPattern(
    ctx,
    pattern
  );

  drawHeader(
    ctx,
    COLORS.green,
    COLORS.white
  );

  drawPhoto(
    ctx,
    photo,
    38,
    133,
    216,
    278,
    COLORS.green
  );

  // NAME

  multilineText(
    ctx,
    member.name.toUpperCase(),
    286,
    145,
    530,
    38,
    COLORS.green,
    2,
    800
  );

  // ROLE

  multilineText(
    ctx,
    member.role,
    286,
    236,
    530,
    27,
    COLORS.indigo,
    2,
    600
  );

  if (member.area) {
    lineText(
      ctx,
      member.area,
      286,
      304,
      20,
      COLORS.indigo,
      530
    );
  }

  // MEMBER ID

  lineText(
    ctx,
    'MEMBER ID',
    286,
    352,
    17,
    COLORS.indigo,
    530,
    700
  );

  lineText(
    ctx,
    member.member_id,
    286,
    377,
    31,
    COLORS.green,
    530,
    800
  );

  drawFrontFooter(
    ctx,
    member,
    COLORS.green,
    COLORS.white
  );
}

// ==================================================
// TEMPLATE TWO — EXECUTIVE
// ==================================================

function drawExecutive(
  ctx: CanvasRenderingContext2D,
  member: Member,
  photo: HTMLImageElement,
  pattern: HTMLImageElement
) {
  drawFrontPattern(
    ctx,
    pattern
  );

  drawHeader(
    ctx,
    COLORS.indigo,
    COLORS.white
  );

  rectangle(
    ctx,
    40,
    132,
    65,
    7,
    COLORS.green
  );

  drawPhoto(
    ctx,
    photo,
    610,
    135,
    206,
    274,
    COLORS.indigo
  );

  multilineText(
    ctx,
    member.name.toUpperCase(),
    40,
    160,
    535,
    39,
    COLORS.indigo,
    2,
    800
  );

  multilineText(
    ctx,
    member.role,
    40,
    252,
    535,
    26,
    COLORS.green,
    2,
    600
  );

  if (member.area) {
    lineText(
      ctx,
      member.area,
      40,
      316,
      18,
      COLORS.indigo,
      535
    );
  }

  lineText(
    ctx,
    member.member_id,
    40,
    366,
    33,
    COLORS.indigo,
    535,
    800
  );

  drawFrontFooter(
    ctx,
    member,
    COLORS.indigo,
    COLORS.white
  );
}

// ==================================================
// TEMPLATE THREE — MINIMAL
// ==================================================

function drawMinimal(
  ctx: CanvasRenderingContext2D,
  member: Member,
  photo: HTMLImageElement,
  pattern: HTMLImageElement
) {
  drawFrontPattern(
    ctx,
    pattern
  );

  drawHeader(
    ctx,
    'rgba(244, 241, 234, 0.70)',
    COLORS.green,
    true
  );

  rectangle(
    ctx,
    0,
    0,
    10,
    H,
    COLORS.green
  );

  drawPhoto(
    ctx,
    photo,
    336,
    113,
    184,
    184,
    COLORS.green
  );

  multilineText(
    ctx,
    member.name.toUpperCase(),
    W / 2,
    309,
    750,
    31,
    COLORS.indigo,
    2,
    800,
    'center'
  );

  multilineText(
    ctx,
    member.role,
    W / 2,
    384,
    750,
    22,
    COLORS.green,
    2,
    600,
    'center'
  );

  lineText(
    ctx,
    member.member_id,
    W / 2,
    437,
    28,
    COLORS.indigo,
    750,
    800,
    'center'
  );

  rectangle(
    ctx,
    0,
    480,
    W,
    60,
    COLORS.green
  );

  lineText(
    ctx,
    categoryLabel(member),
    35,
    499,
    21,
    COLORS.white,
    430,
    700
  );

  const issuedDate =
    formatIssueDate(member.issued_at);

  if (issuedDate) {
    lineText(
      ctx,
      `Issued: ${issuedDate}`,
      815,
      499,
      20,
      COLORS.white,
      330,
      700,
      'right'
    );
  }
}

// ==================================================
// HIGH-QUALITY QR CODE
// ==================================================

async function drawQRCode(
  ctx: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
  size: number
) {
  const url =
    verificationURL(code);

  const qrCanvas =
    document.createElement('canvas');

  const qrData =
    QRCode.create(url, {
      errorCorrectionLevel: 'M',
    });

  const pixelX = Math.round(
    x * PRINT_WIDTH / W
  );

  const pixelY = Math.round(
    y * PRINT_HEIGHT / H
  );

  const pixelSize = Math.floor(
    Math.min(
      size * PRINT_WIDTH / W,
      size * PRINT_HEIGHT / H
    )
  );

  const totalModules =
    qrData.modules.size + 8;

  const moduleScale = Math.max(
    1,
    Math.floor(
      pixelSize / totalModules
    )
  );

  await QRCode.toCanvas(
    qrCanvas,
    url,
    {
      scale: moduleScale,
      margin: 4,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    }
  );

  ctx.save();

  ctx.setTransform(
    1, 0, 0, 1, 0, 0
  );

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#FFFFFF';

  ctx.fillRect(
    pixelX,
    pixelY,
    pixelSize,
    pixelSize
  );

  ctx.drawImage(
    qrCanvas,
    pixelX + Math.floor(
      (pixelSize - qrCanvas.width) / 2
    ),
    pixelY + Math.floor(
      (pixelSize - qrCanvas.height) / 2
    )
  );

  ctx.restore();
}

// ==================================================
// HIGH-QUALITY LINEAR BARCODE
// ==================================================

function drawLinearBarcode(
  ctx: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const barcodeCanvas =
    document.createElement('canvas');

  const pixelX = Math.round(
    x * PRINT_WIDTH / W
  );

  const pixelY = Math.round(
    y * PRINT_HEIGHT / H
  );

  const pixelWidth = Math.floor(
    width * PRINT_WIDTH / W
  );

  const pixelHeight = Math.floor(
    height * PRINT_HEIGHT / H
  );

  JsBarcode(
    barcodeCanvas,
    code,
    {
      format: 'CODE128',
      width: 1,
      height: 50,
      margin: 10,
      displayValue: false,
    }
  );

  const moduleWidth = Math.floor(
    pixelWidth / barcodeCanvas.width
  );

  if (moduleWidth < 2) {
    throw new Error(
      'Insufficient room for a readable barcode.'
    );
  }

  JsBarcode(
    barcodeCanvas,
    code,
    {
      format: 'CODE128',
      background: '#FFFFFF',
      lineColor: '#000000',
      width: moduleWidth,
      height: Math.max(
        40,
        pixelHeight - 44
      ),
      margin: 0,
      marginLeft: moduleWidth * 10,
      marginRight: moduleWidth * 10,
      marginTop: 5,
      marginBottom: 5,
      displayValue: true,
      font: 'monospace',
      fontSize: 20,
      textMargin: 3,
    }
  );

  if (
    barcodeCanvas.width > pixelWidth ||
    barcodeCanvas.height > pixelHeight
  ) {
    throw new Error(
      'Barcode does not fit within the printable area.'
    );
  }

  ctx.save();

  ctx.setTransform(
    1, 0, 0, 1, 0, 0
  );

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#FFFFFF';

  ctx.fillRect(
    pixelX,
    pixelY,
    pixelWidth,
    pixelHeight
  );

  ctx.drawImage(
    barcodeCanvas,
    pixelX + Math.floor(
      (pixelWidth - barcodeCanvas.width) / 2
    ),
    pixelY + Math.floor(
      (pixelHeight - barcodeCanvas.height) / 2
    )
  );

  ctx.restore();
}

// ==================================================
// BACK SIDE — WATERMARK AND VERIFICATION
// ==================================================

async function drawBack(
  ctx: CanvasRenderingContext2D,
  member: Member,
  options: CardOptions,
  logo: HTMLImageElement
) {
  if (!member.credential_code) {
    throw new Error(
      'This member has no verification code.'
    );
  }

  const executive =
    options.template === 'executive';

  const accent = executive
    ? COLORS.indigo
    : COLORS.green;

  const textColor =
    COLORS.indigo;

  const qrOnly =
    options.codePreference === 'qr';

  const barcodeOnly =
    options.codePreference === 'barcode';

  const showQR =
    qrOnly ||
    options.codePreference === 'both';

  const showBarcode =
    barcodeOnly ||
    options.codePreference === 'both';

  // ==============================================
  // BACKGROUND
  // ==============================================

  rectangle(
    ctx,
    0,
    0,
    W,
    H,
    COLORS.cream
  );

  // OFFICIAL LOGO AS WATERMARK

  drawBackWatermark(
    ctx,
    logo
  );

  // ==============================================
  // HEADER
  // ==============================================

  rectangle(
    ctx,
    0,
    0,
    W,
    82,
    accent
  );

  lineText(
    ctx,
    'VERIFY THIS ID CARD',
    34,
    17,
    29,
    COLORS.white,
    788,
    800
  );

  lineText(
    ctx,
    ORGANIZATION_NAME,
    34,
    51,
    17,
    COLORS.white,
    788,
    600
  );

  // ==============================================
  // OPTIONAL CONTACT AND CUSTOM DETAILS
  // ==============================================

  const fields: ExtraField[] = [
    {
      label: 'PHONE',
      value: options.phone,
    },
    {
      label: 'EMAIL',
      value: options.email,
    },
    ...options.extras,
  ].filter(
    field =>
      field.label.trim() &&
      field.value.trim()
  );

  if (fields.length > 4) {
    throw new Error(
      'A maximum of four additional details can fit on the card.'
    );
  }

  if (fields.length > 0) {
    fields.forEach((field, index) => {
      const x = barcodeOnly
        ? 35 + (index % 2) * 410
        : 35;

      const y = barcodeOnly
        ? 110 + Math.floor(index / 2) * 80
        : 101 + index * 50;

      const maxWidth = barcodeOnly
        ? 370
        : qrOnly
          ? 450
          : 515;

      lineText(
        ctx,
        field.label.toUpperCase().trim(),
        x,
        y,
        15,
        accent,
        maxWidth,
        800
      );

      lineText(
        ctx,
        field.value.trim(),
        x,
        y + 20,
        21,
        textColor,
        maxWidth,
        500
      );
    });
  } else {
    lineText(
      ctx,
      'PERSONNEL IDENTIFICATION',
      35,
      115,
      24,
      accent,
      barcodeOnly ? 780 : 480,
      800
    );

    multilineText(
      ctx,
      barcodeOnly
        ? 'Scan the barcode using a compatible reader, or enter the printed verification code on our official website.'
        : 'Scan the QR code using your smartphone camera to verify the identity and validity of this card.',
      35,
      164,
      barcodeOnly ? 780 : 450,
      24,
      textColor,
      barcodeOnly ? 3 : 5,
      400
    );
  }

  // ==============================================
  // VERIFICATION WEBSITE
  // ==============================================

  lineText(
    ctx,
    'eli7foundation.org/verify/member',
    35,
    barcodeOnly
      ? 280
      : qrOnly
        ? 342
        : 316,
    20,
    accent,
    barcodeOnly
      ? 780
      : qrOnly
        ? 450
        : 515,
    800
  );

  // ==============================================
  // QR CODE
  // ==============================================

  if (showQR) {
    const qrSize = qrOnly
      ? 298
      : 218;

    const qrX = qrOnly
      ? 520
      : 590;

    const qrY = qrOnly
      ? 104
      : 98;

    await drawQRCode(
      ctx,
      member.credential_code,
      qrX,
      qrY,
      qrSize
    );

    lineText(
      ctx,
      'SCAN TO VERIFY',
      qrX + qrSize / 2,
      qrY + qrSize + 11,
      16,
      accent,
      qrSize,
      800,
      'center'
    );
  }

  // ==============================================
  // BARCODE
  // ==============================================

  if (showBarcode) {
    drawLinearBarcode(
      ctx,
      member.credential_code,
      35,
      barcodeOnly ? 325 : 355,
      786,
      barcodeOnly ? 135 : 104
    );
  }

  // ==============================================
  // LOST CARD NOTICE — BOTTOM OF THE BACK
  // ==============================================

  rectangle(
    ctx,
    0,
    480,
    W,
    60,
    accent
  );

  lineText(
    ctx,
    LOST_CARD_NOTICE,
    W / 2,
    489,
    18,
    COLORS.white,
    790,
    600,
    'center'
  );

  lineText(
    ctx,
    CONTACT_PAGE,
    W / 2,
    513,
    15,
    COLORS.white,
    790,
    500,
    'center'
  );
}

// ==================================================
// GENERATE FRONT AND BACK
// ==================================================

async function generateCards(
  member: Member,
  options: CardOptions
) {
  if (!validCredential(member)) {
    throw new Error(
      'This member does not have a valid ID card credential.'
    );
  }

  if (!member.image) {
    throw new Error(
      'Add a photograph to this member first.'
    );
  }

  const [photo, pattern, logo] =
    await Promise.all([
      loadImage(member.image),
      loadImage(FRONT_PATTERN),
      loadImage(OFFICIAL_LOGO),
    ]);

  const front = createCanvas();
  const back = createCanvas();

  switch (options.template) {
    case 'classic':
      drawClassic(
        front.ctx,
        member,
        photo,
        pattern
      );
      break;

    case 'executive':
      drawExecutive(
        front.ctx,
        member,
        photo,
        pattern
      );
      break;

    case 'minimal':
      drawMinimal(
        front.ctx,
        member,
        photo,
        pattern
      );
      break;
  }

  await drawBack(
    back.ctx,
    member,
    options,
    logo
  );

  return {
    front: front.canvas,
    back: back.canvas,
  };
}

// ==================================================
// ID CARD DESIGNER
// ==================================================

export default function IDCardDesigner({
  member,
  adminPassword,
}: Props) {
  const [open, setOpen] =
    useState(false);

  const [template, setTemplate] =
    useState<Template>('classic');

  const [codePreference, setCodePreference] =
    useState<CodePreference>('qr');

  const [phone, setPhone] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [extras, setExtras] =
    useState<ExtraField[]>([]);

  const [previewLoading, setPreviewLoading] =
    useState(false);

  const [downloading, setDownloading] =
    useState(false);

  const [error, setError] =
    useState('');

  const [notice, setNotice] =
    useState('');

  const [previewError, setPreviewError] =
    useState('');

  const frontRef =
    useRef<HTMLCanvasElement>(null);

  const backRef =
    useRef<HTMLCanvasElement>(null);

  // ==================================================
  // CARD OPTIONS
  // ==================================================

  const options = useMemo<CardOptions>(
    () => ({
      template,
      codePreference,
      phone,
      email,
      extras,
    }),
    [
      template,
      codePreference,
      phone,
      email,
      extras,
    ]
  );

  // ==================================================
  // LIVE PREVIEW
  // ==================================================

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    setPreviewLoading(true);
    setPreviewError('');
    setNotice('');

    generateCards(
      member,
      options
    )
      .then(({ front, back }) => {
        if (cancelled) return;

        if (frontRef.current) {
          frontRef.current.width =
            PRINT_WIDTH;

          frontRef.current.height =
            PRINT_HEIGHT;

          frontRef.current
            .getContext('2d')
            ?.drawImage(front, 0, 0);
        }

        if (backRef.current) {
          backRef.current.width =
            PRINT_WIDTH;

          backRef.current.height =
            PRINT_HEIGHT;

          backRef.current
            .getContext('2d')
            ?.drawImage(back, 0, 0);
        }
      })
      .catch(e => {
        if (!cancelled) {
          setPreviewError(
            getError(
              e,
              'Unable to generate card preview.'
            )
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setPreviewLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    open,
    member,
    options,
  ]);

  // ==================================================
  // CUSTOM FIELDS
  // ==================================================

  function addField() {
    if (extras.length >= 2) return;

    setExtras(previous => [
      ...previous,
      {
        label: '',
        value: '',
      },
    ]);
  }

  function updateField(
    index: number,
    key: keyof ExtraField,
    value: string
  ) {
    setExtras(previous =>
      previous.map((field, i) =>
        i === index
          ? {
              ...field,
              [key]: value,
            }
          : field
      )
    );
  }

  function removeField(index: number) {
    setExtras(previous =>
      previous.filter(
        (_, i) => i !== index
      )
    );
  }

  // ==================================================
  // DOWNLOAD COMPLETE ZIP
  // ==================================================

  async function downloadCard() {
    if (
      downloading ||
      previewLoading ||
      previewError
    ) {
      return;
    }

    setDownloading(true);
    setError('');
    setNotice('');

    try {
      // Always recheck the live database credential.

      const result = await readTeamMember(
        adminPassword,
        member.id
      );

      if (
        result.error ||
        !result.data
      ) {
        throw new Error(
          result.error ||
          'Team member not found.'
        );
      }

      const latest =
        result.data as unknown as Member;

      if (!validCredential(latest)) {
        throw new Error(
          'This member no longer has a valid ID credential.'
        );
      }

      if (
        latest.credential_code !==
        member.credential_code
      ) {
        throw new Error(
          'The credential has changed. Refresh the team page.'
        );
      }

      // Confirm the exported card matches the preview.

      if (
        latest.name !== member.name ||
        latest.role !== member.role ||
        latest.image !== member.image ||
        latest.area !== member.area ||
        latest.category !== member.category ||
        latest.member_id !== member.member_id ||
        latest.issued_at !== member.issued_at
      ) {
        throw new Error(
          'Member details have changed. Refresh the team page before downloading.'
        );
      }

      const { front, back } =
        await generateCards(
          latest,
          options
        );

      const zip = new JSZip();

      // ==============================================
      // PNG FILES
      // ==============================================

      const [frontBlob, backBlob] =
        await Promise.all([
          canvasToBlob(front),
          canvasToBlob(back),
        ]);

      zip.file(
        'Front.png',
        frontBlob
      );

      zip.file(
        'Back.png',
        backBlob
      );

      // ==============================================
      // PRINT-SIZE PDF
      // ==============================================

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [
          CARD_WIDTH_MM,
          CARD_HEIGHT_MM,
        ],
        compress: true,
      });

      // FRONT

      pdf.addImage(
        front.toDataURL('image/png'),
        'PNG',
        0,
        0,
        CARD_WIDTH_MM,
        CARD_HEIGHT_MM
      );

      // BACK

      pdf.addPage(
        [
          CARD_WIDTH_MM,
          CARD_HEIGHT_MM,
        ],
        'landscape'
      );

      pdf.addImage(
        back.toDataURL('image/png'),
        'PNG',
        0,
        0,
        CARD_WIDTH_MM,
        CARD_HEIGHT_MM
      );

      zip.file(
        'Print-Ready.pdf',
        pdf.output('blob')
      );

      // ==============================================
      // PRINTING INSTRUCTIONS
      // ==============================================

      zip.file(
        'Printing-Instructions.txt',
        [
          ORGANIZATION_NAME,
          FULL_ORGANIZATION_NAME,
          '',
          'OFFICIAL PERSONNEL ID CARD',
          '',
          `Member: ${latest.name}`,
          `Designation: ${latest.role}`,
          `Member ID: ${latest.member_id}`,
          `Date of issue: ${
            formatIssueDate(latest.issued_at) ||
            'Not available'
          }`,
          `Template: ${template}`,
          `Verification: ${codePreference}`,
          '',
          'PRINT SPECIFICATIONS',
          '',
          'Size: 85.60 x 53.98 mm.',
          'Orientation: Landscape.',
          'Print the PDF at 100% actual size.',
          'Page 1: Front.',
          'Page 2: Back.',
          'Do not use Fit to Page.',
          '',
          'Front.png and Back.png are also included.',
          'Resolution: 1011 x 638 pixels.',
          '',
          'Preserve the original brand pattern.',
          'Do not crop verification code margins.',
          'Test selected codes before printing.',
          'Confirm printer-specific bleed requirements.',
          '',
          'Website:',
          WEBSITE,
          '',
          'Lost card returns:',
          CONTACT_PAGE,
        ].join('\n')
      );

      // ==============================================
      // FINAL ZIP FILE
      // ==============================================

      const safeName = latest.name
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
      });

      downloadBlob(
        blob,
        `${latest.member_id}-${safeName}-${template}-ID-Card.zip`
      );

      setNotice(
        'Your ID card ZIP has been generated successfully.'
      );
    } catch (e) {
      setError(
        getError(
          e,
          'Unable to download the ID card.'
        )
      );
    } finally {
      setDownloading(false);
    }
  }

  // ==================================================
  // CLOSED STATE
  // ==================================================

  if (!open) {
    return (
      <button
        type="button"
        disabled={!validCredential(member)}
        onClick={() => setOpen(true)}
        className={primary}
      >
        <CreditCard size={18} />

        Design & Download ID Card
      </button>
    );
  }

  // ==================================================
  // DESIGNER INTERFACE
  // ==================================================

  return (
    <section className="mt-5 space-y-6 border-2 border-[#0A0A0A] bg-[#F4F1EA] p-4 shadow-[5px_5px_0px_#0A0A0A] sm:p-6">

      {/* HEADER */}

      <div className="flex items-center justify-between gap-3 border-b-2 border-[#0A0A0A] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard
              size={24}
              className="text-[#008066]"
            />

            <h3 className="text-2xl font-extrabold">
              ID Card Designer
            </h3>
          </div>

          <p className="mt-2 text-sm text-[#293241]/75">
            {member.name} — {member.member_id}
          </p>
        </div>

        <button
          type="button"
          disabled={downloading}
          aria-label="Close designer"
          onClick={() => setOpen(false)}
          className="border-2 border-black bg-white p-2"
        >
          <X size={20} />
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 border-2 border-red-700 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertTriangle
            size={20}
            className="shrink-0"
          />

          <span className="flex-1">
            {error}
          </span>

          <button
            aria-label="Dismiss error"
            onClick={() => setError('')}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* DOWNLOAD STATUS */}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 border-2 border-[#008066] bg-green-50 p-4 text-sm text-[#008066]"
        >
          <CheckCircle2 size={20} />

          {notice}
        </div>
      )}

      {/* =============================================
          TEMPLATE SELECTION
      ============================================= */}

      <div>
        <h4 className="mb-4 text-lg font-extrabold">
          Choose a Template
        </h4>

        <div className="grid gap-4 sm:grid-cols-3">
          {TEMPLATES.map(item => {
            const selected =
              template === item.id;

            const accent =
              item.id === 'executive'
                ? COLORS.indigo
                : COLORS.green;

            return (
              <button
                key={item.id}
                type="button"
                disabled={downloading}
                aria-pressed={selected}
                onClick={() =>
                  setTemplate(item.id)
                }
                className={`border-2 bg-white p-3 text-left transition-all ${
                  selected
                    ? 'border-[#008066] shadow-[4px_4px_0px_#008066]'
                    : 'border-[#0A0A0A] hover:border-[#008066]'
                }`}
              >

                {/* BRAND PATTERN THUMBNAIL */}

                <div
                  className="relative mb-3 aspect-[856/540] overflow-hidden border border-black/20 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      `url("${FRONT_PATTERN}")`,
                  }}
                >
                  <div
                    className="flex h-[20%] items-center justify-center px-2"
                    style={{
                      backgroundColor:
                        item.id === 'minimal'
                          ? COLORS.cream
                          : accent,

                      color:
                        item.id === 'minimal'
                          ? COLORS.green
                          : COLORS.white,
                    }}
                  >
                    <span className="text-[9px] font-extrabold">
                      ELI7 FOUNDATION
                    </span>
                  </div>

                  <div
                    className={`flex h-[65%] items-center gap-2 px-3 ${
                      item.id === 'executive'
                        ? 'flex-row-reverse'
                        : item.id === 'minimal'
                          ? 'flex-col justify-center gap-1'
                          : ''
                    }`}
                  >
                    <div
                      className={`overflow-hidden border-2 border-[#008066] bg-gray-200 ${
                        item.id === 'minimal'
                          ? 'h-[55%] w-[25%]'
                          : 'h-[80%] w-[30%]'
                      }`}
                    >
                      <img
                        src={member.image}
                        alt=""
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <div
                      className={`min-w-0 text-[#293241] ${
                        item.id === 'minimal'
                          ? 'w-full text-center'
                          : 'flex-1'
                      }`}
                    >
                      <p className="truncate text-[9px] font-extrabold">
                        {member.name}
                      </p>

                      <p className="truncate text-[7px]">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  <div
                    className="absolute bottom-0 flex h-[15%] w-full items-center justify-center text-white"
                    style={{
                      backgroundColor: accent,
                    }}
                  >
                    <p className="text-[7px] font-bold">
                      {member.member_id}
                    </p>
                  </div>
                </div>

                <p className="font-extrabold">
                  {item.name}
                </p>

                <p className="mt-1 text-xs text-[#293241]/70">
                  {item.description}
                </p>

                {selected && (
                  <div className="mt-3 flex items-center gap-1 text-xs font-bold text-[#008066]">
                    <CheckCircle2 size={15} />

                    Selected
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =============================================
          VERIFICATION CODE PREFERENCE
      ============================================= */}

      <div className="space-y-4 border-2 border-[#0A0A0A] bg-white p-4">
        <div>
          <h4 className="text-lg font-extrabold">
            Verification Code Preference
          </h4>

          <p className="mt-1 text-xs text-[#293241]/70">
            Select which code appears on the back.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {CODE_OPTIONS.map(option => {
            const Icon = option.icon;

            const selected =
              codePreference === option.value;

            return (
              <button
                key={option.value}
                type="button"
                disabled={downloading}
                aria-pressed={selected}
                onClick={() =>
                  setCodePreference(option.value)
                }
                className={`border-2 p-4 text-left transition-all ${
                  selected
                    ? 'border-[#008066] bg-green-50 shadow-[3px_3px_0px_#008066]'
                    : 'border-[#0A0A0A] bg-white hover:border-[#008066]'
                }`}
              >
                <Icon
                  size={30}
                  className="mb-3 text-[#008066]"
                />

                <p className="text-sm font-extrabold">
                  {option.label}
                </p>

                <p className="mt-1 text-xs text-[#293241]/70">
                  {option.description}
                </p>

                {selected && (
                  <div className="mt-3 flex items-center gap-1 text-xs font-bold text-[#008066]">
                    <CheckCircle2 size={15} />

                    Selected
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =============================================
          ADDITIONAL INFORMATION
      ============================================= */}

      <div className="space-y-4 border-2 border-[#0A0A0A] bg-white p-4">
        <div>
          <h4 className="text-lg font-extrabold">
            Additional Information
          </h4>

          <p className="mt-1 text-xs text-[#293241]/70">
            Optional details for the back of the ID card.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm font-bold">
            Phone Number

            <input
              type="tel"
              className={control}
              value={phone}
              disabled={downloading}
              maxLength={50}
              placeholder="+234..."
              onChange={e =>
                setPhone(e.target.value)
              }
            />
          </label>

          <label className="space-y-1 text-sm font-bold">
            Email Address

            <input
              type="email"
              className={control}
              value={email}
              disabled={downloading}
              maxLength={100}
              placeholder="name@eli7foundation.org"
              onChange={e =>
                setEmail(e.target.value)
              }
            />
          </label>
        </div>

        {/* CUSTOM FIELDS */}

        {extras.map((field, index) => (
          <div
            key={index}
            className="grid gap-3 border-t border-gray-200 pt-3 sm:grid-cols-[1fr_1fr_auto]"
          >
            <label className="space-y-1 text-sm font-bold">
              Field Name

              <input
                className={control}
                placeholder="e.g. Department"
                disabled={downloading}
                value={field.label}
                maxLength={40}
                onChange={e =>
                  updateField(
                    index,
                    'label',
                    e.target.value
                  )
                }
              />
            </label>

            <label className="space-y-1 text-sm font-bold">
              Field Value

              <input
                className={control}
                placeholder="e.g. Administration"
                disabled={downloading}
                value={field.value}
                maxLength={100}
                onChange={e =>
                  updateField(
                    index,
                    'value',
                    e.target.value
                  )
                }
              />
            </label>

            <button
              type="button"
              disabled={downloading}
              aria-label="Remove custom field"
              onClick={() =>
                removeField(index)
              }
              className="self-end border-2 border-red-700 bg-red-50 px-3 py-2.5 text-red-700"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}

        {extras.length < 2 && (
          <button
            type="button"
            disabled={downloading}
            onClick={addField}
            className={button}
          >
            <Plus size={16} />

            Add Custom Field
          </button>
        )}
      </div>

      {/* =============================================
          LIVE PREVIEW
      ============================================= */}

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-lg font-extrabold">
            Live Card Preview
          </h4>

          <span className="border border-[#0A0A0A] bg-white px-2 py-1 text-xs font-bold">
            85.6 × 53.98 mm
          </span>
        </div>

        {previewLoading && (
          <p
            role="status"
            className="mb-4 flex items-center gap-2 text-sm"
          >
            <Loader2
              size={17}
              className="animate-spin text-[#008066]"
            />

            Updating card preview...
          </p>
        )}

        {previewError && (
          <div
            role="alert"
            className="mb-4 border-2 border-red-700 bg-red-50 p-3 text-sm text-red-700"
          >
            {previewError}
          </div>
        )}

        <div
          className={`grid gap-5 lg:grid-cols-2 ${
            previewLoading ||
            previewError
              ? 'opacity-50'
              : ''
          }`}
        >

          {/* FRONT */}

          <div className="border-2 border-[#0A0A0A] bg-white p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold uppercase">
                Front Side
              </p>

              <CreditCard
                size={18}
                className="text-[#008066]"
              />
            </div>

            <canvas
              ref={frontRef}
              width={PRINT_WIDTH}
              height={PRINT_HEIGHT}
              aria-label="Front of ELI7 personnel ID card"
              className="block h-auto w-full border border-black/20"
            />

            <p className="mt-3 text-xs text-[#293241]/70">
              Original foundation pattern,
              personnel photograph and issue date.
            </p>
          </div>

          {/* BACK */}

          <div className="border-2 border-[#0A0A0A] bg-white p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold uppercase">
                Back Side
              </p>

              <Scan
                size={18}
                className="text-[#008066]"
              />
            </div>

            <canvas
              ref={backRef}
              width={PRINT_WIDTH}
              height={PRINT_HEIGHT}
              aria-label="Back of ELI7 personnel ID card"
              className="block h-auto w-full border border-black/20"
            />

            <p className="mt-3 text-xs text-[#293241]/70">
              Official logo watermark,
              verification and lost-card notice.
            </p>
          </div>
        </div>
      </div>

      {/* =============================================
          DOWNLOAD
      ============================================= */}

      <div className="space-y-4 border-t-2 border-[#0A0A0A] pt-5">

        <div className="border-2 border-[#0A0A0A] bg-white p-4">
          <h4 className="mb-3 font-extrabold">
            Your ZIP Includes
          </h4>

          <ul className="space-y-2 text-sm">
            {[
              'Front.png — Full front design',
              'Back.png — Full back design',
              'Print-Ready.pdf — Both sides',
              'Printing-Instructions.txt',
            ].map(item => (
              <li
                key={item}
                className="flex items-center gap-2"
              >
                <CheckCircle2
                  size={17}
                  className="shrink-0 text-[#008066]"
                />

                {item}
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          disabled={
            downloading ||
            previewLoading ||
            Boolean(previewError)
          }
          onClick={() =>
            void downloadCard()
          }
          className="inline-flex w-full items-center justify-center gap-3 border-2 border-[#0A0A0A] bg-[#008066] px-5 py-4 text-base font-extrabold text-white shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#006C57] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {downloading ? (
            <Loader2
              size={22}
              className="animate-spin"
            />
          ) : (
            <Download size={22} />
          )}

          {downloading
            ? 'Preparing Your ID Card...'
            : 'Download Complete ID Card (ZIP)'}
        </button>

        <p className="text-center text-xs text-[#293241]/75">
          Double-sided ID card • Standard CR80 size
        </p>
      </div>
    </section>
  );
}
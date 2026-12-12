import QRCode from 'qrcode';

export const MLC_TEMPLATE_VERSION = 2;

export const MLC_LOGO = '/logo.png';

export const MLC_URL =
  'https://eli7foundation.org/make-love-contagious';

export const MLC_BACKGROUND =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1794763399/681d4e2f-777f-43b6-9624-31e52c494f44.png';

// ==================================================
// ORIGINAL COLOURS
// ==================================================

export const MLC_COLORS = [
  { name: 'Green', hex: '#008066' },
  { name: 'Cream', hex: '#F4F1EA' },
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Navy Blue', hex: '#293241' },
  { name: 'Red', hex: '#C62828' },
];

export const MLC_ARTWORK_COLORS = MLC_COLORS;

export const MLC_SIZES = [
  'S', 'M', 'L', 'XL', 'XXL', 'XXXL',
];

// ==================================================
// CAMPAIGN MESSAGES
// ==================================================

export const MLC_SLIDES = [
  'Do you need a pad?',
  'Do you need a meal?',
  'Do you need clothes?',
  'Do you need footwear?',
  'Do you need clothing accessories?',
  'Need someone to talk to?',
  'Need a hug?',
  'Do you need a wheelchair?',
  'Do you need crutches?',
  'Do you need a hearing aid?',
  'Do you need a walking frame?',
  'Need sign language support?',
  'Do you need a white cane?',
  'Do you need a prosthetic limb?',
  'Need accessible transport?',
  'Need help accessing a building?',
  'Need help reading something?',
  'Need help with printing?',
  'Need school supplies?',
  'Need help learning a skill?',
  'Need help with groceries?',
  'Need help using a computer?',
  'Need accessible learning materials?',
  'Are you being abused?',
  'Are you experiencing violence?',
  'Are you being bullied?',
  'Need help finding safety?',
  'Need someone you can trust?',
  'Are you being discriminated against?',
  'Are you feeling lonely?',
  'Need a helping hand?',
  'Need help finding support?',
  'Need help with transport?',
  'Need help finding a job?',
  'Need help with digital skills?',
  'Need help with childcare?',
  'Need help with reading?',
];

export const MLC_MESSAGES = [
  ...MLC_SLIDES,
  'Do you need a Bible?',
  'Need career advice?',
  'Need a word of encouragement?',
  'Need help with technology?',
  'Need someone to listen?',
];

// ==================================================
// ORIGINAL SEVEN TEMPLATES
// ==================================================

export const MLC_TEMPLATES = [
  {
    id: 'signature',
    name: 'Signature Love',
    description: 'Expressive brushstrokes and hearts.',
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean typography and generous spacing.',
  },
  {
    id: 'streetwear',
    name: 'Bold Streetwear',
    description: 'Oversized contemporary typography.',
  },
  {
    id: 'emblem',
    name: 'Love Emblem',
    description: 'A circular campaign identity.',
  },
  {
    id: 'editorial',
    name: 'Modern Editorial',
    description: 'An asymmetric magazine-inspired design.',
  },
  {
    id: 'conversation',
    name: 'Conversation Starter',
    description: 'Expressive speech-bubble graphics.',
  },
  {
    id: 'timeless',
    name: 'Timeless Love',
    description: 'Elegant typography and refined details.',
  },
] as const;

export type MLCStyle =
  | 'classic'
  | (typeof MLC_TEMPLATES)[number]['id'];

export interface MLCDesign {
  message: string;
  invitation: string;
  artworkColor: string;
  designStyle?: MLCStyle;
  includeBackground?: boolean;
  templateVersion?: number;
}

// ==================================================
// PRINT DIMENSIONS
// ==================================================

const W = 4500;
const H = 5400;

const GOLD = '#FFD23F';
const CREAM = '#F4F1EA';
const DARK = '#0A0A0A';

const imageCache = new Map<
  string,
  Promise<HTMLImageElement>
>();

// ==================================================
// IMAGE LOADING
// ==================================================

function loadImage(
  src: string
): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);

  if (cached) return cached;

  const promise = new Promise<HTMLImageElement>(
    (resolve, reject) => {
      const image = new Image();

      image.crossOrigin = 'anonymous';

      image.onload = () => resolve(image);

      image.onerror = () =>
        reject(new Error(`Unable to load image: ${src}`));

      image.src = src;
    }
  ).catch((error) => {
    imageCache.delete(src);
    throw error;
  });

  imageCache.set(src, promise);

  return promise;
}

export function getMLCTemplateName(
  style?: string
) {
  return (
    MLC_TEMPLATES.find(
      (template) => template.id === style
    )?.name || 'Classic'
  );
}

// ==================================================
// COLOUR CONTRAST
// ==================================================

function contrastingColor(hex: string) {
  const value = hex.replace('#', '');

  const channels = [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ].map((channel) => {
    const v = channel / 255;

    return v <= 0.04045
      ? v / 12.92
      : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  const luminance =
    channels[0] * 0.2126 +
    channels[1] * 0.7152 +
    channels[2] * 0.0722;

  return luminance > 0.179
    ? DARK
    : '#FFFFFF';
}

// ==================================================
// ORIGINAL TYPOGRAPHY ENGINE
// ==================================================

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const lines: string[] = [];

  let current = '';

  for (const word of text.trim().split(/\s+/)) {
    const next = current
      ? `${current} ${word}`
      : word;

    if (
      current &&
      ctx.measureText(next).width > maxWidth
    ) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);

  return lines;
}

function textBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontSize: number,
  weight: number,
  family: string,
  color: string,
  align: CanvasTextAlign = 'center'
) {
  ctx.save();

  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;

  let size = fontSize;
  let lines: string[] = [];

  while (size > 10) {
    ctx.font = `${weight} ${size}px ${family}`;

    lines = wrapText(ctx, text, width);

    if (
      lines.length * size * 1.12 <= height &&
      lines.every(
        (line) =>
          ctx.measureText(line).width <= width
      )
    ) {
      break;
    }

    size -= 5;
  }

  ctx.font = `${weight} ${size}px ${family}`;

  const lineHeight = size * 1.12;

  lines.forEach((line, index) => {
    ctx.fillText(
      line,
      x,
      y +
        (index - (lines.length - 1) / 2) *
          lineHeight,
      width
    );
  });

  ctx.restore();
}

// ==================================================
// ORIGINAL GRAPHIC ELEMENTS
// ==================================================

function roundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  stroke?: string,
  strokeWidth = 15
) {
  ctx.save();

  ctx.beginPath();

  ctx.roundRect(
    x,
    y,
    width,
    height,
    radius
  );

  ctx.fillStyle = fill;
  ctx.fill();

  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }

  ctx.restore();
}

function heart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  rotation = 0
) {
  ctx.save();

  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 100, size / 100);

  ctx.beginPath();
  ctx.moveTo(0, 35);

  ctx.bezierCurveTo(
    -100, -30,
    -35, -90,
    0, -40
  );

  ctx.bezierCurveTo(
    35, -90,
    100, -30,
    0, 35
  );

  ctx.closePath();

  ctx.fillStyle = color;
  ctx.fill();

  ctx.restore();
}

function spark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();

  ctx.translate(x, y);

  ctx.beginPath();

  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.18, -size * 0.18);
  ctx.lineTo(size, 0);
  ctx.lineTo(size * 0.18, size * 0.18);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.18, size * 0.18);
  ctx.lineTo(-size, 0);
  ctx.lineTo(-size * 0.18, -size * 0.18);

  ctx.closePath();

  ctx.fillStyle = color;
  ctx.fill();

  ctx.restore();
}

function brushstroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string
) {
  ctx.save();

  ctx.translate(x, y);

  ctx.fillStyle = color;

  ctx.beginPath();

  ctx.moveTo(width * 0.04, height * 0.08);
  ctx.lineTo(width * 0.96, 0);
  ctx.lineTo(width * 0.93, height * 0.13);
  ctx.lineTo(width, height * 0.18);
  ctx.lineTo(width * 0.96, height * 0.31);
  ctx.lineTo(width * 0.99, height * 0.42);
  ctx.lineTo(width * 0.95, height * 0.57);
  ctx.lineTo(width, height * 0.72);
  ctx.lineTo(width * 0.94, height * 0.85);
  ctx.lineTo(width * 0.97, height * 0.94);
  ctx.lineTo(width * 0.03, height);
  ctx.lineTo(width * 0.06, height * 0.87);
  ctx.lineTo(0, height * 0.78);
  ctx.lineTo(width * 0.04, height * 0.62);
  ctx.lineTo(0, height * 0.46);
  ctx.lineTo(width * 0.05, height * 0.29);
  ctx.lineTo(0, height * 0.19);

  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function speechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  stroke: string
) {
  roundedBox(
    ctx,
    x,
    y,
    width,
    height,
    150,
    fill,
    stroke,
    18
  );

  ctx.save();

  ctx.beginPath();

  ctx.moveTo(
    x + width * 0.25,
    y + height - 12
  );

  ctx.lineTo(
    x + width * 0.17,
    y + height + 130
  );

  ctx.lineTo(
    x + width * 0.43,
    y + height - 12
  );

  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  ctx.strokeStyle = stroke;
  ctx.lineWidth = 18;

  ctx.beginPath();

  ctx.moveTo(
    x + width * 0.25,
    y + height
  );

  ctx.lineTo(
    x + width * 0.17,
    y + height + 130
  );

  ctx.lineTo(
    x + width * 0.43,
    y + height
  );

  ctx.stroke();

  ctx.restore();
}

// ==================================================
// OPTIONAL CAMPAIGN BACKGROUND
// ==================================================

async function drawBackground(
  ctx: CanvasRenderingContext2D
) {
  const image = await loadImage(
    MLC_BACKGROUND
  );

  const scale = Math.max(
    W / image.width,
    H / image.height
  );

  const width = image.width * scale;
  const height = image.height * scale;

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);

  ctx.drawImage(
    image,
    (W - width) / 2,
    (H - height) / 2,
    width,
    height
  );
}

// ==================================================
// OFFICIAL CAMPAIGN QR CODE
// ==================================================

function drawQRCode(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  targetSize = 580
) {
  const qr = QRCode.create(MLC_URL, {
    errorCorrectionLevel: 'M',
  });

  const count = qr.modules.size;

  const moduleSize = Math.floor(
    targetSize / (count + 8)
  );

  const size = (count + 8) * moduleSize;

  const x = Math.round(
    centerX - size / 2
  );

  const y = Math.round(
    centerY - size / 2
  );

  ctx.fillStyle = '#FFFFFF';

  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = '#000000';

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        ctx.fillRect(
          x + (col + 4) * moduleSize,
          y + (row + 4) * moduleSize,
          moduleSize,
          moduleSize
        );
      }
    }
  }

  return size;
}

// ==================================================
// FOUNDATION BRANDING
// ==================================================

async function drawBranding(
  ctx: CanvasRenderingContext2D,
  color: string,
  family: string
) {
  const logo = await loadImage(MLC_LOGO);

  const ratio = Math.min(
    780 / logo.width,
    650 / logo.height
  );

  const logoWidth = logo.width * ratio;
  const logoHeight = logo.height * ratio;

  const centerY = 4490;

  ctx.drawImage(
    logo,
    1630 - logoWidth / 2,
    centerY - logoHeight / 2,
    logoWidth,
    logoHeight
  );

  const qrSize = drawQRCode(
    ctx,
    2870,
    centerY,
    580
  );

  textBlock(
    ctx,
    'SCAN TO JOIN',
    2870,
    centerY + qrSize / 2 + 100,
    1100,
    140,
    100,
    700,
    family,
    color
  );

  textBlock(
    ctx,
    'AN ELI7 FOUNDATION INITIATIVE',
    2250,
    5160,
    3850,
    180,
    115,
    700,
    family,
    color
  );
}

// ==================================================
// CLASSIC — LEGACY ORDER SUPPORT
// ==================================================

async function drawClassic(
  ctx: CanvasRenderingContext2D,
  design: MLCDesign,
  heading: string,
  body: string,
  layer: 'all' | 'fixed' | 'message'
) {
  const color = design.artworkColor;

  if (layer !== 'message') {
    textBlock(
      ctx, 'MAKE LOVE',
      2250, 650, 3900, 500,
      420, 900, heading, color
    );

    textBlock(
      ctx, 'CONTAGIOUS.',
      2250, 1120, 3900, 500,
      420, 900, heading, color
    );

    textBlock(
      ctx, design.invitation,
      2250, 3650, 3700, 520,
      210, 700, body, color
    );

    await drawBranding(ctx, color, body);
  }

  if (layer !== 'fixed') {
    textBlock(
      ctx, design.message.toUpperCase(),
      2250, 2450, 3900, 1750,
      430, 900, heading, color
    );
  }
}

// ==================================================
// MAIN ARTWORK GENERATOR
// ==================================================

export async function generateMLCArtwork(
  design: MLCDesign,
  width = 4500,
  layer: 'all' | 'fixed' | 'message' = 'all'
): Promise<HTMLCanvasElement> {
  await document.fonts.ready;

  const canvas = document.createElement('canvas');

  canvas.width = width;
  canvas.height = Math.round(width * 1.2);

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error(
      'Artwork generation is unavailable.'
    );
  }

  ctx.scale(width / W, width / W);

  const styles = getComputedStyle(
    document.body
  );

  const heading =
    styles.getPropertyValue(
      '--font-bricolage'
    ).trim() ||
    '"Bricolage Grotesque", Arial, sans-serif';

  const body =
    styles.getPropertyValue(
      '--font-space-grotesk'
    ).trim() ||
    '"Space Grotesk", Arial, sans-serif';

  const serif = 'Georgia, serif';

  const color = design.artworkColor;
  const inverse = contrastingColor(color);

  const style = design.designStyle || 'classic';

  const message = design.message.toUpperCase();

  const fixed = layer !== 'message';
  const dynamic = layer !== 'fixed';

  // Transparent artwork by default.

  if (fixed && design.includeBackground) {
    await drawBackground(ctx);
  }

  // ==========================================
  // CLASSIC — LEGACY ORDERS
  // ==========================================

  if (style === 'classic') {
    await drawClassic(
      ctx,
      design,
      heading,
      body,
      layer
    );

    return canvas;
  }

  // ==========================================
  // 01 — SIGNATURE LOVE
  // ==========================================

  if (style === 'signature') {
    if (fixed) {
      textBlock(
        ctx,
        'MAKE LOVE',
        2250, 600, 3800, 560,
        480, 900, heading, color
      );

      textBlock(
        ctx,
        'CONTAGIOUS.',
        2250, 1160, 3900, 560,
        480, 900, heading, color
      );

      heart(
        ctx,
        2250, 1650,
        220, GOLD
      );

      roundedBox(
        ctx,
        320, 1900,
        3860, 1370,
        110, color
      );

      textBlock(
        ctx,
        design.invitation,
        2250, 3650, 3650, 460,
        260, 700, body, color
      );
    }

    if (dynamic) {
      textBlock(
        ctx,
        message,
        2250, 2585, 3350, 1120,
        570, 900, heading, inverse
      );
    }
  }

  // ==========================================
  // 02 — MINIMALIST
  // ==========================================

  if (style === 'minimalist') {
    if (fixed) {
      textBlock(
        ctx, 'MAKE LOVE',
        2250, 570, 3700, 480,
        360, 900, heading, color
      );

      textBlock(
        ctx, 'CONTAGIOUS.',
        2250, 990, 3800, 480,
        360, 900, heading, color
      );

      heart(
        ctx, 2250, 1480,
        180, color
      );

      textBlock(
        ctx, design.invitation,
        2250, 3650, 3700, 450,
        210, 500, body, color
      );
    }

    if (dynamic) {
      textBlock(
        ctx, message,
        2250, 2510, 3800, 1600,
        520, 900, heading, color
      );
    }
  }

  // ==========================================
  // 03 — BOLD STREETWEAR
  // ==========================================

  if (style === 'streetwear') {
    if (fixed) {
      ctx.save();

      ctx.translate(2250, 870);
      ctx.rotate(-0.055);

      roundedBox(
        ctx, -1950, -630,
        3900, 1260, 25, color
      );

      textBlock(
        ctx, 'MAKE LOVE',
        0, -285, 3600, 580,
        550, 900, heading, inverse
      );

      textBlock(
        ctx, 'CONTAGIOUS.',
        0, 290, 3600, 580,
        550, 900, heading, inverse
      );

      ctx.restore();

      spark(
        ctx, 550, 1690,
        130, GOLD
      );

      spark(
        ctx, 3920, 3270,
        130, GOLD
      );

      roundedBox(
        ctx, 450, 3450,
        3600, 450, 20, GOLD
      );

      textBlock(
        ctx, design.invitation,
        2250, 3675, 3250, 340,
        235, 900, heading, DARK
      );
    }

    if (dynamic) {
      textBlock(
        ctx, message,
        2250, 2500, 3950, 1600,
        670, 900, heading, color
      );
    }
  }

  // ==========================================
  // 04 — LOVE EMBLEM
  // ==========================================

  if (style === 'emblem') {
    if (fixed) {
      ctx.save();

      ctx.strokeStyle = color;
      ctx.lineWidth = 35;

      ctx.beginPath();

      ctx.arc(
        2250,
        2180,
        1800,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.lineWidth = 12;

      ctx.beginPath();

      ctx.arc(
        2250,
        2180,
        1710,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.restore();

      heart(
        ctx, 2250, 730,
        260, GOLD
      );

      textBlock(
        ctx, 'MAKE LOVE',
        2250, 1120, 2550, 380,
        330, 900, heading, color
      );

      textBlock(
        ctx, 'CONTAGIOUS.',
        2250, 1480, 2900, 380,
        330, 900, heading, color
      );

      spark(
        ctx, 770, 2160,
        100, GOLD
      );

      spark(
        ctx, 3730, 2160,
        100, GOLD
      );

      textBlock(
        ctx, design.invitation,
        2250, 3260, 2350, 400,
        210, 700, body, color
      );

      heart(
        ctx, 2250, 3690,
        160, color
      );
    }

    if (dynamic) {
      textBlock(
        ctx, message,
        2250, 2380, 2650, 1200,
        460, 900, heading, color
      );
    }
  }

  // ==========================================
  // 05 — MODERN EDITORIAL
  // ==========================================

  if (style === 'editorial') {
    if (fixed) {
      textBlock(
        ctx,
        'MAKE LOVE',
        420, 600, 3660, 550,
        470, 900, heading, color,
        'left'
      );

      textBlock(
        ctx,
        'CONTAGIOUS.',
        420, 1150, 3660, 550,
        470, 900, heading, color,
        'left'
      );

      ctx.fillStyle = GOLD;

      ctx.fillRect(
        420,
        1550,
        3660,
        45
      );

      ctx.fillStyle = color;

      ctx.fillRect(
        420,
        1850,
        55,
        1430
      );

      textBlock(
        ctx,
        design.invitation,
        680, 3650, 3400, 460,
        270, 700, body, color,
        'left'
      );
    }

    if (dynamic) {
      textBlock(
        ctx,
        message,
        680, 2565, 3400, 1380,
        580, 900, heading, color,
        'left'
      );
    }
  }

  // ==========================================
  // 06 — CONVERSATION STARTER
  // ==========================================

  if (style === 'conversation') {
    if (fixed) {
      textBlock(
        ctx, 'MAKE LOVE',
        2250, 490, 3700, 500,
        420, 900, heading, color
      );

      textBlock(
        ctx, 'CONTAGIOUS.',
        2250, 980, 3900, 520,
        420, 900, heading, color
      );

      speechBubble(
        ctx, 330, 1610,
        3840, 1570,
        color, color
      );

      speechBubble(
        ctx, 1300, 3400,
        2800, 480,
        GOLD, DARK
      );

      textBlock(
        ctx, design.invitation,
        2700, 3640, 2500, 340,
        220, 900, heading, DARK
      );

      heart(
        ctx, 700, 3610,
        370, color, -0.2
      );

      spark(
        ctx, 4000, 1390,
        100, GOLD
      );
    }

    if (dynamic) {
      textBlock(
        ctx, message,
        2250, 2395, 3350, 1250,
        530, 900, heading, inverse
      );
    }
  }

  // ==========================================
  // 07 — TIMELESS LOVE
  // ==========================================

  if (style === 'timeless') {
    if (fixed) {
      heart(
        ctx, 2250, 470,
        260, GOLD
      );

      textBlock(
        ctx, 'Make Love',
        2250, 1010, 3650, 600,
        530, 700, serif, color
      );

      textBlock(
        ctx, 'Contagious.',
        2250, 1570, 3850, 600,
        530, 700, serif, color
      );

      spark(
        ctx, 600, 1890,
        85, GOLD
      );

      spark(
        ctx, 3900, 1890,
        85, GOLD
      );

      textBlock(
        ctx, design.invitation,
        2250, 3650, 3650, 480,
        245, 400, serif, color
      );
    }

    if (dynamic) {
      textBlock(
        ctx, message,
        2250, 2600, 3600, 1250,
        410, 700, heading, color
      );
    }
  }

  // ==========================================
  // FOUNDATION IDENTITY AND QR PLACEMENT
  // ==========================================

  if (fixed) {
    await drawBranding(
      ctx,
      color,
      body
    );
  }

  return canvas;
}

// ==================================================
// HIGH-RESOLUTION PNG DOWNLOAD
// ==================================================

export async function downloadMLCArtwork(
  design: MLCDesign
): Promise<void> {
  const canvas = await generateMLCArtwork(
    design,
    4500,
    'all'
  );

  const blob = await new Promise<Blob>(
    (resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) {
          resolve(result);
        } else {
          reject(
            new Error('Unable to export artwork.')
          );
        }
      }, 'image/png');
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download =
    `make-love-contagious-` +
    `${design.designStyle || 'classic'}-` +
    `${design.includeBackground ? 'background' : 'transparent'}.png`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
}
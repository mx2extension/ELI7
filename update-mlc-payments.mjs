import fs from 'node:fs';
import path from 'node:path';

const app = fs.existsSync('src/app')
  ? 'src/app'
  : 'app';

const backups = new Map();
const changes = new Map();

function read(file) {
  const original = fs.readFileSync(file, 'utf8');

  backups.set(file, original);

  return original.replace(/\r\n/g, '\n');
}

function once(source, old, replacement, label) {
  if (source.split(old).length !== 2) {
    throw new Error(
      'Expected one match: ' + label
    );
  }

  return source.replace(old, () => replacement);
}

function range(source, from, to, replacement) {
  const start = source.indexOf(from);

  const end = source.indexOf(
    to,
    start + from.length
  );

  if (start < 0 || end < 0) {
    throw new Error('Missing function: ' + from);
  }

  return (
    source.slice(0, start) +
    replacement +
    source.slice(end)
  );
}

// ==================================================
// CAMPAIGN CLIENT
// ==================================================

const client = path.join(
  app,
  'make-love-contagious/MakeLoveContagiousClient.tsx'
);

let c = read(client);

c = once(
  c,
  "'use client';",
  `'use client';

import {
  MLCCheckoutDialog,
  MLCRecovery,
  type MLCDraft,
} from '@/components/make-love-contagious/MLCPayment';`,
  'campaign imports'
);

c = once(
  c,
  '  const [showDownload, setShowDownload]',
  `  const [paymentDraft, setPaymentDraft] =
    useState<MLCDraft | null>(null);

  const [showDownload, setShowDownload]`,
  'checkout state'
);

c = once(
  c,
  '  const [submitting, setSubmitting] = useState(false);',
  '  const submitting = false;',
  'old submission state'
);

c = range(
  c,
  '  async function handleDownload(background: boolean) {',
  '  async function handleShare() {',
  `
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

`
);

for (const [old, next] of [

  [
    'Customize for free or download the current design · Two PNG files · 4500 × 5400 pixels',
    'Customize for free · Digital print pack from $1 or ₦1,500',
  ],

  [
    'Your free print pack includes both your personalized',
    'Your digital print pack includes both your personalized',
  ],

  [
    'Your personalized artwork is free. Follow these simple steps.',
    'Create and preview your design for free. The digital print pack starts at $1 or ₦1,500.',
  ],

  [
    'Open Print Pack, accept the guidelines and download both PNG files in the ZIP.',
    'Open Print Pack, accept the guidelines, complete your contribution and download both PNG files in the ZIP.',
  ],

  [
    'Free · Two PNG files in one ZIP',
    'From $1 or ₦1,500 · Digital artwork only',
  ],

  [
    'Confirm & Download Both Files',
    'Review Contribution & Download',
  ],

  [
    'Submit Order Request',
    'Review Price & Delivery',
  ],

  [
    'This is an order request. Our team will\n                    confirm pricing and delivery arrangements\n                    before payment. No payment is collected\n                    at this stage.',
    'Review your shirt price and calculated delivery cost before secure payment. Production starts after payment is verified.',
  ],

  [
    'Our team will contact you regarding\n                    pricing, payment and delivery.',
    'Check your payment details before production begins.',
  ],

]) {
  c = once(
    c,
    old,
    next,
    old.slice(0, 40)
  );
}

c = once(
  c,
  '      {/* HERO */}',
  `      <MLCRecovery onDownload={downloadPaidPack} />

      {/* HERO */}`,
  'payment recovery'
);

c = once(
  c,
  '    </main>\n  );\n}',
  `      {paymentDraft && (
        <MLCCheckoutDialog
          key={paymentDraft.kind}
          draft={paymentDraft}
          onClose={() => setPaymentDraft(null)}
        />
      )}

    </main>
  );
}`,
  'payment modal'
);

changes.set(client, c);

// ==================================================
// CAMPAIGN ADMIN PAGE
// ==================================================

const admin = path.join(
  app,
  'admin/make-love-contagious/page.tsx'
);

let a = read(admin);

a = once(
  a,
  "'use client';",
  `'use client';

import {
  MLCPaymentRegister,
} from '@/components/make-love-contagious/MLCPayment';`,
  'admin imports'
);

a = once(
  a,
  '  total_amount: number;',
  `  total_amount: number;
  additional_contribution?: number;`,
  'additional contribution type'
);

a = once(
  a,
  '        Number(edit.delivery_fee)\n      : 0;',
  `        Number(edit.delivery_fee) +
        Number(selectedOrder.additional_contribution || 0)
      : 0;`,
  'admin order total'
);

a = once(
  a,
  '      <section className={`${panelClass} p-5 sm:p-7 space-y-3`}>',
  `      <MLCPaymentRegister
        password={adminPasswordHeader(apiPassword)}
      />

      <section className={\`\${panelClass} p-5 sm:p-7 space-y-3\`}>`,
  'campaign payment register'
);

a = once(
  a,
  'value={edit.payment_status}\n                      disabled={saving}',
  `value={edit.payment_status}
                      disabled={
                        saving ||
                        Boolean(
                          selectedOrder.payment_reference
                            ?.startsWith('ELI7-MLC-')
                        )
                      }`,
  'payment status protection'
);

a = once(
  a,
  '                    <div className="border-t border-[#0A0A0A]/25 pt-3 flex items-center justify-between gap-3">',
  `                    <div className="flex justify-between gap-3 text-sm">
                      <span>Additional support</span>

                      <strong>
                        {formatMoney(
                          Number(selectedOrder.additional_contribution || 0),
                          selectedOrder.currency
                        )}
                      </strong>
                    </div>

                    <div className="border-t border-[#0A0A0A]/25 pt-3 flex items-center justify-between gap-3">`,
  'additional contribution details'
);

changes.set(admin, a);

// ==================================================
// ADMIN API
// ==================================================

const adminApi = path.join(
  app,
  'api/make-love-contagious/admin/route.ts'
);

let r = read(adminApi);

r = once(
  r,
  'orders: data || [],',
  `orders: (data || []).map(order => ({
        ...order,
        total_amount:
          Number(order.total_amount || 0) +
          Number(order.additional_contribution || 0),
      })),`,
  'admin actual totals'
);

r = once(
  r,
  "'id, quantity, payment_status, unit_price, delivery_fee'",
  "'id, quantity, payment_status, unit_price, delivery_fee, payment_reference'",
  'admin payment reference'
);

r = once(
  r,
  '    // Prevent changes to the price of an already paid order.',
  `    if (
      existing.payment_reference?.startsWith('ELI7-MLC-') &&
      (
        payment_status !== existing.payment_status ||
        unit_price !== Number(existing.unit_price) ||
        delivery_fee !== Number(existing.delivery_fee)
      )
    ) {
      return json({
        error: 'Paystack-confirmed pricing and payment status are locked.',
      }, 400);
    }

    // Prevent changes to the price of an already paid order.`,
  'admin payment lock'
);

r = once(
  r,
  '      order: data,',
  `      order: {
        ...data,
        total_amount:
          Number(data.total_amount || 0) +
          Number(data.additional_contribution || 0),
      },`,
  'admin response totals'
);

changes.set(adminApi, r);

// ==================================================
// PAYSTACK WEBHOOK
// Preserve existing donation and store processing.
// ==================================================

const webhook = path.join(
  app,
  'api/paystack/webhook/route.ts'
);

let w = read(webhook);

w = once(
  w,
  "import {\n  verifyAndMarkDonationPaid,\n} from '@/lib/paystack-server';",
  `import { verifyAndMarkDonationPaid } from '@/lib/paystack-server';

import {
  MLC_REFERENCE,
  verifyMLCPayment,
} from '@/lib/mlc-payment-server';`,
  'webhook import'
);

w = once(
  w,
  "if (\n        STORE_PAYMENT_REFERENCE.test(reference)\n      ) {",
  `if (MLC_REFERENCE.test(reference)) {

        const payment = await verifyMLCPayment(reference);

        if (payment.status !== 'paid') {
          throw new Error('MLC payment not confirmed.');
        }

      } else if (STORE_PAYMENT_REFERENCE.test(reference)) {`,
  'webhook payment routing'
);

changes.set(webhook, w);

// ==================================================
// DISABLE OLD UNPAID ORDER SUBMISSION ENDPOINT
// ==================================================

const ordersApi = path.join(
  app,
  'api/make-love-contagious/orders/route.ts'
);

read(ordersApi);

changes.set(
  ordersApi,
  `import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST() {
  return NextResponse.json(
    {
      error: 'Please refresh the campaign page and use the secure checkout.',
    },
    {
      status: 410,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
`
);

// ==================================================
// SAVE BACKUPS AND APPLY ALL CHANGES
// ==================================================

for (const file of changes.keys()) {

  if (fs.existsSync(file + '.mlc-backup')) {

    throw new Error(
      'Backup already exists: ' + file
    );
  }
}

for (const [file, content] of changes) {

  fs.writeFileSync(
    file + '.mlc-backup',
    backups.get(file)
  );

  fs.writeFileSync(
    file,
    content
  );

  console.log('Updated:', file);
}

console.log(
  'Finished. Original files saved as .mlc-backup.'
);
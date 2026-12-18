'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, ArrowRight, Home, CheckCircle2 } from 'lucide-react';

// The exact official logo already used in the ELI7 Foundation navbar.
const LOGO_URL =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1793762135/a_clean_vector_style_sticker_emoji_illustration_on_bnu77d.png';

const WATERMARK_URL =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1797611628/Make_Love_Contagious_Hand-Lettered_Graphic_lywsqj.png';

const BRAND = {
  paper: [250, 248, 241] as [number, number, number],
  ink: [41, 50, 65] as [number, number, number],
  teal: [0, 137, 123] as [number, number, number],
  deepTeal: [0, 91, 84] as [number, number, number],
  gold: [171, 139, 76] as [number, number, number],
  red: [198, 40, 40] as [number, number, number],
  panel: [242, 239, 229] as [number, number, number],
};

type DonationReceipt = {
  donorName: string;
  amount: number;
  currency: string;
  purpose?: string;
  transactionId: string;
  completedAt: string;
};

function isDonationReceipt(value: unknown): value is DonationReceipt {
  if (!value || typeof value !== 'object') return false;
  const item = value as DonationReceipt;
  return (
    typeof item.donorName === 'string' &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    typeof item.currency === 'string' &&
    /^[A-Z]{3}$/.test(item.currency) &&
    typeof item.transactionId === 'string' &&
    Boolean(item.transactionId.trim()) &&
    typeof item.completedAt === 'string' &&
    Number.isFinite(new Date(item.completedAt).getTime())
  );
}

function formatDonationAmount(donation: DonationReceipt, useCurrencyCode = false) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: donation.currency,
    currencyDisplay: useCurrencyCode ? 'code' : 'symbol',
  })
    .format(donation.amount)
    .replace(/\u00A0/g, ' ');
}

function formatDonationDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

async function loadPng(url: string): Promise<Uint8Array> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      mode: 'cors', cache: 'force-cache', signal: controller.signal,
    });
    if (!response.ok) throw new Error('Unable to load certificate artwork.');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length < 8 || bytes[0] !== 137 || bytes[1] !== 80 ||
        bytes[2] !== 78 || bytes[3] !== 71) {
      throw new Error('Expected PNG certificate artwork.');
    }
    return bytes;
  } finally {
    window.clearTimeout(timer);
  }
}

// One high-resolution artwork is used for both the preview and the PDF.
async function createCertificate(donation: DonationReceipt): Promise<string> {
  const [logoBytes, watermarkBytes] = await Promise.all([
    loadPng(LOGO_URL), loadPng(WATERMARK_URL),
  ]);
  const decode = (bytes: Uint8Array) => createImageBitmap(
    new Blob([new Uint8Array(bytes)], { type: 'image/png' })
  );
  const logo = await decode(logoBytes);
  try {
    const watermark = await decode(watermarkBytes);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 3000;
      canvas.height = 1800;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Unable to create certificate.');
      ctx.scale(12, 12);
      const color = (rgb: number[]) => `rgb(${rgb.join(',')})`;
      const fill = (rgb: number[]) => { ctx.fillStyle = color(rgb); };
      const line = (x: number, y: number, x2: number, y2: number) => {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      };
      const text = (value: string, x: number, y: number, size: number,
        font: string, rgb: number[], maxWidth = 220) => {
        // Explicit family selection keeps the canvas font syntax valid.
        ctx.font = `${font.replace(' serif', '')} ${size}px ${font.includes('serif') || font.includes('italic') ? 'Georgia, serif' : 'Arial, sans-serif'}`;
        const measured = ctx.measureText(value).width;
        if (measured > maxWidth) ctx.font = `${font.replace(' serif', '')} ${size * maxWidth / measured}px ${font.includes('serif') || font.includes('italic') ? 'Georgia, serif' : 'Arial, sans-serif'}`;
        fill(rgb); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(value, x, y);
      };
      fill(BRAND.paper); ctx.fillRect(0, 0, 250, 150);
      // Fit the entire watermark inside the inner gold border without cropping.
      const ws = Math.min(220 / watermark.width, 116 / watermark.height);
      ctx.save(); ctx.globalAlpha = 0.075;
      ctx.drawImage(watermark, (250 - watermark.width * ws) / 2,
        (150 - watermark.height * ws) / 2, watermark.width * ws, watermark.height * ws);
      ctx.restore();
      fill(BRAND.deepTeal); ctx.fillRect(0, 0, 250, 4); ctx.fillRect(0, 146, 250, 4);
      ctx.strokeStyle = color(BRAND.deepTeal); ctx.lineWidth = 0.7;
      ctx.strokeRect(6, 8, 238, 134);
      ctx.strokeStyle = color(BRAND.gold); ctx.lineWidth = 0.25;
      ctx.strokeRect(9, 11, 232, 128);
      const ls = Math.min(21 / logo.width, 18 / logo.height);
      ctx.drawImage(logo, (250 - logo.width * ls) / 2, 14 + (18 - logo.height * ls) / 2, logo.width * ls, logo.height * ls);
      text('ELI7 FOUNDATION', 125, 37, 3.6, 'bold', BRAND.deepTeal);
      text('Certificate of Appreciation', 125, 50, 10.2, 'bold serif', BRAND.ink);
      text('WITH HEARTFELT GRATITUDE TO', 125, 59, 3.2, 'normal', BRAND.deepTeal);
      text(donation.donorName.trim().replace(/\s+/g, ' ') || 'Friend', 125, 76, 12, 'italic bold', BRAND.ink, 208);
      line(60, 83, 190, 83);
      text('Thank you for extending love beyond borders. Your generosity helps us', 125, 91, 3.9, 'normal', BRAND.ink);
      text('advance inclusion, create opportunities and build brighter futures', 125, 96.5, 3.9, 'normal', BRAND.ink);
      text('for communities across Nigeria.', 125, 102, 3.9, 'normal', BRAND.ink);
      text('Make Love Contagious.', 125, 109, 4.9, 'italic bold', BRAND.deepTeal);
      line(19, 115, 231, 115);
      const items = [
        ['CONTRIBUTION', formatDonationAmount(donation, true)],
        ['DATE OF DONATION', formatDonationDate(donation.completedAt)],
        ['TRANSACTION REFERENCE', donation.transactionId.trim()],
      ];
      items.forEach(([label, value], i) => {
        const x = 19 + (212 / 3) * (i + 0.5);
        text(label, x, 120, 2.5, 'bold', BRAND.deepTeal);
        text(value, x, 126, 3.5, 'bold', BRAND.ink, 65);
      });
      text('Issued with gratitude by ELI7 Foundation  |  eli7foundation.org', 125, 135, 2.65, 'normal', BRAND.ink);
      return canvas.toDataURL('image/png');
    } finally { watermark.close(); }
  } finally { logo.close(); }
}

export default function ThankYouPage() {
  const [donation, setDonation] = useState<DonationReceipt | null>(null);
  const [ready, setReady] = useState(false);
  const [certificate, setCertificate] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('eli7_successful_donation');
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isDonationReceipt(parsed)) setDonation(parsed);
      }
    } catch (err) { console.error('Unable to read donation confirmation:', err); }
    finally { setReady(true); }
  }, []);

  useEffect(() => {
    if (!donation) return;
    let active = true;
    setError(false);
    setCertificate(null);
    createCertificate(donation).then(image => {
      if (active) setCertificate(image);
    }).catch(err => {
      console.error('Certificate preparation failed:', err);
      if (active) setError(true);
    });
    return () => { active = false; };
  }, [donation, attempt]);

  async function downloadCertificate() {
    if (!certificate || !donation || downloading) return;
    setDownloading(true);
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [250, 150], compress: true });
      pdf.setProperties({ title: 'ELI7 Foundation - Certificate of Appreciation', author: 'ELI7 Foundation' });
      pdf.addImage(certificate, 'PNG', 0, 0, 250, 150);
      const name = donation.donorName.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'donor';
      pdf.save(`ELI7-Certificate-of-Appreciation-${name}.pdf`);
    } catch (err) {
      console.error('Certificate download failed:', err);
      alert('Unable to download your certificate. Please try again.');
    } finally { setDownloading(false); }
  }

  return (
    <main className="min-h-screen bg-[#F4F1EA] px-3 py-10 md:px-8 text-[#293241]">
      <div className="max-w-5xl mx-auto text-center">
        {!ready ? <p role="status">Preparing your thank-you page...</p> : donation ? (
          <>
            <p className="inline-flex items-center gap-2 text-[#00695C] text-sm font-bold mb-5">
              <CheckCircle2 className="w-5 h-5" /> Your donation was successful.
            </p>
            {certificate ? (
              <img src={certificate} width={3000} height={1800}
                alt={`Certificate of Appreciation for ${donation.donorName}, ${formatDonationAmount(donation, true)}, ${formatDonationDate(donation.completedAt)}, reference ${donation.transactionId}`}
                className="block w-full h-auto aspect-[5/3] shadow-lg" />
            ) : (
              <div className="aspect-[5/3] border border-[#AB8B4C] flex flex-col items-center justify-center gap-3 px-4" role="status">
                <p>{error ? 'Unable to prepare your certificate. Your donation information is still available.' : 'Preparing your personalized certificate...'}</p>
                {error && <button type="button" onClick={() => setAttempt(n => n + 1)} className="underline font-bold">Try again</button>}
              </div>
            )}
          </>
        ) : <p role="alert" className="border border-[#C62828]/40 p-5">No donation confirmation is available in this browser session. If you have already paid, please contact our team before making another payment.</p>}
        {ready && <div className="mt-7 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
          {donation && <button type="button" onClick={downloadCertificate} disabled={!certificate || downloading} className="inline-flex items-center justify-center gap-2 bg-[#00897B] text-white font-bold px-6 py-4 border-2 border-[#0A0A0A] disabled:opacity-50"><Download className="w-5 h-5" />{downloading ? 'Downloading...' : 'Download Certificate (PDF)'}</button>}
          {donation && <Link href="/donate" className="inline-flex items-center justify-center gap-2 bg-[#C62828] text-white font-bold px-6 py-4 border-2 border-[#0A0A0A]">Make Another Donation <ArrowRight className="w-5 h-5" /></Link>}
          <Link href="/" className="inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] px-6 py-4 font-bold"><Home className="w-5 h-5" /> Return Home</Link>
        </div>}
      </div>
    </main>
  );
}

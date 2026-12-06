
'use client';

import { useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import JSZip from 'jszip';

import {
  ArrowLeft,
  PackageSearch,
  Package,
  CheckCircle2,
  Truck,
  Clock,
  ShieldCheck,
  Download,
  Loader2,
  AlertCircle,
  QrCode,
  ArrowUpRight,
  Lock,
} from 'lucide-react';

interface MerchandiseItem {
  id: string;
  product_title: string;
  serial_number: number;
  release_name: string;
  edition_size: number | null;
  qr_status: string;
  item_status: string;
  verification_url: string | null;
}

interface TrackingResult {
  success: boolean;
  tracking_reference: string;
  status: string;
  updated_at: string;

  order: {
    product_title: string;
    image_url: string | null;
    size: string | null;
    color: string | null;
    quantity: number;
    total_price: number;
    created_at: string;
  };

  items: MerchandiseItem[];
}

const stages = [
  {
    value: 'received',
    title: 'Order Received',
    description: 'Your order has been successfully booked.',
    icon: Clock,
  },
  {
    value: 'confirmed',
    title: 'Order Confirmed',
    description: 'Our team has confirmed your order.',
    icon: CheckCircle2,
  },
  {
    value: 'processing',
    title: 'Processing',
    description: 'Your merchandise is being prepared.',
    icon: Package,
  },
  {
    value: 'ready_for_dispatch',
    title: 'Ready for Dispatch',
    description: 'Your merchandise is ready to be sent.',
    icon: Package,
  },
  {
    value: 'shipped',
    title: 'Shipped',
    description: 'Your order is on its way.',
    icon: Truck,
  },
  {
    value: 'delivered',
    title: 'Delivered',
    description: 'Your order has been marked as delivered.',
    icon: CheckCircle2,
  },
];

function downloadFile(url: string, filename: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
}

function formatSerial(serial: number) {
  return String(serial).padStart(3, '0');
}

export default function TrackOrderPage() {
  const [reference, setReference] = useState('');
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState('');
  const [error, setError] = useState('');

  const [result, setResult] =
    useState<TrackingResult | null>(null);

  const currentStage = stages.findIndex(
    (stage) => stage.value === result?.status
  );

  const activeItems =
    result?.items.filter(
      (item) =>
        item.qr_status === 'active' &&
        Boolean(item.verification_url)
    ) || [];

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/store/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
        body: JSON.stringify({
          tracking_reference: reference.trim(),
          tracking_secret: secret.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || 'Unable to locate your order.'
        );
      }

      setResult(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to retrieve your order.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function downloadQR(item: MerchandiseItem) {
    if (!item.verification_url || downloading) return;

    setDownloading(item.id);
    setError('');

    try {
      const dataUrl = await QRCode.toDataURL(
        item.verification_url,
        {
          width: 1000,
          margin: 4,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        }
      );

      downloadFile(
        dataUrl,
        `ELI7-${formatSerial(item.serial_number)}-${item.id}.png`
      );
    } catch {
      setError('Unable to generate the QR code.');
    } finally {
      setDownloading('');
    }
  }

  async function downloadAllQRs() {
    if (!result || !activeItems.length || downloading) {
      return;
    }

    setDownloading('all');
    setError('');

    try {
      const zip = new JSZip();

      for (const item of activeItems) {
        const dataUrl = await QRCode.toDataURL(
          item.verification_url!,
          {
            width: 1000,
            margin: 4,
            errorCorrectionLevel: 'H',
          }
        );

        const base64 = dataUrl.split(',')[1];

        zip.file(
          `ELI7-${formatSerial(item.serial_number)}-${item.id}.png`,
          base64,
          { base64: true }
        );
      }

      zip.file(
        'merchandise-information.txt',
        activeItems
          .map((item) =>
            [
              `Product: ${item.product_title}`,
              `Release: ${item.release_name}`,
              `Serial: ${formatSerial(item.serial_number)}`,
              `Edition Size: ${item.edition_size || 'N/A'}`,
              `Verification: ${item.verification_url}`,
            ].join('\n')
          )
          .join('\n\n')
      );

      const blob = await zip.generateAsync({
        type: 'blob',
      });

      const url = URL.createObjectURL(blob);

      downloadFile(
        url,
        `${result.tracking_reference}-merchandise-QR.zip`
      );

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch {
      setError('Unable to download merchandise QR codes.');
    } finally {
      setDownloading('');
    }
  }

  const inputClass =
    'w-full border-2 border-black bg-white px-4 py-3 text-sm text-[#293241] outline-none focus:border-[#008066]';

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 pb-20">
      <Link
        href="/store"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#293241] hover:text-[#008066] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Store
      </Link>

      <div className="mb-8">
        <span className="inline-block bg-[#C62828] text-white text-[10px] font-bold uppercase px-3 py-1.5 border border-black">
          ELI7 Foundation Support Store
        </span>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#293241] mt-4">
          Track Your Order
        </h1>

        <p className="text-sm text-gray-600 mt-3 max-w-xl leading-relaxed">
          Follow your merchandise from order confirmation
          to delivery. Enter the tracking reference and private
          code you received when booking your order.
        </p>
      </div>

      <div className="bg-[#F4F1EA] border-2 border-black shadow-[5px_5px_0px_#000000] p-5 md:p-7">
        <form
          onSubmit={handleTrack}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tracking-reference"
                className="block text-xs font-extrabold uppercase text-[#293241] mb-2"
              >
                Tracking Reference
              </label>

              <input
                id="tracking-reference"
                type="text"
                value={reference}
                onChange={(e) =>
                  setReference(e.target.value.toUpperCase())
                }
                placeholder="ELI7-XXXXXXXXXXXXXXXX"
                autoComplete="off"
                spellCheck={false}
                maxLength={21}
                required
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label
                htmlFor="tracking-secret"
                className="block text-xs font-extrabold uppercase text-[#293241] mb-2"
              >
                Private Tracking Code
              </label>

              <input
                id="tracking-secret"
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Enter your private tracking code"
                autoComplete="off"
                maxLength={32}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-xs text-gray-600">
              <Lock className="w-4 h-4 text-[#008066]" />
              No account or registration required.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 bg-[#008066] text-white font-bold uppercase px-6 py-3 border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#293241] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <PackageSearch className="w-5 h-5" />
              )}

              {loading ? 'Searching...' : 'Track Order'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border-2 border-[#C62828] bg-red-50 text-[#C62828] p-4 flex items-center gap-3 text-sm font-semibold"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="mt-10 space-y-8">
          {/* ORDER SUMMARY */}
          <section className="border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] p-5 md:p-6">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b-2 border-black pb-4 mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase text-gray-500">
                  Order Reference
                </p>

                <h2 className="font-mono text-sm font-bold text-[#293241] break-all">
                  {result.tracking_reference}
                </h2>
              </div>

              <span
                className={`border border-black px-3 py-2 text-xs font-bold uppercase ${
                  result.status === 'cancelled'
                    ? 'bg-[#C62828] text-white'
                    : 'bg-[#008066] text-white'
                }`}
              >
                {result.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-5">
              {result.order.image_url && (
                <img
                  src={result.order.image_url}
                  alt={result.order.product_title}
                  className="w-full sm:w-32 aspect-square object-cover border-2 border-black"
                />
              )}

              <div className="flex-1">
                <h3 className="text-xl font-extrabold text-[#293241]">
                  {result.order.product_title}
                </h3>

                <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Size</p>
                    <p className="font-bold">
                      {result.order.size || 'N/A'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Colour</p>
                    <p className="font-bold">
                      {result.order.color || 'N/A'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Quantity</p>
                    <p className="font-bold">
                      {result.order.quantity}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Order Value
                    </p>

                    <p className="font-bold text-[#008066]">
                      ₦{Number(result.order.total_price).toLocaleString('en-NG')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ORDER PROGRESS */}
          <section className="border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] p-5 md:p-6">
            <h2 className="text-xl font-extrabold text-[#293241] mb-6">
              Order Progress
            </h2>

            {result.status === 'cancelled' ? (
              <div className="bg-red-50 border-2 border-[#C62828] p-4 text-sm text-[#C62828]">
                This order has been cancelled. Please contact
                our team if you require assistance.
              </div>
            ) : (
              <div className="space-y-0">
                {stages.map((stage, index) => {
                  const Icon = stage.icon;
                  const completed = index <= currentStage;
                  const current = index === currentStage;

                  return (
                    <div
                      key={stage.value}
                      className="flex gap-4"
                    >
                      <div className="flex flex-col items-center shrink-0">
                        <div
                          className={`w-11 h-11 border-2 border-black flex items-center justify-center ${
                            completed
                              ? 'bg-[#008066] text-white'
                              : 'bg-white text-gray-400'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>

                        {index < stages.length - 1 && (
                          <div
                            className={`w-0.5 h-9 ${
                              index < currentStage
                                ? 'bg-[#008066]'
                                : 'bg-gray-300'
                            }`}
                          />
                        )}
                      </div>

                      <div className="pb-5 pt-1">
                        <p
                          className={`font-extrabold text-sm ${
                            completed
                              ? 'text-[#293241]'
                              : 'text-gray-400'
                          }`}
                        >
                          {stage.title}

                          {current && (
                            <span className="ml-2 text-[9px] uppercase text-[#008066]">
                              Current Status
                            </span>
                          )}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {stage.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-gray-500 border-t border-black/20 pt-4 mt-2">
              Last updated:{' '}
              {new Date(result.updated_at).toLocaleString(
                'en-NG',
                { timeZone: 'Africa/Lagos' }
              )}
            </p>
          </section>

          {/* MERCHANDISE SERIALS */}
          <section className="border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#293241]">
                <QrCode className="w-6 h-6 text-[#008066]" />
                Your Merchandise
              </h2>

              {activeItems.length > 0 && (
                <button
                  type="button"
                  onClick={downloadAllQRs}
                  disabled={Boolean(downloading)}
                  className="flex items-center gap-2 bg-[#293241] text-white px-4 py-3 border-2 border-black text-xs font-bold disabled:opacity-50"
                >
                  {downloading === 'all' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}

                  Download All QR Codes
                </button>
              )}
            </div>

            {result.items.length === 0 ? (
              <div className="border-2 border-black bg-white p-5 text-center">
                <QrCode className="w-10 h-10 mx-auto mb-3 text-gray-400" />

                <p className="font-bold text-sm text-[#293241]">
                  Merchandise allocation pending
                </p>

                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  Your individual serial numbers and verification
                  codes will appear here once our team allocates
                  your merchandise.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.items.map((item) => (
                  <div
                    key={item.id}
                    className="border-2 border-black bg-white p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-bold uppercase text-[#008066]">
                        Limited Edition
                      </span>

                      <span className="text-[10px] font-bold uppercase border border-black px-2 py-1">
                        {item.qr_status}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-extrabold text-[#293241]">
                        {item.product_title}
                      </h3>

                      <p className="text-xs text-gray-500 mt-1">
                        {item.release_name}
                      </p>
                    </div>

                    <div className="bg-[#F4F1EA] border-2 border-black p-4">
                      <p className="text-[10px] font-bold uppercase text-gray-500">
                        Individual Serial Number
                      </p>

                      <p className="font-mono text-3xl font-extrabold text-[#293241] mt-1">
                        #{formatSerial(item.serial_number)}
                      </p>

                      {item.edition_size && (
                        <p className="text-xs text-gray-600 mt-1">
                          Edition of {item.edition_size} pieces
                        </p>
                      )}
                    </div>

                    {item.verification_url &&
                      item.qr_status === 'active' && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => downloadQR(item)}
                            disabled={Boolean(downloading)}
                            className="flex items-center justify-center gap-2 bg-[#008066] text-white border-2 border-black p-3 text-xs font-bold disabled:opacity-50"
                          >
                            {downloading === item.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4" />
                            )}

                            QR Code
                          </button>

                          <a
                            href={item.verification_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 bg-[#F4F1EA] text-[#293241] border-2 border-black p-3 text-xs font-bold"
                          >
                            Verify
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="flex items-start gap-3 border-2 border-black bg-[#F4F1EA] p-5">
            <ShieldCheck className="w-6 h-6 text-[#008066] shrink-0" />

            <div>
              <h3 className="font-extrabold text-[#293241] text-sm">
                More Than Merchandise
              </h3>

              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Your support helps ELI7 Foundation extend love,
                empower communities and build sustainable futures
                for vulnerable and underserved populations.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 text-center text-sm text-gray-600">
        Need assistance with your order?{' '}

        <Link
          href="/contact"
          className="font-bold text-[#008066] underline"
        >
          Contact our team
        </Link>
      </div>
    </main>
  );
}

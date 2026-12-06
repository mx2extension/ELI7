
'use client';

import { useState } from 'react';
import QRCode from 'qrcode';
import JSZip from 'jszip';
import type { StoreProduct } from '@/types';

import {
  Plus,
  Package,
  QrCode,
  Download,
  ShieldAlert,
  ArrowUpRight,
  Loader2,
  RefreshCw,
} from 'lucide-react';

export interface StoreOrder {
  id: string;
  product_id: string;
  full_name: string;
  phone_number: string;
  email: string | null;
  delivery_address: string;
  size: string | null;
  color: string | null;
  quantity: number;
  total_price: number;
  status: string;
  created_at: string;
  tracking: {
    tracking_reference: string;
    order_status: string;
    updated_at: string;
  } | null;
}

export interface MerchandiseRelease {
  id: string;
  product_id: string;
  release_name: string;
  description: string | null;
  edition_size: number;
  serial_start: number;
  serial_end: number;
  release_status: string;
}

export interface MerchandiseItem {
  id: string;
  release_id: string;
  order_id: string;
  product_id: string;
  product_title: string;
  serial_number: number;
  qr_status: string;
  item_status: string;
  size: string | null;
  color: string | null;
  verification_url: string;
}

export interface ScanLog {
  id: string;
  merchandise_item_id?: string;
  item_id?: string;
  verification_result: string;
  scanned_at: string;
}

interface Props {
  tab: 'orders' | 'releases' | 'qr';
  products: StoreProduct[];
  orders: StoreOrder[];
  releases: MerchandiseRelease[];
  items: MerchandiseItem[];
  scans: ScanLog[];
  refresh: () => Promise<void>;
  mutate: (body: Record<string, unknown>) => Promise<void>;
}

const STATUSES = [
  'received',
  'confirmed',
  'processing',
  'ready_for_dispatch',
  'shipped',
  'delivered',
  'cancelled',
];

const panel =
  'bg-[#F4F1EA] border-2 border-black p-5 md:p-6 shadow-[4px_4px_0px_#000000]';

const input =
  'w-full border-2 border-black bg-white p-3 text-sm text-[#293241] outline-none focus:border-[#008066]';

const button =
  'inline-flex items-center justify-center gap-2 bg-[#008066] text-white border-2 border-black px-4 py-3 text-xs font-bold hover:bg-[#293241] disabled:opacity-50';

const secondary =
  'inline-flex items-center justify-center gap-2 bg-white text-[#293241] border-2 border-black px-3 py-2 text-xs font-bold hover:bg-gray-100 disabled:opacity-50';

function serial(value: number) {
  return String(value).padStart(3, '0');
}

function download(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}

function itemFilename(item: MerchandiseItem) {
  return `ELI7-${serial(item.serial_number)}-${item.id}.png`;
}

export default function MerchandiseManager({
  tab,
  products,
  orders,
  releases,
  items,
  scans,
  refresh,
  mutate,
}: Props) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [selectedReleases, setSelectedReleases] =
    useState<Record<string, string>>({});

  const [search, setSearch] = useState('');
  const [releaseFilter, setReleaseFilter] = useState('');

  const [form, setForm] = useState({
    product_id: '',
    release_name: '',
    description: '',
    edition_size: '300',
    serial_start: '1',
  });

  async function execute(
    key: string,
    operation: () => Promise<void>
  ) {
    if (busy) return;

    setBusy(key);
    setError('');

    try {
      await operation();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to complete operation.'
      );
    } finally {
      setBusy('');
    }
  }

  async function downloadQR(item: MerchandiseItem) {
    await execute(item.id, async () => {
      const url = await QRCode.toDataURL(
        item.verification_url,
        {
          width: 1200,
          margin: 4,
          errorCorrectionLevel: 'H',
        }
      );

      download(url, itemFilename(item));
    });
  }

  async function downloadBulk(
    selectedItems: MerchandiseItem[],
    filename: string
  ) {
    await execute('zip', async () => {
      const active = selectedItems.filter(
        (item) => item.qr_status === 'active'
      );

      if (!active.length) {
        throw new Error('No active QR codes available.');
      }

      const zip = new JSZip();

      for (const item of active) {
        const url = await QRCode.toDataURL(
          item.verification_url,
          {
            width: 1200,
            margin: 4,
            errorCorrectionLevel: 'H',
          }
        );

        zip.file(
          itemFilename(item),
          url.split(',')[1],
          { base64: true }
        );
      }

      zip.file(
        'merchandise-register.txt',
        active.map((item) => {
          const release = releases.find(
            (r) => r.id === item.release_id
          );

          return [
            `Product: ${item.product_title}`,
            `Release: ${release?.release_name || ''}`,
            `Serial: ${serial(item.serial_number)}`,
            `Size: ${item.size || 'N/A'}`,
            `Colour: ${item.color || 'N/A'}`,
            `Verification: ${item.verification_url}`,
          ].join('\n');
        }).join('\n\n')
      );

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);

      download(url, `${filename}.zip`);

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );
    });
  }

  function orderStatus(order: StoreOrder) {
    return order.tracking?.order_status ||
      (order.status === 'pending'
        ? 'received'
        : order.status === 'completed'
          ? 'delivered'
          : order.status || 'received');
  }

  const visibleOrders = orders.filter((order) =>
    [
      order.full_name,
      order.phone_number,
      order.email,
      order.tracking?.tracking_reference,
      products.find((p) => p.id === order.product_id)?.title,
    ].join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const visibleItems = items.filter((item) => {
    const release = releases.find(
      (r) => r.id === item.release_id
    );

    return (
      (!releaseFilter || item.release_id === releaseFilter) &&
      [
        item.product_title,
        serial(item.serial_number),
        release?.release_name,
        item.qr_status,
      ].join(' ').toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {error && (
        <div className="border-2 border-[#C62828] bg-red-50 p-4 text-sm font-bold text-[#C62828]">
          {error}
        </div>
      )}

      {busy && (
        <div className="flex items-center gap-2 text-xs font-bold text-[#008066]">
          <Loader2 className="w-4 h-4 animate-spin" />
          Processing...
        </div>
      )}

      {/* CUSTOMER ORDERS */}
      {tab === 'orders' && (
        <section className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-xl font-bold text-[#293241]">
              Incoming Customer Orders
            </h2>

            <button
              className={secondary}
              disabled={Boolean(busy)}
              onClick={() => execute('refresh', refresh)}
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Orders
            </button>
          </div>

          <input
            className={`${input} mb-5`}
            placeholder="Search customer, product or tracking reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {visibleOrders.length === 0 && (
            <p className="text-sm text-gray-500 py-6">
              No customer orders found.
            </p>
          )}

          <div className="space-y-4">
            {visibleOrders.map((order) => {
              const product = products.find(
                (p) => p.id === order.product_id
              );

              const allocated = items.filter(
                (item) => item.order_id === order.id
              );

              const matchingReleases = releases.filter(
                (release) =>
                  release.product_id === order.product_id &&
                  release.release_status === 'active'
              );

              const status = orderStatus(order);

              return (
                <div
                  key={order.id}
                  className="border-2 border-black bg-white p-4 space-y-4"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#293241]">
                        {order.full_name}
                      </h3>

                      <p className="text-xs text-gray-600 mt-1">
                        {order.phone_number}
                      </p>

                      <p className="text-xs text-gray-600">
                        {order.email || 'No email provided'}
                      </p>
                    </div>

                    <span className="h-fit border border-black bg-[#F4F1EA] px-3 py-2 text-xs font-bold uppercase">
                      {status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">
                        Delivery Address
                      </p>

                      <p className="font-semibold">
                        {order.delivery_address}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Tracking Reference
                      </p>

                      <p className="font-mono text-xs font-bold break-all">
                        {order.tracking?.tracking_reference ||
                          'Legacy order — no tracking code'}
                      </p>
                    </div>
                  </div>

                  <div className="border border-black bg-[#F4F1EA] p-3 flex gap-3 items-center">
                    {product && (
                      <img
                        src={
                          product.color_images?.[order.color || ''] ||
                          product.image_url
                        }
                        alt={product.title}
                        className="w-16 h-16 object-cover border border-black"
                      />
                    )}

                    <div>
                      <p className="font-bold text-sm">
                        {product?.title || 'Unknown Product'}
                      </p>

                      <p className="text-xs mt-1">
                        {order.color} / {order.size} / Qty: {order.quantity}
                      </p>

                      <p className="font-bold text-[#008066] mt-1">
                        ₦{Number(order.total_price).toLocaleString('en-NG')}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-2">
                      Update Order Status
                    </label>

                    <select
                      className={input}
                      disabled={Boolean(busy)}
                      value={status}
                      onChange={(e) =>
                        execute(order.id, () =>
                          mutate({
                            action: 'update_order',
                            id: order.id,
                            status: e.target.value,
                          })
                        )
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="border-t border-black/20 pt-4 space-y-3">
                    <h4 className="text-sm font-bold flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-[#008066]" />
                      Merchandise Allocation
                    </h4>

                    <p className="text-xs text-gray-600">
                      {allocated.length} of {order.quantity} items allocated
                    </p>

                    {allocated.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {allocated.map((item) => (
                          <span
                            key={item.id}
                            className="border border-black bg-[#F4F1EA] px-3 py-2 text-xs font-mono font-bold"
                          >
                            #{serial(item.serial_number)}
                          </span>
                        ))}
                      </div>
                    )}

                    {order.tracking &&
                      ['confirmed', 'processing', 'ready_for_dispatch']
                        .includes(status) &&
                      allocated.length < order.quantity && (
                        <div className="flex flex-col sm:flex-row gap-3">
                          <select
                            className={input}
                            value={selectedReleases[order.id] || ''}
                            onChange={(e) =>
                              setSelectedReleases((previous) => ({
                                ...previous,
                                [order.id]: e.target.value,
                              }))
                            }
                          >
                            <option value="">
                              Select an active release
                            </option>

                            {matchingReleases.map((release) => (
                              <option key={release.id} value={release.id}>
                                {release.release_name}
                              </option>
                            ))}
                          </select>

                          <button
                            className={button}
                            disabled={
                              Boolean(busy) ||
                              !selectedReleases[order.id]
                            }
                            onClick={() =>
                              execute(order.id, () =>
                                mutate({
                                  action: 'allocate_items',
                                  order_id: order.id,
                                  release_id: selectedReleases[order.id],
                                })
                              )
                            }
                          >
                            Allocate Serials
                          </button>
                        </div>
                      )}

                    {allocated.some(
                      (item) => item.qr_status === 'active'
                    ) && (
                      <button
                        className={secondary}
                        disabled={Boolean(busy)}
                        onClick={() =>
                          downloadBulk(
                            allocated,
                            order.tracking?.tracking_reference || order.id
                          )
                        }
                      >
                        <Download className="w-4 h-4" />
                        Download Order QR Codes
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* RELEASE MANAGEMENT */}
      {tab === 'releases' && (
        <>
          <section className={panel}>
            <h2 className="text-xl font-bold mb-5 text-[#293241] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#008066]" />
              Create Merchandise Release
            </h2>

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();

                execute('release', async () => {
                  await mutate({
                    action: 'create_release',
                    ...form,
                    edition_size: Number(form.edition_size),
                    serial_start: Number(form.serial_start),
                  });

                  setForm({
                    product_id: '',
                    release_name: '',
                    description: '',
                    edition_size: '300',
                    serial_start: '1',
                  });
                });
              }}
            >
              <div>
                <label className="block text-xs font-bold uppercase mb-2">
                  Product
                </label>

                <select
                  required
                  className={input}
                  value={form.product_id}
                  onChange={(e) =>
                    setForm({ ...form, product_id: e.target.value })
                  }
                >
                  <option value="">Select Product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-2">
                  Release Name
                </label>

                <input
                  required
                  className={input}
                  placeholder="e.g. First Edition — 2026"
                  value={form.release_name}
                  onChange={(e) =>
                    setForm({ ...form, release_name: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-2">
                    Edition Size
                  </label>

                  <input
                    required
                    type="number"
                    min="1"
                    max="100000"
                    className={input}
                    value={form.edition_size}
                    onChange={(e) =>
                      setForm({ ...form, edition_size: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2">
                    Starting Serial
                  </label>

                  <input
                    required
                    type="number"
                    min="1"
                    className={input}
                    value={form.serial_start}
                    onChange={(e) =>
                      setForm({ ...form, serial_start: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="border-2 border-black bg-white p-4">
                <p className="text-xs font-bold uppercase text-gray-500">
                  Serial Number Range
                </p>

                <p className="font-mono font-bold text-xl text-[#008066] mt-2">
                  {serial(Number(form.serial_start))} — {
                    serial(
                      Number(form.serial_start) +
                      Number(form.edition_size) - 1
                    )
                  }
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-2">
                  Collection Description
                </label>

                <textarea
                  className={input}
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className={button}
                disabled={Boolean(busy)}
              >
                <Plus className="w-4 h-4" />
                Create Release
              </button>
            </form>
          </section>

          <section className={panel}>
            <h2 className="text-xl font-bold text-[#293241] mb-5">
              Merchandise Releases
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {releases.map((release) => {
                const releaseItems = items.filter(
                  (item) => item.release_id === release.id
                );

                const remaining =
                  release.edition_size - releaseItems.length;

                return (
                  <div
                    key={release.id}
                    className="border-2 border-black bg-white p-4 space-y-4"
                  >
                    <div className="flex justify-between gap-3">
                      <Package className="w-6 h-6 text-[#008066]" />

                      <span className="text-[10px] uppercase font-bold border border-black px-2 py-1">
                        {release.release_status}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-extrabold text-[#293241]">
                        {release.release_name}
                      </h3>

                      <p className="text-xs text-gray-500 mt-1">
                        {products.find(
                          (p) => p.id === release.product_id
                        )?.title}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        ['Edition', release.edition_size],
                        ['Allocated', releaseItems.length],
                        ['Remaining', remaining],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="border border-black bg-[#F4F1EA] p-2"
                        >
                          <p className="text-[10px] uppercase font-bold">
                            {label}
                          </p>

                          <p className="text-xl font-bold text-[#008066]">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="h-3 border border-black bg-[#F4F1EA]">
                      <div
                        className="h-full bg-[#008066]"
                        style={{
                          width: `${Math.min(
                            100,
                            releaseItems.length /
                              release.edition_size * 100
                          )}%`,
                        }}
                      />
                    </div>

                    <p className="text-xs font-mono">
                      Serial range: {serial(release.serial_start)}
                      {' — '}
                      {serial(release.serial_end)}
                    </p>

                    <select
                      className={input}
                      value={release.release_status}
                      disabled={Boolean(busy)}
                      onChange={(e) =>
                        execute(release.id, () =>
                          mutate({
                            action: 'update_release',
                            id: release.id,
                            status: e.target.value,
                          })
                        )
                      }
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="closed">Closed</option>
                    </select>

                    {releaseItems.length > 0 && (
                      <button
                        className={secondary}
                        disabled={Boolean(busy)}
                        onClick={() =>
                          downloadBulk(
                            releaseItems,
                            `ELI7-release-${release.id}`
                          )
                        }
                      >
                        <Download className="w-4 h-4" />
                        Download Release QR Codes
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {!releases.length && (
              <p className="text-sm text-gray-500">
                No merchandise releases created yet.
              </p>
            )}
          </section>
        </>
      )}

      {/* QR MANAGEMENT */}
      {tab === 'qr' && (
        <>
          <section className={panel}>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
              <h2 className="text-xl font-bold text-[#293241] flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#008066]" />
                Merchandise QR Registry
              </h2>

              <button
                className={button}
                disabled={Boolean(busy) || !visibleItems.length}
                onClick={() =>
                  downloadBulk(visibleItems, 'ELI7-merchandise-QR')
                }
              >
                <Download className="w-4 h-4" />
                Download Selected QR Codes
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <input
                className={input}
                placeholder="Search serial, product or status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className={input}
                value={releaseFilter}
                onChange={(e) => setReleaseFilter(e.target.value)}
              >
                <option value="">All Releases</option>

                {releases.map((release) => (
                  <option key={release.id} value={release.id}>
                    {release.release_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead className="bg-[#293241] text-white text-xs uppercase">
                  <tr>
                    <th className="p-3">Serial</th>
                    <th className="p-3">Product</th>
                    <th className="p-3">Release</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleItems.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-black/20"
                    >
                      <td className="p-3 font-mono font-bold">
                        #{serial(item.serial_number)}
                      </td>

                      <td className="p-3 text-sm">
                        <p className="font-bold">{item.product_title}</p>
                        <p className="text-xs text-gray-500">
                          {item.color} / {item.size}
                        </p>
                      </td>

                      <td className="p-3 text-xs">
                        {releases.find(
                          (r) => r.id === item.release_id
                        )?.release_name}
                      </td>

                      <td className="p-3">
                        <span className={`border border-black px-2 py-1 text-xs font-bold ${
                          item.qr_status === 'active'
                            ? 'bg-green-100 text-green-900'
                            : 'bg-red-100 text-red-900'
                        }`}>
                          {item.qr_status}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          {item.qr_status === 'active' && (
                            <button
                              className={secondary}
                              disabled={Boolean(busy)}
                              onClick={() => downloadQR(item)}
                              title="Download QR"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          )}

                          <a
                            className={secondary}
                            href={item.verification_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open Verification"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </a>

                          {item.qr_status === 'active' && (
                            <button
                              className="border-2 border-black bg-red-50 text-[#C62828] px-3 py-2"
                              disabled={Boolean(busy)}
                              title="Revoke QR"
                              onClick={() => {
                                if (!window.confirm(
                                  'Permanently revoke this verification code?'
                                )) return;

                                execute(item.id, () =>
                                  mutate({
                                    action: 'revoke_qr',
                                    id: item.id,
                                  })
                                );
                              }}
                            >
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!visibleItems.length && (
              <p className="text-sm text-gray-500 py-5">
                No merchandise serial numbers found.
              </p>
            )}
          </section>

          <section className={panel}>
            <h2 className="text-xl font-bold text-[#293241] mb-5">
              Recent Verification Activity
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left">
                <thead className="bg-[#293241] text-white text-xs uppercase">
                  <tr>
                    <th className="p-3">Merchandise</th>
                    <th className="p-3">Result</th>
                    <th className="p-3">Date & Time</th>
                  </tr>
                </thead>

                <tbody>
                  {scans.map((scan) => {
                    const item = items.find(
                      (entry) =>
                        entry.id === (
                          scan.merchandise_item_id || scan.item_id
                        )
                    );

                    return (
                      <tr
                        key={scan.id}
                        className="border-b border-black/20 text-xs"
                      >
                        <td className="p-3 font-bold">
                          {item
                            ? `${item.product_title} #${serial(item.serial_number)}`
                            : 'Unknown merchandise'}
                        </td>

                        <td className="p-3 font-bold uppercase">
                          {scan.verification_result}
                        </td>

                        <td className="p-3">
                          {new Date(scan.scanned_at).toLocaleString(
                            'en-NG',
                            { timeZone: 'Africa/Lagos' }
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {!scans.length && (
              <p className="text-sm text-gray-500 py-4">
                No verification activity recorded yet.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}

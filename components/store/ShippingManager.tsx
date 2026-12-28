'use client';

import { useEffect, useState } from 'react';

import {
  Truck,
  RefreshCw,
  Plus,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  Search,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Settings,
  Loader2,
  X,
  Trash2,
  Archive,
} from 'lucide-react';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Kind = 'cart' | 'single';

type Filter =
  | 'all'
  | 'paid'
  | 'dispatch'
  | 'payment'
  | 'review'
  | 'completed';

type Location = {
  id: string;
  label: string;
  city: string;
  country: string;
  active: boolean;
};

type Quote = {
  id: string;
  dispatch_id: string;
  dispatch_label: string;
  shipping_minor: number;
  total_minor: number;
  courier: string;
  delivery_estimate: string;
  duties: string;
  customer_note: string;
  status: string;
  expires_at: string;
  paid_reference: string | null;
  paid_at: string | null;
};

type Booking = {
  id: string;
  kind: Kind;
  reference: string;
  created_at: string;
  archived_at?: string | null;
  name: string;
  phone: string;
  email: string;
  address: string;
  subtotal: number;

  items: {
    id: string;
    title: string;
    color: string;
    size: string;
    quantity: number;
    total_price: number;
    status: string;
  }[];

  quote: Quote | null;

  attempt: {
    reference: string;
    status: string;
    provider_status: string | null;
  } | null;
};

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const ENDPOINT = '/api/store/admin/shipping';

const DELETE_ENDPOINT =
  '/api/store/admin/orders/delete';

const input =
  'w-full bg-white border-2 border-black px-3 py-2.5 text-sm text-[#293241] outline-none focus:border-[#008066]';

const panel =
  'border-2 border-black bg-[#F4F1EA] p-4 sm:p-5 shadow-[3px_3px_0px_#000000]';

const button =
  'inline-flex justify-center items-center gap-2 bg-[#008066] text-white border-2 border-black px-4 py-2.5 font-bold text-sm hover:bg-[#293241] disabled:opacity-50 disabled:cursor-not-allowed';

const secondary =
  'inline-flex justify-center items-center gap-2 bg-white text-[#293241] border-2 border-black px-3 py-2 text-xs font-bold hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed';

const danger =
  'inline-flex justify-center items-center gap-2 bg-red-50 text-[#C62828] border-2 border-black px-3 py-2 text-xs font-bold hover:bg-[#C62828] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed';

const emptyQuote = {
  shipping: '',
  dispatch_id: '',
  courier: '',
  delivery_estimate: '',
  duties: '',
  customer_note: '',
};

const emptyLocation = {
  label: '',
  city: '',
  country: '',
};

const DISPATCH_STATUSES = [
  'received',
  'confirmed',
  'processing',
  'ready_for_dispatch',
];

const COMPLETED_STATUSES = [
  'shipped',
  'delivered',
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const money = (amount: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(amount);

function formatDate(value?: string | null) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function hasUnavailableItems(booking: Booking) {
  return (
    !booking.items.length ||
    booking.items.some(
      (item) =>
        item.status === 'cancelled' ||
        item.status === 'unknown'
    )
  );
}

function isExpired(quote: Quote | null) {
  if (!quote) return false;

  const expiry = Date.parse(quote.expires_at);

  return !Number.isFinite(expiry) || expiry <= Date.now();
}

function getBookingGroup(
  booking: Booking
): Exclude<Filter, 'all' | 'paid'> | 'cancelled' {
  const quote = booking.quote;

  if (
    booking.items.length > 0 &&
    booking.items.every(
      (item) => item.status === 'cancelled'
    ) &&
    (!quote || quote.status === 'quoted')
  ) {
    return 'cancelled';
  }

  if (
    hasUnavailableItems(booking) ||
    !quote ||
    quote.status === 'review'
  ) {
    return 'review';
  }

  if (quote.status === 'paid') {
    if (
      booking.items.some((item) =>
        DISPATCH_STATUSES.includes(item.status)
      )
    ) {
      return 'dispatch';
    }

    if (
      booking.items.every((item) =>
        COMPLETED_STATUSES.includes(item.status)
      )
    ) {
      return 'completed';
    }

    return 'review';
  }

  if (
    quote.status === 'quoted' &&
    isExpired(quote)
  ) {
    return 'review';
  }

  if (
    ['quoted', 'payment_pending'].includes(quote.status)
  ) {
    return 'payment';
  }

  return 'review';
}

function getPaymentLabel(booking: Booking) {
  const quote = booking.quote;

  if (!quote) return 'Shipping not yet calculated';

  if (quote.status === 'paid') return 'Paid';

  if (quote.status === 'payment_pending') {
    return 'Payment pending';
  }

  if (quote.status === 'review') {
    return 'Payment under review';
  }

  if (quote.status === 'quoted') {
    return isExpired(quote)
      ? 'Quotation expired'
      : 'Awaiting payment';
  }

  return 'Review required';
}

function getBookingLabel(booking: Booking) {
  if (booking.archived_at) return 'Archived';

  switch (getBookingGroup(booking)) {
    case 'dispatch':
      return 'Awaiting dispatch';

    case 'completed':
      return booking.items.every(
        (item) => item.status === 'delivered'
      )
        ? 'Delivered'
        : 'Dispatched';

    case 'cancelled':
      return 'Cancelled';

    default:
      return hasUnavailableItems(booking)
        ? 'Order requires review'
        : getPaymentLabel(booking);
  }
}

function getStatusClass(booking: Booking) {
  if (booking.archived_at) {
    return 'bg-gray-100 border-gray-400 text-gray-700';
  }

  switch (getBookingGroup(booking)) {
    case 'dispatch':
      return 'bg-green-100 border-green-400 text-green-800';

    case 'completed':
      return 'bg-blue-100 border-blue-400 text-blue-800';

    case 'payment':
      return 'bg-yellow-100 border-yellow-400 text-yellow-800';

    case 'cancelled':
      return 'bg-gray-100 border-gray-400 text-gray-700';

    default:
      return 'bg-red-50 border-red-300 text-[#C62828]';
  }
}

function getDeletionBlockReason(booking: Booking) {
  if (booking.archived_at) {
    return 'Archived booking.';
  }

  if (
    booking.quote &&
    (
      booking.quote.status !== 'quoted' ||
      booking.quote.paid_reference ||
      booking.quote.paid_at
    )
  ) {
    return 'This booking has a protected payment status.';
  }

  if (booking.attempt) {
    return 'This booking has an existing payment attempt.';
  }

  if (
    !booking.items.length ||
    booking.items.some(
      (item) =>
        ![
          'received',
          'confirmed',
          'processing',
          'ready_for_dispatch',
          'cancelled',
        ].includes(item.status)
    )
  ) {
    return 'This booking contains protected order records.';
  }

  return '';
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function ShippingManager({
  onSessionExpired,
}: {
  onSessionExpired?: () => void;
}) {
  const [kind, setKind] =
    useState<Kind>('cart');

  const [archived, setArchived] =
    useState(false);

  // Only verified paid orders are shown by default.
  const [activeFilter, setActiveFilter] =
    useState<Filter>('paid');

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [bookings, setBookings] =
    useState<Booking[]>([]);

  const [locations, setLocations] =
    useState<Location[]>([]);

  const [selected, setSelected] =
    useState<string | null>(null);

  const [form, setForm] = useState(emptyQuote);
  const [place, setPlace] = useState(emptyLocation);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  const [showLocations, setShowLocations] =
    useState(false);

  const [showManualQuote, setShowManualQuote] =
    useState(false);

  const booking = bookings.find(
    (entry) => entry.id === selected
  );

  const origin = locations.find(
    (location) =>
      location.active &&
      location.city.trim().toLowerCase() === 'bauchi' &&
      ['nigeria', 'ng'].includes(
        location.country.trim().toLowerCase()
      )
  );

  const unavailable = Boolean(
    booking && hasUnavailableItems(booking)
  );

  const locked = Boolean(
    booking?.quote &&
    booking.quote.status !== 'quoted'
  );

  const canEditQuote = Boolean(
    booking &&
    !booking.archived_at &&
    !locked &&
    !unavailable
  );

  // --------------------------------------------------
  // LOAD BOOKINGS
  // --------------------------------------------------

  async function load(signal?: AbortSignal) {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        kind,
        page: String(page),
        archived: archived ? '1' : '0',
        filter: archived ? 'all' : activeFilter,
      });

      const response = await fetch(
        `${ENDPOINT}?${params.toString()}`,
        {
          cache: 'no-store',
          signal,
        }
      );

      if (response.status === 401) {
        onSessionExpired?.();

        throw new Error(
          'Administrator session expired.'
        );
      }

      if (
        !response.headers
          .get('content-type')
          ?.includes('application/json')
      ) {
        throw new Error(
          'The requested shipping API is unavailable.'
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
          'Unable to load shipping bookings.'
        );
      }

      if (signal?.aborted) return false;

      setBookings(result.bookings || []);
      setLocations(result.locations || []);
      setHasMore(Boolean(result.hasMore));

      if (
        page > 0 &&
        !result.bookings?.length
      ) {
        setPage((previous) => Math.max(0, previous - 1));
      }

      return true;

    } catch (error) {
      if (!signal?.aborted) {
        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load bookings.'
        );
      }

      return false;

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    setSelected(null);
    setBookings([]);
    setHasMore(false);
    setError('');
    setMessage('');
    setShowManualQuote(false);

    void load(controller.signal);

    return () => controller.abort();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, page, archived, activeFilter]);

  // --------------------------------------------------
  // ADMIN OPERATIONS
  // --------------------------------------------------

  async function mutate(
    data: Record<string, unknown>,
    feedback: string,
    url = ENDPOINT
  ) {
    if (busy || loading) return false;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.status === 401) {
        onSessionExpired?.();

        throw new Error(
          'Administrator session expired.'
        );
      }

      if (
        !response.headers
          .get('content-type')
          ?.includes('application/json')
      ) {
        throw new Error(
          'The requested API route is unavailable.'
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
          'Unable to complete operation.'
        );
      }

      const refreshed = await load();

      setMessage(
        refreshed
          ? feedback
          : `${feedback} Refresh to view the latest data.`
      );

      return true;

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to complete operation.'
      );

      return false;

    } finally {
      setBusy(false);
    }
  }

  // --------------------------------------------------
  // ARCHIVE BOOKING
  // --------------------------------------------------

  async function archiveBooking(entry: Booking) {
    if (entry.archived_at || busy || loading) return;

    const confirmed = window.confirm(
      `Archive ${entry.name}'s booking?\n\nIt will disappear from active orders. Payment records and allocated QR codes will be preserved.\n\nAny previously issued Paystack payment link may still be payable outside this website. Review existing transactions separately.`
    );

    if (!confirmed) return;

    const success = await mutate(
      {
        action: 'archive_booking',
        kind: entry.kind,
        id: entry.id,
        confirmed: true,
      },
      'Booking successfully archived.'
    );

    if (success) {
      setBookings((previous) =>
        previous.filter(
          (booking) => booking.id !== entry.id
        )
      );

      setSelected(null);
      setShowManualQuote(false);
    }
  }

  // --------------------------------------------------
  // PERMANENTLY DELETE ELIGIBLE BOOKING
  // --------------------------------------------------

  async function deleteBooking(entry: Booking) {
    const blocked = getDeletionBlockReason(entry);

    if (blocked) {
      setError(blocked);
      return;
    }

    if (
      !window.confirm(
        `Permanently delete ${entry.name}'s unpaid booking?\n\nAssociated tracking details and shipping quotations will also be removed.\n\nContinue only if no payment was received and no merchandise was dispatched.`
      )
    ) {
      return;
    }

    const success = await mutate(
      {
        kind: entry.kind,
        id: entry.id,
        confirmed: true,
      },
      'Booking successfully deleted.',
      DELETE_ENDPOINT
    );

    if (success) {
      setBookings((previous) =>
        previous.filter(
          (booking) => booking.id !== entry.id
        )
      );

      setSelected(null);
      setShowManualQuote(false);
    }
  }

  // --------------------------------------------------
  // MANUAL SHIPPING
  // --------------------------------------------------

  function openManualQuote(entry: Booking) {
    if (
      entry.archived_at ||
      hasUnavailableItems(entry) ||
      (
        entry.quote &&
        entry.quote.status !== 'quoted'
      )
    ) {
      return;
    }

    setForm(
      entry.quote
        ? {
            shipping: String(
              Number(entry.quote.shipping_minor) / 100
            ),
            dispatch_id: entry.quote.dispatch_id,
            courier: entry.quote.courier,
            delivery_estimate:
              entry.quote.delivery_estimate || '',
            duties: entry.quote.duties,
            customer_note:
              entry.quote.customer_note || '',
          }
        : {
            ...emptyQuote,
            dispatch_id: origin?.id || '',
          }
    );

    setShowManualQuote(true);
  }

  function updateField(
    key: keyof typeof emptyQuote,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  // --------------------------------------------------
  // FILTER MANAGEMENT
  // --------------------------------------------------

  function changeFilter(value: Filter) {
    setActiveFilter(value);
    setPage(0);
    setSelected(null);
    setShowManualQuote(false);
  }

  function changeKind(value: Kind) {
    setKind(value);
    setPage(0);
    setActiveFilter(archived ? 'all' : 'paid');
    setSelected(null);
    setShowManualQuote(false);
  }

  function changeArchiveView(value: boolean) {
    setArchived(value);
    setPage(0);
    setActiveFilter(value ? 'all' : 'paid');
    setSelected(null);
    setSearch('');
    setShowManualQuote(false);
  }

  // --------------------------------------------------
  // SUMMARY AND FILTERING
  // --------------------------------------------------

  const summaries = [
    {
      id: 'dispatch' as const,
      title: 'Awaiting Dispatch',
      icon: Package,
      color: '#008066',
    },
    {
      id: 'payment' as const,
      title: 'Awaiting Payment',
      icon: CreditCard,
      color: '#B7791F',
    },
    {
      id: 'review' as const,
      title: 'Requires Review',
      icon: AlertCircle,
      color: '#C62828',
    },
    {
      id: 'completed' as const,
      title: 'Dispatched / Delivered',
      icon: CheckCircle2,
      color: '#293241',
    },
  ].map((entry) => ({
    ...entry,

    count: bookings.filter(
      (booking) =>
        getBookingGroup(booking) === entry.id
    ).length,
  }));

  const priority = {
    dispatch: 0,
    review: 1,
    payment: 2,
    completed: 3,
    cancelled: 4,
  };

  // The server applies payment filters before pagination.
  // Search continues to work within the displayed page.

  const visible = bookings
    .filter((entry) =>
      (
        archived ||
        activeFilter === 'all' ||
        (
          activeFilter === 'paid'
            ? entry.quote?.status === 'paid'
            : getBookingGroup(entry) === activeFilter
        )
      ) &&
      [
        entry.reference,
        entry.name,
        entry.phone,
        entry.email,
        entry.address,
        ...entry.items.map((item) => item.title),
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
    .sort((first, second) => {
      const difference =
        priority[getBookingGroup(first)] -
        priority[getBookingGroup(second)];

      return difference ||
        Date.parse(second.created_at) -
        Date.parse(first.created_at);
    });

  return (
    <div className="space-y-5 text-[#293241]">

      {/* HEADER */}

      <section className={panel}>

        <div className="flex flex-wrap justify-between items-start gap-4">

          <div>

            <h2 className="text-xl md:text-2xl font-extrabold flex items-center gap-2">
              <Truck className="w-6 h-6 text-[#008066]" />
              Shipping & Payments
            </h2>

            <p className="text-sm text-gray-600 mt-2">
              Manage payments, deliveries and shipping exceptions.
            </p>

          </div>

          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              className={secondary}
              disabled={busy || loading}
              onClick={() =>
                setShowLocations((previous) => !previous)
              }
            >
              <Settings className="w-4 h-4" />
              Dispatch Settings

              {showLocations ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>

            <button
              type="button"
              className={secondary}
              disabled={busy || loading}
              onClick={() => {
                setError('');
                setShowManualQuote(false);
                void load();
              }}
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  loading ? 'animate-spin' : ''
                }`}
              />
              Refresh
            </button>

          </div>

        </div>

        {/* DISPATCH ORIGIN */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/20 pt-4">

          <div className="flex items-center gap-2">

            <MapPin className="w-5 h-5 text-[#008066]" />

            <div>

              <p className="text-xs text-gray-500 font-semibold">
                Automatic shipping origin
              </p>

              <p className="text-sm font-bold">
                {origin
                  ? `${origin.city}, ${origin.country}`
                  : 'No active Bauchi dispatch location'}
              </p>

            </div>

          </div>

          <span
            className={`border px-3 py-1.5 text-xs font-bold ${
              origin
                ? 'bg-green-100 border-green-400 text-green-800'
                : 'bg-red-50 border-red-300 text-[#C62828]'
            }`}
          >
            {origin
              ? 'Dispatch origin configured'
              : 'Configuration required'}
          </span>

        </div>

        {showLocations && (

          <div className="mt-5 border-t-2 border-black pt-5 space-y-4">

            <h3 className="font-extrabold">
              Dispatch Locations
            </h3>

            <form
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              onSubmit={async (event) => {
                event.preventDefault();

                if (
                  await mutate(
                    {
                      action: 'save_location',
                      ...place,
                    },
                    'Dispatch location added.'
                  )
                ) {
                  setPlace(emptyLocation);
                }
              }}
            >

              <label className="text-xs font-bold">
                Location Label

                <input
                  className={`${input} mt-1`}
                  required
                  maxLength={100}
                  value={place.label}
                  placeholder="Main fulfilment centre"
                  onChange={(event) =>
                    setPlace({
                      ...place,
                      label: event.target.value,
                    })
                  }
                />

              </label>

              <label className="text-xs font-bold">
                City

                <input
                  className={`${input} mt-1`}
                  required
                  maxLength={100}
                  value={place.city}
                  placeholder="Bauchi"
                  onChange={(event) =>
                    setPlace({
                      ...place,
                      city: event.target.value,
                    })
                  }
                />

              </label>

              <label className="text-xs font-bold">
                Country

                <input
                  className={`${input} mt-1`}
                  required
                  maxLength={100}
                  value={place.country}
                  placeholder="Nigeria"
                  onChange={(event) =>
                    setPlace({
                      ...place,
                      country: event.target.value,
                    })
                  }
                />

              </label>

              <button
                type="submit"
                className={`${button} sm:col-span-3 justify-self-start`}
                disabled={busy || loading}
              >
                <Plus className="w-4 h-4" />
                Add Location
              </button>

            </form>

            {locations.map((location) => (

              <div
                key={location.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-black/30 bg-white p-3"
              >

                <div>

                  <p className="text-sm font-bold">
                    {location.label}
                  </p>

                  <p className="text-xs text-gray-600">
                    {location.city}, {location.country}
                  </p>

                </div>

                <button
                  type="button"
                  className={secondary}
                  disabled={busy || loading}
                  onClick={() => {
                    if (
                      location.active &&
                      !window.confirm(
                        'Disable this dispatch location?'
                      )
                    ) {
                      return;
                    }

                    void mutate(
                      {
                        action: 'toggle_location',
                        id: location.id,
                        active: !location.active,
                      },
                      'Dispatch location updated.'
                    );
                  }}
                >
                  {location.active ? 'Disable' : 'Enable'}
                </button>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* NOTIFICATIONS */}

      {error && (

        <div
          role="alert"
          className="flex justify-between items-start gap-3 bg-red-50 border-2 border-[#C62828] p-3 text-sm text-[#C62828]"
        >

          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError('')}
          >
            <X className="w-4 h-4" />
          </button>

        </div>

      )}

      {message && (

        <div
          role="status"
          className="flex justify-between items-start gap-3 bg-green-50 border-2 border-[#008066] p-3 text-sm text-[#008066]"
        >

          <div className="flex gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            {message}
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setMessage('')}
          >
            <X className="w-4 h-4" />
          </button>

        </div>

      )}

      {/* ACTIVE / ARCHIVED VIEW */}

      <div className="flex flex-wrap gap-2">

        <button
          type="button"
          disabled={busy || loading}
          className={archived ? secondary : button}
          onClick={() => changeArchiveView(false)}
        >
          <Package className="w-4 h-4" />
          Active Bookings
        </button>

        <button
          type="button"
          disabled={busy || loading}
          className={archived ? button : secondary}
          onClick={() => changeArchiveView(true)}
        >
          <Archive className="w-4 h-4" />
          Archived Bookings
        </button>

      </div>

      {archived && (

        <div className="border border-black/30 bg-white p-3 text-sm">
          Archived bookings are excluded from active fulfilment.
          Their payment history is retained for reconciliation.
        </div>

      )}

      {/* STATISTICS */}

      {!archived && (

        <div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">

            {summaries.map((summary) => {
              const Icon = summary.icon;

              const countVisible =
                activeFilter === 'all' ||
                activeFilter === summary.id ||
                (
                  activeFilter === 'paid' &&
                  [
                    'dispatch',
                    'completed',
                    'review',
                  ].includes(summary.id)
                );

              return (

                <button
                  key={summary.id}
                  type="button"
                  disabled={busy || loading}
                  onClick={() =>
                    changeFilter(
                      activeFilter === summary.id
                        ? 'all'
                        : summary.id
                    )
                  }
                  className={`text-left border-2 p-4 ${
                    activeFilter === summary.id
                      ? 'border-[#008066] bg-white shadow-[3px_3px_0px_#008066]'
                      : 'border-black bg-[#F4F1EA] shadow-[3px_3px_0px_#000000]'
                  }`}
                >

                  <Icon
                    className="w-5 h-5"
                    style={{ color: summary.color }}
                  />

                  <p className="text-2xl font-extrabold mt-2">
                    {loading || !countVisible
                      ? '—'
                      : summary.count}
                  </p>

                  <p className="text-xs font-bold text-gray-600 mt-1">
                    {summary.title}
                  </p>

                </button>

              );
            })}

          </div>

          <p className="text-xs text-gray-500 mt-3">
            Counts reflect the current page and selected filter.
            Select a category to view matching bookings.
          </p>

        </div>

      )}

      {/* BOOKINGS */}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5 items-start">

        <section className={`${panel} space-y-4`}>

          <h3 className="font-extrabold flex items-center gap-2">

            {archived ? (
              <Archive className="w-5 h-5 text-[#008066]" />
            ) : (
              <Package className="w-5 h-5 text-[#008066]" />
            )}

            {archived
              ? 'Archived Bookings'
              : 'Customer Bookings'}

          </h3>

          <div className="grid grid-cols-2 gap-2">

            {(['cart', 'single'] as const).map((value) => (

              <button
                key={value}
                type="button"
                disabled={busy || loading}
                className={
                  kind === value ? button : secondary
                }
                onClick={() => changeKind(value)}
              >
                {value === 'cart'
                  ? 'Cart Orders'
                  : 'Single Orders'}
              </button>

            ))}

          </div>

          <div className="relative">

            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />

            <input
              className={`${input} pl-9`}
              placeholder="Search customer or reference..."
              aria-label="Search bookings on this page"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          {!archived && (

            <div className="space-y-2">

              <label
                htmlFor="store-payment-filter"
                className="block text-xs font-bold"
              >
                Filter Bookings
              </label>

              <select
                id="store-payment-filter"
                className={input}
                value={activeFilter}
                disabled={busy || loading}
                onChange={(event) =>
                  changeFilter(event.target.value as Filter)
                }
              >

                <option value="paid">
                  Paid Orders
                </option>

                <option value="all">
                  All Bookings
                </option>

                <option value="dispatch">
                  Paid — Awaiting Dispatch
                </option>

                <option value="payment">
                  Awaiting Payment
                </option>

                <option value="review">
                  Requires Review
                </option>

                <option value="completed">
                  Dispatched / Delivered
                </option>

              </select>

              {activeFilter === 'paid' && (

                <p className="text-xs text-[#008066] font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Showing verified paid orders only.
                </p>

              )}

            </div>

          )}

          <div className="space-y-2">

            {loading ? (

              <div className="flex justify-center items-center gap-2 py-10 text-sm text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading orders...
              </div>

            ) : !visible.length ? (

              <div className="border border-dashed border-black/30 text-center py-10 px-3">

                <Package className="w-8 h-8 text-gray-400 mx-auto mb-3" />

                <p className="text-sm font-bold">
                  {!archived && activeFilter === 'paid' && !search.trim()
                    ? 'No verified paid orders yet'
                    : 'No matching bookings'}
                </p>

                {!archived && activeFilter === 'paid' && (

                  <button
                    type="button"
                    className={`${secondary} mt-4`}
                    onClick={() => changeFilter('all')}
                  >
                    View All Bookings
                  </button>

                )}

              </div>

            ) : (

              visible.map((entry) => (

                <button
                  key={entry.id}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setSelected(entry.id);
                    setShowManualQuote(false);
                    setError('');
                    setMessage('');
                  }}
                  className={`w-full text-left border-2 p-3 ${
                    selected === entry.id
                      ? 'border-[#008066] bg-white shadow-[2px_2px_0px_#008066]'
                      : 'border-black/30 bg-white/60 hover:border-black'
                  }`}
                >

                  <div className="flex justify-between items-start gap-2">

                    <div className="min-w-0">

                      <p className="font-extrabold text-sm break-words">
                        {entry.name || 'Customer'}
                      </p>

                      <p className="text-[11px] text-gray-500 break-all mt-1">
                        {entry.reference}
                      </p>

                    </div>

                    <p className="text-sm font-extrabold">

                      {money(
                        entry.quote
                          ? Number(entry.quote.total_minor) / 100
                          : entry.subtotal
                      )}

                    </p>

                  </div>

                  <div className="flex flex-wrap justify-between items-center gap-2 mt-3">

                    <span
                      className={`border px-2 py-1 text-[10px] font-bold ${getStatusClass(entry)}`}
                    >
                      {getBookingLabel(entry)}
                    </span>

                    <span className="text-xs text-gray-600">

                      {entry.items.reduce(
                        (total, item) =>
                          total + Number(item.quantity),
                        0
                      )}{' '}item(s)

                    </span>

                  </div>

                  <p
                    className={`text-xs font-semibold mt-2 ${
                      entry.quote?.status === 'paid'
                        ? 'text-[#008066]'
                        : 'text-gray-600'
                    }`}
                  >
                    Payment: {getPaymentLabel(entry)}
                  </p>

                  <p className="text-[10px] text-gray-500 mt-2">
                    {formatDate(entry.created_at)}
                  </p>

                </button>

              ))

            )}

          </div>

          <div className="flex justify-between items-center gap-2 border-t border-black/20 pt-3">

            <button
              type="button"
              className={secondary}
              disabled={busy || loading || page === 0}
              onClick={() =>
                setPage((previous) => previous - 1)
              }
            >
              Previous
            </button>

            <span className="text-xs font-bold">
              Page {page + 1}
            </span>

            <button
              type="button"
              className={secondary}
              disabled={busy || loading || !hasMore}
              onClick={() =>
                setPage((previous) => previous + 1)
              }
            >
              Next
            </button>

          </div>

        </section>

        {/* BOOKING DETAILS */}

        <section className={`${panel} space-y-5`}>

          {!booking ? (

            <div className="text-center py-14">

              <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />

              <h3 className="font-extrabold">
                Select an Order
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                View merchandise, delivery and payments.
              </p>

            </div>

          ) : (

            <>

              <div className="flex justify-between gap-3">

                <div className="min-w-0">

                  <span
                    className={`inline-block border px-2 py-1 text-xs font-bold ${getStatusClass(booking)}`}
                  >
                    {getBookingLabel(booking)}
                  </span>

                  <h3 className="text-xl font-extrabold mt-3">
                    Order Details
                  </h3>

                  <p className="text-xs text-gray-500 break-all mt-1">
                    {booking.reference}
                  </p>

                </div>

                <button
                  type="button"
                  className={`${secondary} h-fit`}
                  disabled={busy}
                  aria-label="Close details"
                  onClick={() => {
                    setSelected(null);
                    setShowManualQuote(false);
                  }}
                >
                  <X className="w-4 h-4" />
                </button>

              </div>

              {booking.archived_at && (

                <div className="bg-white border border-black p-3 text-sm">

                  <p className="font-bold flex items-center gap-2">
                    <Archive className="w-4 h-4" />
                    Archived Booking
                  </p>

                  <p className="text-xs mt-2 text-gray-600">
                    Archived: {formatDate(booking.archived_at)}
                  </p>

                  <p className="text-xs mt-2 text-gray-600">
                    Retained for historical records and payment reconciliation.
                  </p>

                </div>

              )}

              {/* DELIVERY DETAILS */}

              <div className="bg-white border border-black p-4">

                <h4 className="font-extrabold flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#008066]" />
                  Delivery Details
                </h4>

                <p className="text-sm font-bold">
                  {booking.name}
                </p>

                <p className="text-sm mt-1">
                  {booking.phone}
                </p>

                {booking.email && (

                  <p className="text-sm break-all mt-1">
                    {booking.email}
                  </p>

                )}

                <p className="text-sm whitespace-pre-wrap break-words border-t border-black/10 mt-3 pt-3">
                  {booking.address}
                </p>

              </div>

              {/* MERCHANDISE */}

              <div>

                <h4 className="font-extrabold flex items-center gap-2 mb-3">
                  <Package className="w-4 h-4 text-[#008066]" />
                  Merchandise
                </h4>

                <div className="space-y-2">

                  {booking.items.map((item) => (

                    <div
                      key={item.id}
                      className="flex justify-between items-start gap-3 p-3 bg-white border border-black/30"
                    >

                      <div>

                        <p className="text-sm font-bold">
                          {item.title}
                        </p>

                        <p className="text-xs text-gray-600 mt-1">
                          {item.color} · {item.size} ·
                          Qty {item.quantity}
                        </p>

                        <p className="text-[10px] font-bold uppercase text-gray-500 mt-2">
                          {item.status.replace(/_/g, ' ')}
                        </p>

                      </div>

                      <span className="text-sm font-bold">
                        {money(Number(item.total_price))}
                      </span>

                    </div>

                  ))}

                </div>

              </div>

              {/* PAYMENT SUMMARY */}

              <div className="border-2 border-black bg-white p-4 space-y-3">

                <h4 className="font-extrabold flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#008066]" />
                  Payment Summary
                </h4>

                <div className="flex justify-between gap-3 text-sm">

                  <span className="text-gray-600">
                    Merchandise Subtotal
                  </span>

                  <span className="font-bold">
                    {money(booking.subtotal)}
                  </span>

                </div>

                <div className="flex justify-between gap-3 text-sm">

                  <span className="text-gray-600">
                    Shipping & Handling
                  </span>

                  <span className="font-bold">

                    {booking.quote
                      ? money(
                          Number(booking.quote.shipping_minor) / 100
                        )
                      : 'Not calculated'}

                  </span>

                </div>

                <div className="flex justify-between items-center gap-3 border-t-2 border-black pt-3">

                  <span className="font-extrabold">

                    {booking.quote?.status === 'paid'
                      ? 'Total Paid'
                      : 'Total Payable'}

                  </span>

                  <span className="text-xl font-extrabold text-[#008066]">

                    {booking.quote
                      ? money(
                          Number(booking.quote.total_minor) / 100
                        )
                      : 'Pending'}

                  </span>

                </div>

              </div>

              {/* PAYMENT DETAILS */}

              {booking.quote ? (

                <div
                  className={`border-2 p-4 space-y-3 ${
                    booking.quote.status === 'paid'
                      ? 'border-[#008066] bg-green-50'
                      : 'border-black bg-white'
                  }`}
                >

                  <div className="flex items-center gap-2 font-extrabold">

                    {booking.quote.status === 'paid' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#008066]" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}

                    {getPaymentLabel(booking)}

                  </div>

                  <div className="space-y-2 text-sm">

                    <div className="flex justify-between gap-3">

                      <span className="text-gray-600">
                        Delivery Service
                      </span>

                      <span className="font-semibold text-right">
                        {booking.quote.courier}
                      </span>

                    </div>

                    <div className="flex justify-between gap-3">

                      <span className="text-gray-600">
                        Dispatch Location
                      </span>

                      <span className="font-semibold text-right">
                        {booking.quote.dispatch_label}
                      </span>

                    </div>

                    {booking.quote.delivery_estimate && (

                      <div className="flex justify-between gap-3">

                        <span className="text-gray-600">
                          Estimated Delivery
                        </span>

                        <span className="font-semibold text-right">
                          {booking.quote.delivery_estimate}
                        </span>

                      </div>

                    )}

                    <div className="flex justify-between gap-3">

                      <span className="text-gray-600">
                        Customs Duties
                      </span>

                      <span className="font-semibold">

                        {booking.quote.duties === 'not_applicable'
                          ? 'Not applicable'
                          : booking.quote.duties === 'included'
                            ? 'Included'
                            : 'Not included'}

                      </span>

                    </div>

                    {booking.quote.status === 'quoted' && (

                      <p className="text-xs text-gray-600">
                        Quote expires:{' '}
                        {formatDate(booking.quote.expires_at)}
                      </p>

                    )}

                    {booking.quote.paid_at && (

                      <p className="text-xs font-semibold text-[#008066]">
                        Verified:{' '}
                        {formatDate(booking.quote.paid_at)}
                      </p>

                    )}

                  </div>

                  {(booking.quote.paid_reference ||
                    booking.attempt) && (

                    <div className="border-t border-black/20 pt-3">

                      <p className="text-xs font-bold text-gray-600">
                        Paystack Reference
                      </p>

                      <p className="text-xs font-semibold break-all mt-1">

                        {booking.quote.paid_reference ||
                          booking.attempt?.reference}

                      </p>

                      {booking.attempt && (

                        <>

                          <p className="text-xs text-gray-600 mt-2">

                            Provider status:{' '}

                            {booking.attempt.provider_status ||
                              'Not checked yet'}

                          </p>

                          <button
                            type="button"
                            className={`${secondary} mt-3`}
                            disabled={busy || loading}
                            onClick={() =>
                              void mutate(
                                {
                                  action: 'refresh_payment',
                                  kind: booking.kind,
                                  id: booking.id,
                                },
                                'Payment status checked with Paystack.'
                              )
                            }
                          >
                            <RefreshCw className="w-4 h-4" />
                            Verify with Paystack
                          </button>

                        </>

                      )}

                    </div>

                  )}

                  {booking.quote.customer_note && (

                    <p className="border-t border-black/20 pt-3 text-xs text-gray-600">
                      {booking.quote.customer_note}
                    </p>

                  )}

                  {booking.quote.status === 'paid' &&
                    !booking.archived_at &&
                    !unavailable && (

                      <p className="text-sm font-semibold text-[#008066]">

                        {getBookingGroup(booking) === 'completed'
                          ? 'Payment verified. Merchandise has been dispatched or delivered.'
                          : 'Payment verified. Prepare the merchandise for fulfilment.'}

                      </p>

                    )}

                  {[
                    'payment_pending',
                    'review',
                  ].includes(booking.quote.status) && (

                    <p className="text-xs font-bold text-[#C62828]">
                      Verify the transaction with Paystack.
                      Do not collect another payment while
                      an existing transaction is unresolved.
                    </p>

                  )}

                </div>

              ) : (

                <div className="border border-yellow-400 bg-yellow-50 p-4">

                  <h4 className="font-extrabold flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-700" />
                    Shipping Not Yet Calculated
                  </h4>

                  <p className="text-sm mt-2">
                    Checkout may not have been completed,
                    or this booking requires a separate
                    shipping quotation.
                  </p>

                </div>

              )}

              {/* MANUAL SHIPPING QUOTATION */}

              {canEditQuote && (

                <div className="border-t-2 border-black pt-4">

                  {!showManualQuote ? (

                    <div className="flex justify-between flex-wrap items-center gap-3">

                      <h4 className="text-sm font-extrabold">
                        Shipping Exceptions
                      </h4>

                      <button
                        type="button"
                        className={secondary}
                        disabled={busy || loading}
                        onClick={() =>
                          openManualQuote(booking)
                        }
                      >
                        <Truck className="w-4 h-4" />

                        {booking.quote
                          ? 'Adjust Shipping Quote'
                          : 'Manual Shipping Quote'}

                      </button>

                    </div>

                  ) : (

                    <form
                      className="border-2 border-black bg-white p-4 space-y-4"
                      onSubmit={async (event) => {
                        event.preventDefault();

                        if (
                          !window.confirm(
                            'Confirm shipping cost and verify that no payment has already been received. Publish the quotation?'
                          )
                        ) {
                          return;
                        }

                        if (
                          await mutate(
                            {
                              action: 'save_quote',
                              kind: booking.kind,
                              id: booking.id,
                              ...form,
                            },
                            'Shipping quotation published.'
                          )
                        ) {
                          setShowManualQuote(false);
                        }
                      }}
                    >

                      <div className="flex justify-between gap-3">

                        <h4 className="font-extrabold">
                          Manual Shipping Quote
                        </h4>

                        <button
                          type="button"
                          className={secondary}
                          disabled={busy}
                          onClick={() =>
                            setShowManualQuote(false)
                          }
                        >
                          <X className="w-4 h-4" />
                        </button>

                      </div>

                      <fieldset
                        disabled={
                          busy ||
                          loading ||
                          locked ||
                          unavailable
                        }
                        className="space-y-4"
                      >

                        <label className="block text-xs font-bold">

                          Dispatch Location

                          <select
                            className={`${input} mt-1`}
                            required
                            value={form.dispatch_id}
                            onChange={(event) =>
                              updateField(
                                'dispatch_id',
                                event.target.value
                              )
                            }
                          >

                            <option value="">
                              Select dispatch location
                            </option>

                            {locations
                              .filter(
                                (location) =>
                                  location.active ||
                                  location.id === form.dispatch_id
                              )
                              .map((location) => (

                                <option
                                  key={location.id}
                                  value={location.id}
                                  disabled={!location.active}
                                >

                                  {location.label} —{' '}
                                  {location.city},{' '}
                                  {location.country}

                                </option>

                              ))}

                          </select>

                        </label>

                        <label className="block text-xs font-bold">

                          Delivery Service

                          <input
                            className={`${input} mt-1`}
                            required
                            maxLength={100}
                            value={form.courier}
                            onChange={(event) =>
                              updateField(
                                'courier',
                                event.target.value
                              )
                            }
                          />

                        </label>

                        <div className="grid sm:grid-cols-2 gap-3">

                          <label className="text-xs font-bold">

                            Shipping Fee (₦)

                            <input
                              className={`${input} mt-1`}
                              type="number"
                              required
                              min="0"
                              max="10000000000"
                              step="0.01"
                              value={form.shipping}
                              onChange={(event) =>
                                updateField(
                                  'shipping',
                                  event.target.value
                                )
                              }
                            />

                          </label>

                          <label className="text-xs font-bold">

                            Estimated Delivery

                            <input
                              className={`${input} mt-1`}
                              maxLength={120}
                              placeholder="5–10 business days"
                              value={form.delivery_estimate}
                              onChange={(event) =>
                                updateField(
                                  'delivery_estimate',
                                  event.target.value
                                )
                              }
                            />

                          </label>

                        </div>

                        <label className="block text-xs font-bold">

                          Customs Duties / Import Taxes

                          <select
                            className={`${input} mt-1`}
                            required
                            value={form.duties}
                            onChange={(event) =>
                              updateField(
                                'duties',
                                event.target.value
                              )
                            }
                          >

                            <option value="">
                              Select duties arrangement
                            </option>

                            <option value="not_applicable">
                              Not applicable
                            </option>

                            <option value="included">
                              Included
                            </option>

                            <option value="not_included">
                              Not included
                            </option>

                          </select>

                        </label>

                        <label className="block text-xs font-bold">

                          Customer Note

                          <textarea
                            className={`${input} mt-1`}
                            rows={3}
                            maxLength={500}
                            value={form.customer_note}
                            onChange={(event) =>
                              updateField(
                                'customer_note',
                                event.target.value
                              )
                            }
                          />

                        </label>

                        <div className="flex justify-between gap-3 border-t-2 border-black pt-3">

                          <span className="font-extrabold">
                            Revised Total
                          </span>

                          <span className="text-xl font-extrabold text-[#008066]">

                            {money(
                              booking.subtotal +
                              (
                                Number.isFinite(Number(form.shipping))
                                  ? Number(form.shipping)
                                  : 0
                              )
                            )}

                          </span>

                        </div>

                        <button
                          type="submit"
                          className={`${button} w-full`}
                          disabled={
                            !locations.some(
                              (location) =>
                                location.active &&
                                location.id === form.dispatch_id
                            )
                          }
                        >

                          {busy
                            ? 'Publishing...'
                            : 'Publish Shipping Quote'}

                        </button>

                        <p className="text-xs text-gray-500">
                          Quotations are valid for seven days.
                        </p>

                      </fieldset>

                    </form>

                  )}

                </div>

              )}

              {/* BOOKING CLEANUP */}

              {!booking.archived_at && (

                <div className="border-t-2 border-black pt-4 space-y-3">

                  <h4 className="font-extrabold text-sm">
                    Booking Management
                  </h4>

                  {getDeletionBlockReason(booking) && (

                    <p className="text-xs text-gray-500">

                      {getDeletionBlockReason(booking)}

                      {' '}You can archive this booking instead.

                    </p>

                  )}

                  <div className="flex flex-wrap justify-end gap-2">

                    <button
                      type="button"
                      className={secondary}
                      disabled={busy || loading}
                      onClick={() =>
                        void archiveBooking(booking)
                      }
                    >
                      <Archive className="w-4 h-4" />
                      Archive Booking
                    </button>

                    <button
                      type="button"
                      className={danger}
                      disabled={
                        busy ||
                        loading ||
                        Boolean(
                          getDeletionBlockReason(booking)
                        )
                      }
                      onClick={() =>
                        void deleteBooking(booking)
                      }
                    >
                      <Trash2 className="w-4 h-4" />

                      {booking.kind === 'cart'
                        ? 'Delete Cart Booking'
                        : 'Delete Booking'}

                    </button>

                  </div>

                </div>

              )}

            </>

          )}

        </section>

      </div>

    </div>
  );
}
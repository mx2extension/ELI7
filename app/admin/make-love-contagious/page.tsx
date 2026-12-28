'use client';

import {
  MLCPaymentRegister,
} from '@/components/make-love-contagious/MLCPayment';
import { useAdminPassword, adminPasswordHeader } from '../password-context';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';

import Link from 'next/link';

import {
  ArrowLeft,
  Heart,
  Shirt,
  Search,
  Download,
  RefreshCw,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Package,
  Clock,
  CheckCircle2,
  CreditCard,
  Save,
  X,
  Eye,
  Copy,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from 'lucide-react';

import {
  MLC_COLORS,
  MLC_TEMPLATE_VERSION,
  generateMLCArtwork,
  downloadMLCArtwork,
  getMLCTemplateName,
  type MLCStyle,
} from '@/lib/make-love-contagious';

// ==================================================
// TYPES
// ==================================================

type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'printing'
  | 'ready'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

interface MLCOrder {
  id: string;
  order_reference: string;

  message: string;
  invitation: string;

  artwork_color: string;
  shirt_color: string;
  shirt_size: string;
  quantity: number;

  design_style: MLCStyle;
  include_background: boolean;
  template_version: number;

  customer_name: string;
  email: string;
  phone: string;
  delivery_address: string;
  city: string | null;
  state: string | null;
  country: string;

  unit_price: number;
  delivery_fee: number;
  total_amount: number;
  additional_contribution?: number;
  currency: string;

  payment_reference: string | null;
  payment_status: PaymentStatus;
  order_status: OrderStatus;

  customer_notes: string | null;
  admin_notes: string | null;

  created_at: string;
  updated_at: string;
}

interface OrderEdit {
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  unit_price: number;
  delivery_fee: number;
  admin_notes: string;
}

const PAYMENT_STATUSES: PaymentStatus[] = [
  'pending',
  'paid',
  'failed',
  'refunded',
];

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'printing',
  'ready',
  'dispatched',
  'delivered',
  'cancelled',
];

const initialEdit: OrderEdit = {
  payment_status: 'pending',
  order_status: 'pending',
  unit_price: 0,
  delivery_fee: 0,
  admin_notes: '',
};

const inputClass =
  'w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] px-3 py-3 text-sm outline-none focus:border-[#008066] disabled:bg-gray-100 disabled:opacity-70';

const buttonClass =
  'inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] px-4 py-3 text-sm font-bold shadow-[3px_3px_0px_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed';

const panelClass =
  'bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A]';

// ==================================================
// HELPERS
// ==================================================

function formatMoney(
  value: number,
  currency = 'NGN'
) {
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);
  } catch {
    return `${currency} ${Number(value) || 0}`;
  }
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  return date.toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function colorName(hex: string) {
  return (
    MLC_COLORS.find(
      (colour) =>
        colour.hex.toLowerCase() === hex.toLowerCase()
    )?.name || hex
  );
}

function supportedTemplate(version: number) {
  return (
    version === 1 ||
    version === MLC_TEMPLATE_VERSION
  );
}

function whatsappLink(order: MLCOrder) {
  let phone = order.phone.replace(/\D/g, '');

  if (
    order.country.toLowerCase() === 'nigeria' &&
    phone.startsWith('0')
  ) {
    phone = `234${phone.slice(1)}`;
  }

  const message =
    `Hello ${order.customer_name}, ` +
    `this is ELI7 Foundation regarding your ` +
    `Make Love Contagious T-shirt order ` +
    `(${order.order_reference}).`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const colours: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-700',
    confirmed: 'bg-blue-100 text-blue-800',
    printing: 'bg-purple-100 text-purple-800',
    ready: 'bg-teal-100 text-teal-800',
    dispatched: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <span
      className={`inline-flex items-center border border-[#0A0A0A]/25 px-2 py-1 text-[10px] font-extrabold uppercase ${
        colours[status] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {status}
    </span>
  );
}

function ColourDisplay({
  label,
  colour,
}: {
  label: string;
  colour: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] text-[#293241]/60">
        {label}
      </p>

      <div className="flex items-center gap-2">
        <span
          className="w-5 h-5 shrink-0 border border-[#0A0A0A]"
          style={{ backgroundColor: colour }}
        />

        <span className="text-xs font-bold">
          {colorName(colour)}
        </span>
      </div>
    </div>
  );
}

// ==================================================
// ARTWORK PREVIEW
// ==================================================

function ArtworkPreview({
  order,
}: {
  order: MLCOrder;
}) {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    async function renderArtwork() {
      try {
        if (!supportedTemplate(order.template_version)) {
          throw new Error(
            `Unsupported template version: ${order.template_version}`
          );
        }

        const artwork = await generateMLCArtwork(
          {
            message: order.message,
            invitation: order.invitation,
            artworkColor: order.artwork_color,
            designStyle: order.design_style || 'classic',
            includeBackground:
              order.include_background ?? false,
            templateVersion: order.template_version,
          },
          750
        );

        if (!active || !canvasRef.current) return;

        const canvas = canvasRef.current;

        canvas.width = artwork.width;
        canvas.height = artwork.height;

        const context = canvas.getContext('2d');

        if (!context) {
          throw new Error('Canvas is unavailable.');
        }

        context.drawImage(artwork, 0, 0);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to generate artwork.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void renderArtwork();

    return () => {
      active = false;
    };
  }, [
    order.message,
    order.invitation,
    order.artwork_color,
    order.design_style,
    order.include_background,
    order.template_version,
  ]);

  return (
    <div className="border-2 border-[#0A0A0A] overflow-hidden">
      <div className="flex items-center justify-between gap-2 bg-[#F4F1EA] border-b-2 border-[#0A0A0A] p-3">
        <p className="text-xs font-extrabold">
          {getMLCTemplateName(order.design_style)}
        </p>

        <p className="text-[10px] font-bold text-[#008066]">
          {order.include_background
            ? 'With Background'
            : 'Transparent'}
        </p>
      </div>

      <div
        className="relative min-h-[300px] p-5 flex items-center justify-center"
        style={{ backgroundColor: order.shirt_color }}
      >
        <canvas
          ref={canvasRef}
          width={750}
          height={900}
          className="w-full max-w-[280px] h-auto object-contain"
          aria-label="Customer artwork preview"
        />

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#F4F1EA]/60">
            <Loader2 className="w-6 h-6 animate-spin text-[#008066]" />
          </div>
        )}

        {error && (
          <div className="absolute inset-0 bg-[#FFFFFE] flex flex-col items-center justify-center p-4 gap-3">
            <AlertCircle className="w-6 h-6 text-[#C62828]" />

            <p className="text-xs text-center text-[#C62828]">
              {error}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==================================================
// ADMIN PAGE
// ==================================================

export default function MakeLoveContagiousAdminPage() {
  const apiPassword = useAdminPassword();
  const [orders, setOrders] =
    useState<MLCOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');

  const [paymentFilter, setPaymentFilter] =
    useState('all');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [selectedOrder, setSelectedOrder] =
    useState<MLCOrder | null>(null);

  const [page, setPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const [edit, setEdit] =
    useState<OrderEdit>(initialEdit);

  const modalRef = useRef<HTMLDivElement>(null);

  // ==================================================
  // FETCH ORDERS
  // ==================================================

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/make-love-contagious/admin?page=${page}`,
        {
          cache: 'no-store',
          headers: { 'X-Admin-Password': adminPasswordHeader(apiPassword) },
          credentials: 'same-origin',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'Unable to fetch orders.'
        );
      }

      const receivedOrders: MLCOrder[] =
        Array.isArray(result.orders)
          ? result.orders
          : [];

      setOrders(receivedOrders);

      setTotalOrders(
        Number(result.total ?? receivedOrders.length)
      );

      setPageSize(
        Math.max(1, Number(result.pageSize) || 20)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load orders.'
      );
    } finally {
      setLoading(false);
    }
  }, [page, apiPassword]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  // ==================================================
  // FILTERS AND STATISTICS
  // ==================================================

  const filteredOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase();

    const searchable = [
      order.order_reference,
      order.customer_name,
      order.email,
      order.phone,
      order.message,
      order.invitation,
      order.city,
      order.state,
      getMLCTemplateName(order.design_style),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const matchesSearch =
      !query || searchable.includes(query);

    const matchesPayment =
      paymentFilter === 'all' ||
      order.payment_status === paymentFilter;

    const matchesStatus =
      statusFilter === 'all' ||
      order.order_status === statusFilter;

    return (
      matchesSearch &&
      matchesPayment &&
      matchesStatus
    );
  });

  const pendingCount = orders.filter(
    (order) => order.order_status === 'pending'
  ).length;

  const paidCount = orders.filter(
    (order) => order.payment_status === 'paid'
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.order_status === 'delivered'
  ).length;

  const paidRevenue = orders
    .filter(
      (order) =>
        order.payment_status === 'paid' &&
        order.currency === 'NGN'
    )
    .reduce(
      (total, order) =>
        total + Number(order.total_amount || 0),
      0
    );

  const totalPages = Math.max(
    1,
    Math.ceil(totalOrders / pageSize)
  );

  const estimatedTotal =
    selectedOrder
      ? Number(edit.unit_price) *
          selectedOrder.quantity +
        Number(edit.delivery_fee) +
        Number(selectedOrder.additional_contribution || 0)
      : 0;

  const priceLocked =
    selectedOrder?.payment_status === 'paid' ||
    selectedOrder?.payment_status === 'refunded';

  // ==================================================
  // MODAL
  // ==================================================

  const modalOpen = Boolean(selectedOrder);

  useEffect(() => {
    if (!modalOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement as HTMLElement | null;

    document.body.style.overflow = 'hidden';

    const frame = window.requestAnimationFrame(() => {
      modalRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);

      document.body.style.overflow =
        previousOverflow;

      previousFocus?.focus();
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        !saving &&
        !downloading
      ) {
        setSelectedOrder(null);
        setError('');
        setSuccess('');
      }

      if (
        event.key === 'Tab' &&
        modalRef.current
      ) {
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

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [modalOpen, saving, downloading]);

  function openOrder(order: MLCOrder) {
    setError('');
    setSuccess('');

    setSelectedOrder(order);

    setEdit({
      payment_status: order.payment_status,
      order_status: order.order_status,
      unit_price: Number(order.unit_price) || 0,
      delivery_fee: Number(order.delivery_fee) || 0,
      admin_notes: order.admin_notes || '',
    });
  }

  function closeOrder() {
    if (saving || downloading) return;

    setSelectedOrder(null);
    setError('');
    setSuccess('');
  }

  // ==================================================
  // SAVE ORDER
  // ==================================================

  async function saveOrder() {
    if (!selectedOrder || saving) return;

    setError('');
    setSuccess('');

    if (
      !Number.isFinite(edit.unit_price) ||
      !Number.isFinite(edit.delivery_fee) ||
      edit.unit_price < 0 ||
      edit.delivery_fee < 0
    ) {
      setError('Enter valid pricing amounts.');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        '/api/make-love-contagious/admin',
        {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Password': adminPasswordHeader(apiPassword),
          },
          body: JSON.stringify({
            id: selectedOrder.id,
            ...edit,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'Unable to save order.'
        );
      }

      if (!result.order) {
        throw new Error(
          'The server did not return the updated order.'
        );
      }

      const updatedOrder: MLCOrder =
        result.order;

      setOrders((current) =>
        current.map((order) =>
          order.id === updatedOrder.id
            ? updatedOrder
            : order
        )
      );

      setSelectedOrder(updatedOrder);

      setEdit({
        payment_status: updatedOrder.payment_status,
        order_status: updatedOrder.order_status,
        unit_price: Number(updatedOrder.unit_price) || 0,
        delivery_fee: Number(updatedOrder.delivery_fee) || 0,
        admin_notes: updatedOrder.admin_notes || '',
      });

      setSuccess('Order updated successfully.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save order.'
      );
    } finally {
      setSaving(false);
    }
  }

  // ==================================================
  // DOWNLOAD CUSTOMER ARTWORK
  // ==================================================

  async function downloadArtwork(
    order: MLCOrder,
    background = order.include_background ?? false
  ) {
    if (downloading) return;

    setError('');
    setSuccess('');

    if (!supportedTemplate(order.template_version)) {
      setError(
        `Unsupported artwork template version: ${order.template_version}`
      );
      return;
    }

    if (
      background &&
      ['#FFFFFF', '#F4F1EA'].includes(
        order.artwork_color.toUpperCase()
      )
    ) {
      setError(
        'This artwork colour is unsuitable for the light campaign background. Use the transparent version.'
      );
      return;
    }

    if (
      !background &&
      order.artwork_color.toLowerCase() ===
        order.shirt_color.toLowerCase()
    ) {
      setError(
        'The artwork and shirt colours do not contrast.'
      );
      return;
    }

    setDownloading(true);

    try {
      await downloadMLCArtwork({
        message: order.message,
        invitation: order.invitation,
        artworkColor: order.artwork_color,
        designStyle: order.design_style || 'classic',
        includeBackground: background,
        templateVersion: order.template_version,
      });

      setSuccess('Artwork download generated.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to download artwork.'
      );
    } finally {
      setDownloading(false);
    }
  }

  // ==================================================
  // COPY PRINTING INSTRUCTIONS
  // ==================================================

  async function copyInstructions(order: MLCOrder) {
    const instructions = [
      'ELI7 FOUNDATION',
      'MAKE LOVE CONTAGIOUS',
      '',
      `Order: ${order.order_reference}`,
      `Message: ${order.message}`,
      `Invitation: ${order.invitation}`,
      '',
      `Design style: ${getMLCTemplateName(order.design_style)}`,
      `Background: ${
        order.include_background
          ? 'Official campaign pattern'
          : 'Transparent'
      }`,
      `Artwork colour: ${colorName(order.artwork_color)} (${order.artwork_color})`,
      `T-shirt colour: ${colorName(order.shirt_color)} (${order.shirt_color})`,
      `Size: ${order.shirt_size}`,
      `Quantity: ${order.quantity}`,
      `Template version: ${order.template_version}`,
      'Resolution: 4500 × 5400 pixels',
      'File format: PNG',
      '',
      'Print the personalized artwork on the front.',
      'Use the official campaign QR artwork on the back.',
      'Official QR destination:',
      'https://eli7foundation.org/make-love-contagious',
      '',
      'Preserve the QR code white scanning area.',
      'Test the QR code after printing.',
      '',
      `Customer instructions: ${order.customer_notes || 'None'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(instructions);
      setSuccess('Printing instructions copied.');
      setError('');
    } catch {
      setError('Unable to copy printing instructions.');
    }
  }

  // ==================================================
  // PAGE
  // ==================================================

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7 text-[#293241]">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold hover:text-[#008066]"
        >
          <ArrowLeft className="w-4 h-4" />
          Admin Dashboard
        </Link>

        <button
          type="button"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className={`${buttonClass} bg-[#FFFFFE] text-[#008066]`}
        >
          <RefreshCw
            className={`w-4 h-4 ${
              loading ? 'animate-spin' : ''
            }`}
          />

          Refresh Orders
        </button>
      </div>

      <MLCPaymentRegister
        password={adminPasswordHeader(apiPassword)}
      />

      <section className={`${panelClass} p-5 sm:p-7 space-y-3`}>
        <div className="inline-flex items-center gap-2 bg-[#008066] text-white border-2 border-[#0A0A0A] px-3 py-1.5 text-xs font-bold uppercase">
          <Heart className="w-4 h-4" />
          ELI7 Foundation Campaign
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold font-['Bricolage_Grotesque']">
          Make Love{' '}
          <span className="text-[#008066]">
            Contagious.
          </span>
        </h1>

        <p className="text-sm leading-relaxed text-[#293241]/75">
          Manage personalized T-shirt orders, regenerate
          customer artwork, confirm payments and coordinate
          production and delivery.
        </p>
      </section>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        {[
          {
            label: 'Total Orders',
            value: totalOrders,
            icon: Package,
          },
          {
            label: 'Pending · This Page',
            value: pendingCount,
            icon: Clock,
          },
          {
            label: 'Paid · This Page',
            value: paidCount,
            icon: CreditCard,
          },
          {
            label: 'Delivered · This Page',
            value: deliveredCount,
            icon: CheckCircle2,
          },
          {
            label: 'Paid Value · This Page',
            value: formatMoney(paidRevenue),
            icon: CreditCard,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`${panelClass} p-4 space-y-3`}
            >
              <Icon className="w-5 h-5 text-[#008066]" />

              <p className="text-[10px] font-bold uppercase text-[#293241]/65">
                {stat.label}
              </p>

              <p className="text-xl sm:text-2xl font-extrabold break-words">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* FILTERS */}

      <section className={`${panelClass} p-4 space-y-4`}>
        <h2 className="font-extrabold">
          Find an order
        </h2>

        <div className="grid md:grid-cols-[1.5fr_1fr_1fr] gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-[#293241]/50" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search name, reference, message..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(event) =>
              setPaymentFilter(event.target.value)
            }
            className={inputClass}
          >
            <option value="all">
              All payment statuses
            </option>

            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className={inputClass}
          >
            <option value="all">
              All order statuses
            </option>

            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs text-[#293241]/65">
          Showing {filteredOrders.length} of {orders.length}
          {' '}orders on this page. Search and filters apply
          to the currently loaded page.
        </p>
      </section>

      {/* NOTIFICATIONS */}

      {!selectedOrder && error && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-red-50 border-2 border-[#C62828] p-4 text-sm text-[#C62828]"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {!selectedOrder && success && (
        <div
          role="status"
          className="flex items-start gap-3 bg-green-50 border-2 border-[#008066] p-4 text-sm text-[#008066]"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {success}
        </div>
      )}

      {/* ORDER GRID */}

      {loading ? (
        <div className={`${panelClass} min-h-[300px] flex flex-col items-center justify-center gap-3`}>
          <Loader2 className="w-8 h-8 animate-spin text-[#008066]" />

          <p className="text-sm font-bold">
            Loading orders...
          </p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className={`${panelClass} min-h-[250px] flex flex-col items-center justify-center gap-3 p-5 text-center`}>
          <Shirt className="w-10 h-10 text-[#008066]" />

          <h3 className="text-xl font-extrabold">
            No orders found
          </h3>

          <p className="text-sm text-[#293241]/65">
            New personalized T-shirt orders will appear here.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className={`${panelClass} overflow-hidden flex flex-col`}
            >
              <div
                className="min-h-[190px] p-5 flex flex-col items-center justify-center text-center gap-3 border-b-2 border-[#0A0A0A]"
                style={{
                  backgroundColor:
                    order.include_background
                      ? '#F4F1EA'
                      : order.shirt_color,
                  color: order.artwork_color,
                }}
              >
                <p className="text-xs font-extrabold uppercase tracking-wider">
                  Make Love Contagious.
                </p>

                <p className="text-xl sm:text-2xl font-extrabold leading-tight uppercase break-words max-w-full">
                  {order.message}
                </p>

                <p className="text-xs font-bold break-words">
                  {order.invitation}
                </p>

                <p className="text-[9px] font-bold uppercase">
                  An ELI7 Foundation Initiative
                </p>
              </div>

              <div className="p-4 space-y-4 flex-1 flex flex-col">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={order.payment_status} />
                  <StatusBadge status={order.order_status} />

                  {order.admin_notes?.includes(
                    'DELIVERY ADDRESS REVIEW REQUIRED'
                  ) && (
                    <span className="text-xs font-bold border border-yellow-600 bg-yellow-100 text-yellow-900 px-2 py-1">
                      Contact Customer - Delivery
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-extrabold break-words">
                    {order.customer_name}
                  </h3>

                  <p className="text-[10px] text-[#293241]/60 break-all mt-1">
                    {order.order_reference}
                  </p>
                </div>

                <div className="bg-[#F4F1EA] border border-[#0A0A0A]/20 p-3 space-y-1">
                  <p className="text-[10px] uppercase font-bold text-[#008066]">
                    Selected Design
                  </p>

                  <p className="text-sm font-extrabold">
                    {getMLCTemplateName(order.design_style)}
                  </p>

                  <p className="text-xs text-[#293241]/65">
                    {order.include_background
                      ? 'Official campaign pattern'
                      : 'Transparent background'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <ColourDisplay
                    label="Shirt colour"
                    colour={order.shirt_color}
                  />

                  <ColourDisplay
                    label="Artwork colour"
                    colour={order.artwork_color}
                  />

                  <div>
                    <p className="text-[10px] text-[#293241]/60">
                      Size
                    </p>

                    <p className="text-sm font-bold">
                      {order.shirt_size}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#293241]/60">
                      Quantity
                    </p>

                    <p className="text-sm font-bold">
                      {order.quantity}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#0A0A0A]/15 pt-3">
                  <p className="text-xs text-[#293241]/60">
                    Order value
                  </p>

                  <p className="text-xl font-extrabold text-[#008066]">
                    {formatMoney(
                      order.total_amount,
                      order.currency
                    )}
                  </p>

                  <p className="text-[10px] text-[#293241]/60 mt-2">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openOrder(order)}
                  className={`${buttonClass} bg-[#008066] text-white w-full mt-auto`}
                >
                  <Eye className="w-4 h-4" />
                  View & Manage Order
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* PAGINATION */}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={page <= 1 || loading}
          onClick={() =>
            setPage((current) => Math.max(1, current - 1))
          }
          className={`${buttonClass} bg-[#FFFFFE]`}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <p className="text-xs font-bold">
          Page {page} of {totalPages}
        </p>

        <button
          type="button"
          disabled={page >= totalPages || loading}
          onClick={() =>
            setPage((current) =>
              Math.min(totalPages, current + 1)
            )
          }
          className={`${buttonClass} bg-[#FFFFFE]`}
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* ORDER MANAGEMENT MODAL */}

      {selectedOrder && (
        <div className="fixed inset-0 z-[100] bg-black/60 p-2 sm:p-5 flex items-center justify-center">
          <div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Manage personalized T-shirt order"
            className="w-full max-w-6xl max-h-[94dvh] overflow-y-auto bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[7px_7px_0px_#0A0A0A] outline-none"
          >
            {/* MODAL HEADER */}

            <div className="sticky top-0 z-20 bg-[#FFFFFE] border-b-2 border-[#0A0A0A] p-4 sm:p-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">
                  Manage Order
                </h2>

                <p className="text-xs break-all text-[#293241]/65 mt-1">
                  {selectedOrder.order_reference}
                </p>

                <div className="flex flex-wrap gap-2 mt-2">
                  <StatusBadge
                    status={selectedOrder.payment_status}
                  />

                  <StatusBadge
                    status={selectedOrder.order_status}
                  />
                </div>
              </div>

              <button
                type="button"
                aria-label="Close order"
                disabled={saving || downloading}
                onClick={closeOrder}
                className="p-2 border-2 border-[#0A0A0A] hover:bg-[#F4F1EA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-5 p-4 sm:p-6">

              {/* LEFT COLUMN */}

              <div className="space-y-5">

                {/* ARTWORK */}

                <section className="border-2 border-[#0A0A0A] p-4 space-y-4">
                  <h3 className="flex items-center gap-2 font-extrabold">
                    <Shirt className="w-5 h-5 text-[#008066]" />
                    Customer Artwork
                  </h3>

                  <ArtworkPreview order={selectedOrder} />

                  <p className="text-xs leading-relaxed text-[#293241]/65">
                    No artwork image is stored in the database.
                    The design is regenerated from the saved
                    message, template, colours and background
                    preference.
                  </p>

                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() =>
                      void downloadArtwork(selectedOrder)
                    }
                    className={`${buttonClass} bg-[#008066] text-white w-full`}
                  >
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}

                    {downloading
                      ? 'Generating Artwork...'
                      : 'Download Customer Artwork'}
                  </button>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() =>
                        void downloadArtwork(selectedOrder, true)
                      }
                      className={`${buttonClass} bg-[#F4F1EA]`}
                    >
                      <Download className="w-4 h-4" />
                      With Background
                    </button>

                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() =>
                        void downloadArtwork(selectedOrder, false)
                      }
                      className={`${buttonClass} bg-[#FFFFFE]`}
                    >
                      <Download className="w-4 h-4" />
                      Transparent PNG
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void copyInstructions(selectedOrder)
                    }
                    className={`${buttonClass} bg-[#FFFFFE] text-[#008066] w-full`}
                  >
                    <Copy className="w-4 h-4" />
                    Copy Printing Instructions
                  </button>

                  <p className="text-[11px] text-[#293241]/65">
                    Print-ready PNG · 4500 × 5400 pixels
                  </p>
                </section>

                {/* PRINTING SPECIFICATIONS */}

                <section className="border-2 border-[#0A0A0A] p-4 space-y-4">
                  <h3 className="font-extrabold">
                    Printing Specifications
                  </h3>

                  <div className="space-y-3">
                    {[
                      ['Message', selectedOrder.message],
                      ['Invitation', selectedOrder.invitation],
                      [
                        'Design Style',
                        getMLCTemplateName(
                          selectedOrder.design_style
                        ),
                      ],
                      [
                        'Background',
                        selectedOrder.include_background
                          ? 'Official campaign pattern'
                          : 'Transparent',
                      ],
                      [
                        'Shirt Colour',
                        colorName(selectedOrder.shirt_color),
                      ],
                      [
                        'Artwork Colour',
                        colorName(selectedOrder.artwork_color),
                      ],
                      ['Shirt Size', selectedOrder.shirt_size],
                      ['Quantity', selectedOrder.quantity],
                      [
                        'Template Version',
                        selectedOrder.template_version,
                      ],
                    ].map(([label, value]) => (
                      <div
                        key={String(label)}
                        className="flex items-start justify-between gap-4 border-b border-[#0A0A0A]/10 pb-2"
                      >
                        <p className="text-xs text-[#293241]/65">
                          {label}
                        </p>

                        <p className="text-sm font-bold text-right break-words min-w-0">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {selectedOrder.customer_notes && (
                    <div className="bg-[#F4F1EA] p-3 border border-[#0A0A0A]/20 space-y-2">
                      <p className="text-xs font-extrabold">
                        Customer Instructions
                      </p>

                      <p className="text-sm whitespace-pre-wrap break-words">
                        {selectedOrder.customer_notes}
                      </p>
                    </div>
                  )}

                  <div className="bg-[#008066]/5 border border-[#008066]/30 p-3 space-y-2">
                    <p className="text-xs font-extrabold text-[#008066]">
                      Official Back-Print QR
                    </p>

                    <p className="text-xs leading-relaxed">
                      The universal campaign QR artwork can
                      be downloaded from the public campaign
                      page for printing on the back.
                    </p>

                    <Link
                      href="/make-love-contagious#official-back-print"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-[#008066] underline"
                    >
                      Open Official QR Artwork
                    </Link>
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN */}

              <div className="space-y-5">

                {/* CUSTOMER INFORMATION */}

                <section className="border-2 border-[#0A0A0A] p-4 space-y-4">
                  <h3 className="font-extrabold">
                    Customer Information
                  </h3>

                  <div>
                    <p className="text-xs text-[#293241]/60">
                      Customer name
                    </p>

                    <p className="text-lg font-extrabold break-words">
                      {selectedOrder.customer_name}
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 shrink-0 text-[#008066] mt-1" />

                    <div className="min-w-0">
                      <p className="text-xs text-[#293241]/60">
                        Email
                      </p>

                      <p className="text-sm break-all">
                        {selectedOrder.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 shrink-0 text-[#008066] mt-1" />

                    <div>
                      <p className="text-xs text-[#293241]/60">
                        Phone / WhatsApp
                      </p>

                      <p className="text-sm">
                        {selectedOrder.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 shrink-0 text-[#008066] mt-1" />

                    <div>
                      <p className="text-xs text-[#293241]/60">
                        Delivery address
                      </p>

                      <p className="text-sm whitespace-pre-wrap break-words">
                        {selectedOrder.delivery_address}
                      </p>

                      <p className="text-sm">
                        {[
                          selectedOrder.city,
                          selectedOrder.state,
                          selectedOrder.country,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <a
                      href={whatsappLink(selectedOrder)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${buttonClass} bg-[#008066] text-white`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>

                    <a
                      href={`mailto:${selectedOrder.email}?subject=${encodeURIComponent(
                        `Make Love Contagious Order ${selectedOrder.order_reference}`
                      )}`}
                      className={`${buttonClass} bg-[#FFFFFE]`}
                    >
                      <Mail className="w-4 h-4" />
                      Send Email
                    </a>
                  </div>
                </section>

                {/* PRICING AND PAYMENT */}

                <section className="border-2 border-[#0A0A0A] p-4 space-y-4">
                  <h3 className="flex items-center gap-2 font-extrabold">
                    <CreditCard className="w-5 h-5 text-[#008066]" />
                    Pricing & Payment
                  </h3>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-2 text-xs font-bold">
                      <span>Unit price</span>

                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        disabled={priceLocked || saving}
                        value={edit.unit_price}
                        onChange={(event) =>
                          setEdit((current) => ({
                            ...current,
                            unit_price: Number(
                              event.target.value
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </label>

                    <label className="space-y-2 text-xs font-bold">
                      <span>Delivery fee</span>

                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        disabled={priceLocked || saving}
                        value={edit.delivery_fee}
                        onChange={(event) =>
                          setEdit((current) => ({
                            ...current,
                            delivery_fee: Number(
                              event.target.value
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </label>
                  </div>

                  {priceLocked && (
                    <p className="text-xs text-[#293241]/65">
                      Pricing is locked for paid or refunded orders.
                    </p>
                  )}

                  <div className="bg-[#F4F1EA] border border-[#0A0A0A]/25 p-4 space-y-3">
                    <div className="flex justify-between gap-3 text-sm">
                      <span>
                        Subtotal ({selectedOrder.quantity} items)
                      </span>

                      <strong>
                        {formatMoney(
                          edit.unit_price *
                            selectedOrder.quantity,
                          selectedOrder.currency
                        )}
                      </strong>
                    </div>

                    <div className="flex justify-between gap-3 text-sm">
                      <span>Delivery</span>

                      <strong>
                        {formatMoney(
                          edit.delivery_fee,
                          selectedOrder.currency
                        )}
                      </strong>
                    </div>

                    <div className="flex justify-between gap-3 text-sm">
                      <span>Additional support</span>

                      <strong>
                        {formatMoney(
                          Number(selectedOrder.additional_contribution || 0),
                          selectedOrder.currency
                        )}
                      </strong>
                    </div>

                    <div className="border-t border-[#0A0A0A]/25 pt-3 flex items-center justify-between gap-3">
                      <span className="font-bold">
                        Total
                      </span>

                      <span className="text-xl font-extrabold text-[#008066]">
                        {formatMoney(
                          estimatedTotal,
                          selectedOrder.currency
                        )}
                      </span>
                    </div>
                  </div>

                  <label className="block space-y-2 text-xs font-bold">
                    <span>Payment status</span>

                    <select
                      value={edit.payment_status}
                      disabled={
                        saving ||
                        Boolean(
                          selectedOrder.payment_reference
                            ?.startsWith('ELI7-MLC-')
                        )
                      }
                      onChange={(event) =>
                        setEdit((current) => ({
                          ...current,
                          payment_status:
                            event.target.value as PaymentStatus,
                        }))
                      }
                      className={inputClass}
                    >
                      {PAYMENT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="bg-yellow-50 border border-yellow-400 p-3 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-yellow-700" />

                    <p className="text-xs leading-relaxed text-yellow-900">
                      Independently confirm receipt of payment
                      before marking an order as paid.
                      Changing this status does not collect
                      or refund money automatically.
                    </p>
                  </div>

                  {selectedOrder.payment_reference && (
                    <div>
                      <p className="text-xs text-[#293241]/60">
                        Payment reference
                      </p>

                      <p className="text-sm font-bold break-all">
                        {selectedOrder.payment_reference}
                      </p>
                    </div>
                  )}
                </section>

                {/* PRODUCTION AND DELIVERY */}

                <section className="border-2 border-[#0A0A0A] p-4 space-y-4">
                  <h3 className="flex items-center gap-2 font-extrabold">
                    <Package className="w-5 h-5 text-[#008066]" />
                    Production & Delivery
                  </h3>

                  <label className="block space-y-2 text-xs font-bold">
                    <span>Order status</span>

                    <select
                      value={edit.order_status}
                      disabled={saving}
                      onChange={(event) =>
                        setEdit((current) => ({
                          ...current,
                          order_status:
                            event.target.value as OrderStatus,
                        }))
                      }
                      className={inputClass}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-2 text-xs font-bold">
                    <span>Internal admin notes</span>

                    <textarea
                      rows={4}
                      disabled={saving}
                      value={edit.admin_notes}
                      onChange={(event) =>
                        setEdit((current) => ({
                          ...current,
                          admin_notes: event.target.value,
                        }))
                      }
                      placeholder="Production instructions, payment confirmation, delivery arrangements..."
                      className={inputClass}
                    />
                  </label>

                  <div className="space-y-1 text-xs text-[#293241]/65">
                    <p>
                      Created: {formatDate(selectedOrder.created_at)}
                    </p>

                    <p>
                      Last updated: {formatDate(selectedOrder.updated_at)}
                    </p>
                  </div>
                </section>

                {/* SAVE NOTIFICATIONS */}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 bg-red-50 border border-[#C62828] p-3 text-xs text-[#C62828]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="flex items-start gap-2 bg-green-50 border border-[#008066] p-3 text-xs text-[#008066]"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {success}
                  </div>
                )}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveOrder()}
                  className={`${buttonClass} bg-[#008066] text-white w-full`}
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}

                  {saving
                    ? 'Saving Changes...'
                    : 'Save Order Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
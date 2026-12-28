'use client';

import { useEffect, useState } from 'react';
import type { StoreProduct } from '@/types';

import {
  Plus,
  Trash2,
  Edit2,
  Tag,
  ShoppingBag,
  CheckCircle,
  X,
  Loader2,
  Image as ImageIcon,
  Package,
  QrCode,
  Lock,
  LogOut,
  RefreshCw,
  Truck,
} from 'lucide-react';

import ShippingManager from '@/components/store/ShippingManager';

import MerchandiseManager, {
  type StoreOrder,
  type MerchandiseRelease,
  type MerchandiseItem,
  type ScanLog,
} from '@/components/store/MerchandiseManager';

type Tab =
  | 'products'
  | 'orders'
  | 'shipping'
  | 'releases'
  | 'qr';

const SIZE_OPTIONS = [
  'S', 'M', 'L', 'XL', 'XXL', 'One Size',
];

const COLOR_OPTIONS = [
  { name: 'Green', hex: '#008066' },
  { name: 'Cream', hex: '#F4F1EA' },
  { name: 'Carton Cream', hex: '#C9B79C' },
  { name: 'Black', hex: '#0A0A0A' },
  { name: 'Navy Blue', hex: '#293241' },
  { name: 'Red', hex: '#C62828' },
];

const EMPTY_FORM = {
  title: '',
  category: '',
  price: '',
  description: '',
  imageUrl: '',
};

export default function UnifiedStoreAdminPage() {
  const [activeTab, setActiveTab] =
    useState<Tab>('products');

  const [authenticated, setAuthenticated] =
    useState(false);

  const [checkingSession, setCheckingSession] =
    useState(true);

  const [secret, setSecret] =
    useState('');

  const [signingIn, setSigningIn] =
    useState(false);

  const [products, setProducts] =
    useState<StoreProduct[]>([]);

  const [orders, setOrders] =
    useState<StoreOrder[]>([]);

  const [releases, setReleases] =
    useState<MerchandiseRelease[]>([]);

  const [items, setItems] =
    useState<MerchandiseItem[]>([]);

  const [scans, setScans] =
    useState<ScanLog[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [successMsg, setSuccessMsg] =
    useState('');

  const [errorMsg, setErrorMsg] =
    useState('');

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState(EMPTY_FORM);

  const [selectedSizes, setSelectedSizes] =
    useState<string[]>([
      'S', 'M', 'L', 'XL', 'XXL',
    ]);

  const [selectedColors, setSelectedColors] =
    useState<string[]>([]);

  const [colorImages, setColorImages] =
    useState<Record<string, string>>({});

  const inputClass =
    'w-full border-2 border-black p-3 text-sm bg-[#F4F1EA] text-[#293241] outline-none focus:border-[#008066]';

  const panelClass =
    'bg-[#F4F1EA] border-2 border-black p-5 md:p-6 shadow-[4px_4px_0px_#000000]';

  // --------------------------------------------------
  // CLEAR PRIVATE ADMINISTRATION DATA
  // --------------------------------------------------

  function clearPrivateData() {
    setProducts([]);
    setOrders([]);
    setReleases([]);
    setItems([]);
    setScans([]);
  }

  // --------------------------------------------------
  // FETCH STORE ADMINISTRATION DATA
  // --------------------------------------------------

  async function fetchData() {
    setLoading(true);

    try {
      const response = await fetch(
        '/api/store/admin',
        {
          cache: 'no-store',
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        setAuthenticated(false);

        clearPrivateData();

        throw new Error(
          'Administrator session expired.'
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
          'Unable to load store data.'
        );
      }

      setProducts(result.products || []);
      setOrders(result.orders || []);
      setReleases(result.releases || []);
      setItems(result.items || []);
      setScans(result.scans || []);

    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // CHECK ADMINISTRATOR SESSION
  // --------------------------------------------------

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch(
          '/api/store/admin/session',
          {
            cache: 'no-store',
          }
        );

        const result = await response.json();

        if (response.ok && result.authenticated) {
          setAuthenticated(true);

          await fetchData();
        }

      } catch (error) {
        setErrorMsg(
          error instanceof Error
            ? error.message
            : 'Unable to verify administrator session.'
        );

      } finally {
        setCheckingSession(false);
      }
    }

    checkSession();
  }, []);

  // --------------------------------------------------
  // ADMINISTRATOR SIGN IN
  // --------------------------------------------------

  async function signIn(e: React.FormEvent) {
    e.preventDefault();

    if (signingIn) return;

    setSigningIn(true);
    setErrorMsg('');

    try {
      const response = await fetch(
        '/api/store/admin/session',

        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            secret,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.authenticated) {
        throw new Error(
          result.error ||
          'Administrator access denied.'
        );
      }

      setSecret('');
      setAuthenticated(true);

      await fetchData();

    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to sign in.'
      );

    } finally {
      setSigningIn(false);
    }
  }

  // --------------------------------------------------
  // ADMINISTRATOR SIGN OUT
  // --------------------------------------------------

  async function signOut() {
    try {
      const response = await fetch(
        '/api/store/admin/session',

        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error(
          'Unable to end administrator session.'
        );
      }

      setAuthenticated(false);

      clearPrivateData();

      setSecret('');
      setSuccessMsg('');
      setErrorMsg('');

      cancelEdit();

    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to sign out.'
      );
    }
  }

  // --------------------------------------------------
  // STORE ADMINISTRATION OPERATIONS
  // --------------------------------------------------

  async function mutate(
    body: Record<string, unknown>
  ) {
    setErrorMsg('');
    setSuccessMsg('');

    const response = await fetch(
      '/api/store/admin',

      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify(body),
      }
    );

    const result = await response.json();

    if (response.status === 401) {
      setAuthenticated(false);

      clearPrivateData();

      throw new Error(
        'Administrator session expired.'
      );
    }

    if (!response.ok || !result.success) {
      throw new Error(
        result.error ||
        'Unable to complete operation.'
      );
    }

    setSuccessMsg(
      typeof result.allocated === 'number'
        ? `${result.allocated} merchandise item(s) successfully allocated.`
        : 'Changes saved successfully!'
    );

    await fetchData();
  }

  // --------------------------------------------------
  // UPDATE PRODUCT FORM
  // --------------------------------------------------

  function updateField(
    field: keyof typeof EMPTY_FORM,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,

      [field]: value,
    }));
  }

  // --------------------------------------------------
  // SELECT PRODUCT SIZE
  // --------------------------------------------------

  function toggleSize(value: string) {
    setSelectedSizes((previous) =>
      previous.includes(value)
        ? previous.filter(
            (item) => item !== value
          )
        : [...previous, value]
    );
  }

  // --------------------------------------------------
  // SELECT PRODUCT COLOUR
  // --------------------------------------------------

  function toggleColor(value: string) {
    if (selectedColors.includes(value)) {
      setSelectedColors((previous) =>
        previous.filter(
          (item) => item !== value
        )
      );

      setColorImages((previous) => {
        const updated = { ...previous };

        delete updated[value];

        return updated;
      });

    } else {
      setSelectedColors((previous) => [
        ...previous,
        value,
      ]);

      setColorImages((previous) => ({
        ...previous,

        [value]: previous[value] || '',
      }));
    }

    setErrorMsg('');
  }

  // --------------------------------------------------
  // SET INDIVIDUAL COLOUR IMAGE
  // --------------------------------------------------

  function updateColorImage(
    color: string,
    url: string
  ) {
    setColorImages((previous) => ({
      ...previous,

      [color]: url,
    }));

    setErrorMsg('');
  }

  // --------------------------------------------------
  // RESET PRODUCT FORM
  // --------------------------------------------------

  function cancelEdit() {
    setEditingId(null);

    setForm(EMPTY_FORM);

    setSelectedSizes([
      'S', 'M', 'L', 'XL', 'XXL',
    ]);

    setSelectedColors([]);

    setColorImages({});

    setErrorMsg('');
  }

  // --------------------------------------------------
  // EDIT EXISTING PRODUCT
  // --------------------------------------------------

  function handleEditClick(
    product: StoreProduct
  ) {
    setEditingId(product.id);

    setForm({
      title: product.title,

      category: product.category,

      price: String(product.price),

      description:
        product.description || '',

      imageUrl:
        product.image_url || '',
    });

    setSelectedSizes(
      product.sizes || []
    );

    setSelectedColors(
      product.colors || []
    );

    setColorImages(
      product.color_images || {}
    );

    setSuccessMsg('');
    setErrorMsg('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  // --------------------------------------------------
  // SAVE PRODUCT
  // --------------------------------------------------

  async function handleSaveProduct(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (submitting) return;

    setSuccessMsg('');
    setErrorMsg('');

    const price = Number(form.price);

    if (
      !form.title.trim() ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      setErrorMsg(
        'Please enter a valid product title and price.'
      );

      return;
    }

    if (!selectedSizes.length) {
      setErrorMsg(
        'Please select at least one size.'
      );

      return;
    }

    if (!selectedColors.length) {
      setErrorMsg(
        'Please select at least one colour.'
      );

      return;
    }

    const savedImages: Record<string, string> = {};

    for (const color of selectedColors) {
      try {
        const url = new URL(
          colorImages[color]?.trim()
        );

        if (
          !['https:', 'http:'].includes(
            url.protocol
          )
        ) {
          throw new Error('Invalid URL');
        }

        savedImages[color] =
          url.toString();

      } catch {
        setErrorMsg(
          `Please enter a valid image URL for ${color}.`
        );

        return;
      }
    }

    setSubmitting(true);

    try {
      await mutate({
        action: 'save_product',

        id: editingId,

        product: {
          title: form.title.trim(),

          category: form.category,

          price,

          description:
            form.description.trim(),

          image_url:
            savedImages[selectedColors[0]] ||
            form.imageUrl.trim(),

          sizes: selectedSizes,

          colors: selectedColors,

          color_images: savedImages,
        },
      });

      setSuccessMsg(
        editingId
          ? 'Product updated successfully!'
          : 'Product published successfully!'
      );

      cancelEdit();

    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to save product.'
      );

    } finally {
      setSubmitting(false);
    }
  }

  // --------------------------------------------------
  // PRODUCT AVAILABILITY
  // --------------------------------------------------

  async function toggleAvailability(
    id: string,
    currentStatus: boolean
  ) {
    if (submitting) return;

    setSubmitting(true);

    try {
      await mutate({
        action: 'toggle_product',

        id,

        is_available: !currentStatus,
      });

    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to update availability.'
      );

    } finally {
      setSubmitting(false);
    }
  }

  // --------------------------------------------------
  // DELETE PRODUCT
  // --------------------------------------------------

  async function deleteProduct(id: string) {
    if (submitting) return;

    if (
      !window.confirm(
        'Are you sure you want to delete this product?'
      )
    ) {
      return;
    }

    setSubmitting(true);

    try {
      await mutate({
        action: 'delete_product',

        id,
      });

    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to delete product.'
      );

    } finally {
      setSubmitting(false);
    }
  }

  // --------------------------------------------------
  // CHECKING ADMINISTRATOR ACCESS
  // --------------------------------------------------

  if (checkingSession) {
    return (
      <div className="flex items-center justify-center py-20 gap-3 text-sm font-bold text-[#293241]">

        <Loader2 className="w-5 h-5 animate-spin" />

        Checking Administrator Access...

      </div>
    );
  }

  // --------------------------------------------------
  // ADMINISTRATOR SIGN IN SCREEN
  // --------------------------------------------------

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto py-12 px-4">

        <div className={panelClass}>

          <Lock className="w-9 h-9 text-[#008066] mb-4" />

          <h1 className="text-2xl font-extrabold text-[#293241]">
            Store Administration
          </h1>

          <p className="text-sm text-gray-600 mt-2 mb-6">
            Enter your private administrator access code to
            manage products, customer orders and merchandise.
          </p>

          <form
            onSubmit={signIn}
            className="space-y-4"
          >
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Administrator access code"
              className={inputClass}
              value={secret}

              onChange={(e) =>
                setSecret(e.target.value)
              }
            />

            {errorMsg && (
              <p className="text-xs font-bold text-[#C62828]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full bg-[#008066] text-white border-2 border-black shadow-[3px_3px_0px_#000000] px-5 py-3 font-bold text-sm disabled:opacity-50"
            >
              {signingIn
                ? 'Verifying...'
                : 'Access Dashboard'}
            </button>

          </form>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // ADMIN DASHBOARD SECTIONS
  // --------------------------------------------------

  const tabs = [
    {
      id: 'products' as const,

      title: 'Products',

      count: products.length,

      icon: Tag,
    },

    {
      id: 'orders' as const,

      title: 'Orders',

      count: orders.length,

      icon: ShoppingBag,
    },

    {
      id: 'shipping' as const,

      title: 'Shipping & Payments',

      count: new Set(
        orders.map(
          (order) =>
            (
              order as StoreOrder & {
                cart_order_id?: string | null;
              }
            ).cart_order_id || order.id
        )
      ).size,

      icon: Truck,
    },

    {
      id: 'releases' as const,

      title: 'Releases',

      count: releases.length,

      icon: Package,
    },

    {
      id: 'qr' as const,

      title: 'QR Management',

      count: items.length,

      icon: QrCode,
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap justify-between items-start gap-4">

        <div>

          <span className="bg-[#C62828] text-white text-[10px] font-bold uppercase px-3 py-1 border border-black">
            Unified Control Center
          </span>

          <h1 className="text-3xl font-bold text-[#293241] mt-3">
            Support Store Management
          </h1>

          <p className="text-gray-600 text-sm mt-2">
            Manage your merchandise, customer orders,
            shipping quotations, payments, limited editions
            and QR verification.
          </p>

        </div>

        <div className="flex gap-2">

          <button
            type="button"
            disabled={loading}

            onClick={() =>
              fetchData().catch((error) =>
                setErrorMsg(error.message)
              )
            }

            className="border-2 border-black bg-white p-3"

            title="Refresh Dashboard"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                loading
                  ? 'animate-spin'
                  : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={signOut}

            className="flex items-center gap-2 border-2 border-black bg-white px-3 py-2 text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />

            Lock Store
          </button>

        </div>
      </div>

      {/* DASHBOARD SUMMARY */}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">

        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"

              onClick={() =>
                setActiveTab(tab.id)
              }

              className="text-left border-2 border-black bg-[#F4F1EA] p-4 shadow-[3px_3px_0px_#000000]"
            >

              <Icon className="w-5 h-5 text-[#008066]" />

              <p className="text-2xl font-extrabold text-[#293241] mt-2">
                {tab.count}
              </p>

              <p className="text-xs font-bold text-gray-600">
                {tab.title}
              </p>

            </button>
          );
        })}

      </div>

      {/* NAVIGATION TABS */}

      <div className="flex overflow-x-auto border-b-2 border-black bg-[#F4F1EA]">

        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"

              onClick={() =>
                setActiveTab(tab.id)
              }

              className={`flex shrink-0 items-center gap-2 px-5 py-4 font-bold text-sm border-r-2 border-black ${
                activeTab === tab.id
                  ? 'bg-[#293241] text-white'
                  : 'text-[#293241] hover:bg-white'
              }`}
            >

              <Icon className="w-4 h-4" />

              {tab.title} ({tab.count})

            </button>
          );
        })}

      </div>

      {/* SUCCESS NOTIFICATIONS */}

      {successMsg && (
        <div className="bg-green-100 border-2 border-[#008066] text-[#00664F] p-4 flex justify-between items-center gap-3">

          <div className="flex items-center gap-2 font-semibold text-sm">

            <CheckCircle className="w-5 h-5" />

            {successMsg}

          </div>

          <button
            type="button"
            onClick={() => setSuccessMsg('')}
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      )}

      {/* ERROR NOTIFICATIONS */}

      {errorMsg && (
        <div className="bg-red-100 border-2 border-[#C62828] text-[#C62828] p-4 flex justify-between items-center gap-3">

          <p className="font-semibold text-sm">
            {errorMsg}
          </p>

          <button
            type="button"
            onClick={() => setErrorMsg('')}
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      )}

      {/* ============================================ */}
      {/* PRODUCTS TAB */}
      {/* ============================================ */}

      {activeTab === 'products' && (
        <div className="space-y-8">

          <div className={panelClass}>

            <div className="flex justify-between items-center mb-6 gap-3">

              <h2 className="text-xl font-bold text-[#293241] flex items-center gap-2">

                {editingId ? (
                  <Edit2 className="w-5 h-5 text-[#C62828]" />
                ) : (
                  <Plus className="w-5 h-5 text-[#008066]" />
                )}

                {editingId
                  ? 'Edit Product'
                  : 'List New Item'}

              </h2>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-xs font-bold bg-white px-3 py-2 border border-black flex items-center gap-1"
                >

                  <X className="w-3 h-3" />

                  Cancel Editing

                </button>
              )}

            </div>

            <form
              onSubmit={handleSaveProduct}
              className="space-y-5"
            >

              {/* BASIC PRODUCT INFORMATION */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">

                    Product Title *

                  </label>

                  <input
                    type="text"
                    value={form.title}

                    onChange={(e) =>
                      updateField(
                        'title',
                        e.target.value
                      )
                    }

                    placeholder="e.g. Mission Impact T-Shirt"

                    className={inputClass}

                    required
                  />
                </div>

                {/* DYNAMIC PRODUCT CATEGORY */}

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">

                    Category *

                  </label>

                  <input
                    type="text"
                    list="store-categories"
                    value={form.category}

                    onChange={(e) =>
                      updateField(
                        'category',
                        e.target.value
                      )
                    }

                    placeholder="Select or enter a new category"

                    className={inputClass}

                    maxLength={80}

                    required
                  />

                  <datalist id="store-categories">

                    {Array.from(
                      new Set([
                        't-shirts',
                        'sweatshirts',
                        'face-caps',

                        ...products.map(
                          (product) =>
                            product.category
                        ),
                      ])
                    )
                      .filter(Boolean)
                      .sort()
                      .map((category) => (
                        <option
                          key={category}
                          value={category}
                        />
                      ))}

                  </datalist>

                  <p className="text-[11px] text-gray-500 mt-1">

                    Select an existing category
                    or type a new one.

                  </p>
                </div>

                {/* PRODUCT PRICE */}

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">

                    Price (₦) *

                  </label>

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price}

                    onChange={(e) =>
                      updateField(
                        'price',
                        e.target.value
                      )
                    }

                    placeholder="15000"

                    className={inputClass}

                    required
                  />
                </div>

                {/* DEFAULT PRODUCT IMAGE */}

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">

                    Default Image URL (Fallback)

                  </label>

                  <input
                    type="url"
                    value={form.imageUrl}

                    onChange={(e) =>
                      updateField(
                        'imageUrl',
                        e.target.value
                      )
                    }

                    placeholder="https://..."

                    className={inputClass}
                  />

                  <p className="text-[11px] text-gray-500 mt-1">

                    The first selected colour image automatically
                    becomes the main product image.

                  </p>
                </div>

              </div>

              {/* AVAILABLE SIZES */}

              <div className="border-2 border-black bg-white p-4">

                <h3 className="font-bold text-sm text-[#293241] mb-2">

                  Available Sizes *

                </h3>

                <p className="text-xs text-gray-500 mb-4">

                  Select every size available for this product.
                  For face caps, select One Size.

                </p>

                <div className="flex flex-wrap gap-2">

                  {SIZE_OPTIONS.map((size) => {
                    const selected =
                      selectedSizes.includes(size);

                    return (
                      <button
                        key={size}
                        type="button"

                        onClick={() =>
                          toggleSize(size)
                        }

                        className={`px-5 py-3 border-2 border-black text-sm font-bold ${
                          selected
                            ? 'bg-[#008066] text-white'
                            : 'bg-[#F4F1EA] text-[#293241] hover:bg-gray-200'
                        }`}
                      >

                        {selected ? '✓ ' : ''}

                        {size}

                      </button>
                    );
                  })}

                </div>

                <p className="text-xs text-[#008066] font-semibold mt-3">

                  {selectedSizes.length} size(s) selected

                </p>

              </div>

              {/* AVAILABLE COLOURS */}

              <div className="border-2 border-black bg-white p-4">

                <h3 className="font-bold text-sm text-[#293241] mb-2">

                  Available Colours *

                </h3>

                <p className="text-xs text-gray-500 mb-4">

                  Select the available colours.
                  A separate image URL field will
                  appear for each colour.

                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">

                  {COLOR_OPTIONS.map((color) => {
                    const selected =
                      selectedColors.includes(
                        color.name
                      );

                    return (
                      <button
                        key={color.name}
                        type="button"

                        onClick={() =>
                          toggleColor(color.name)
                        }

                        className={`border-2 p-3 flex flex-col items-center gap-2 ${
                          selected
                            ? 'border-[#008066] bg-[#F4F1EA] shadow-[2px_2px_0px_#008066]'
                            : 'border-black bg-white hover:bg-[#F4F1EA]'
                        }`}
                      >

                        <span
                          className="w-9 h-9 rounded-full border-2 border-black"

                          style={{
                            backgroundColor: color.hex,
                          }}
                        />

                        <span className="text-xs font-bold text-[#293241]">

                          {color.name}

                        </span>

                        {selected && (
                          <span className="text-[10px] font-bold text-[#008066]">

                            SELECTED ✓

                          </span>
                        )}

                      </button>
                    );
                  })}

                </div>

                <p className="text-xs text-[#008066] font-semibold mt-3">

                  {selectedColors.length} colour(s) selected

                </p>

              </div>

              {/* INDIVIDUAL COLOUR IMAGES */}

              {selectedColors.length > 0 && (
                <div className="border-2 border-[#008066] bg-white p-4 space-y-4">

                  <div>

                    <h3 className="font-bold text-sm text-[#293241] flex items-center gap-2">

                      <ImageIcon className="w-4 h-4 text-[#008066]" />

                      Product Images — One Image Per Colour

                    </h3>

                    <p className="text-xs text-gray-500 mt-1">

                      Enter the image link for each colour separately.

                    </p>

                  </div>

                  {selectedColors.map((color) => {
                    const option =
                      COLOR_OPTIONS.find(
                        (item) =>
                          item.name === color
                      );

                    return (
                      <div
                        key={color}
                        className="border-2 border-black/20 p-3 space-y-3"
                      >

                        <div className="flex items-center gap-2">

                          <span
                            className="w-8 h-8 rounded-full border-2 border-black"

                            style={{
                              backgroundColor:
                                option?.hex || '#ffffff',
                            }}
                          />

                          <div>

                            <p className="text-sm font-bold text-[#293241]">

                              {color} Product Image

                            </p>

                            <p className="text-[10px] text-gray-500">

                              Image URL for the {color} version

                            </p>

                          </div>

                        </div>

                        <input
                          type="url"

                          value={
                            colorImages[color] || ''
                          }

                          onChange={(e) =>
                            updateColorImage(
                              color,
                              e.target.value
                            )
                          }

                          placeholder={`Paste ${color} product image URL here`}

                          className={inputClass}

                          required
                        />

                        {colorImages[color]?.trim() && (
                          <div className="flex items-center gap-3">

                            <img
                              src={colorImages[color]}

                              alt={`${color} product preview`}

                              className="w-20 h-20 object-cover border-2 border-black bg-gray-100"

                              onError={(e) => {
                                e.currentTarget.style.display =
                                  'none';
                              }}

                              onLoad={(e) => {
                                e.currentTarget.style.display =
                                  'block';
                              }}
                            />

                            <div className="text-xs">

                              <p className="font-bold text-[#008066]">

                                Image URL entered

                              </p>

                              <p className="text-gray-500">

                                This image will appear when a
                                customer selects {color}.

                              </p>

                            </div>

                          </div>
                        )}

                      </div>
                    );
                  })}

                </div>
              )}

              {/* PRODUCT DESCRIPTION */}

              <div>

                <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">

                  Description

                </label>

                <textarea
                  value={form.description}

                  onChange={(e) =>
                    updateField(
                      'description',
                      e.target.value
                    )
                  }

                  rows={4}

                  placeholder="Brief description about the item..."

                  className={`${inputClass} resize-none`}
                />

              </div>

              {/* PRODUCT FORM ACTIONS */}

              <div className="flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={submitting}

                  className="bg-[#008066] text-white font-bold px-6 py-3 border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#293241] disabled:opacity-50 flex items-center gap-2"
                >

                  {submitting ? (
                    <>

                      <Loader2 className="w-4 h-4 animate-spin" />

                      Saving...

                    </>

                  ) : (
                    <>

                      <CheckCircle className="w-4 h-4" />

                      {editingId
                        ? 'Update Product'
                        : 'Publish Product'}

                    </>
                  )}

                </button>

                {editingId && (
                  <button
                    type="button"

                    onClick={cancelEdit}

                    className="bg-white text-[#293241] font-bold px-6 py-3 border-2 border-black"
                  >

                    Cancel

                  </button>
                )}

              </div>

            </form>
          </div>

          {/* ======================================== */}
          {/* STORE INVENTORY */}
          {/* ======================================== */}

          <div className={panelClass}>

            <h2 className="text-xl font-bold text-[#293241] mb-5 flex items-center gap-2">

              <Tag className="w-5 h-5 text-[#C62828]" />

              Store Inventory

            </h2>

            {loading ? (

              <p className="text-sm text-gray-500 py-4">

                Loading inventory...

              </p>

            ) : products.length === 0 ? (

              <p className="text-sm text-gray-500 py-4">

                No products listed yet.

              </p>

            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-left border-collapse min-w-[800px]">

                  <thead>

                    <tr className="border-b-2 border-black text-xs uppercase bg-[#293241] text-white">

                      <th className="p-3">
                        Product
                      </th>

                      <th className="p-3">
                        Category
                      </th>

                      <th className="p-3">
                        Price
                      </th>

                      <th className="p-3">
                        Options
                      </th>

                      <th className="p-3">
                        Status
                      </th>

                      <th className="p-3 text-center">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {products.map((product) => (
                      <tr
                        key={product.id}

                        className="border-b border-black/20 hover:bg-white/60"
                      >

                        {/* PRODUCT */}

                        <td className="p-3">

                          <div className="flex items-center gap-3">

                            <img
                              src={product.image_url}

                              alt={product.title}

                              className="w-12 h-12 object-cover border border-black"
                            />

                            <span className="font-bold text-sm text-[#293241]">

                              {product.title}

                            </span>

                          </div>

                        </td>

                        {/* CATEGORY */}

                        <td className="p-3 text-sm capitalize">

                          {product.category.replace(
                            /-/g,
                            ' '
                          )}

                        </td>

                        {/* PRICE */}

                        <td className="p-3 text-sm font-bold">

                          ₦{Number(
                            product.price
                          ).toLocaleString('en-NG')}

                        </td>

                        {/* PRODUCT OPTIONS */}

                        <td className="p-3">

                          <p className="text-xs mb-1">

                            Sizes: {(product.sizes || []).join(', ')}

                          </p>

                          <div className="flex flex-wrap gap-2">

                            {(product.colors || []).map(
                              (color) => {

                                const option =
                                  COLOR_OPTIONS.find(
                                    (item) =>
                                      item.name === color
                                  );

                                return (
                                  <div
                                    key={color}

                                    className="flex items-center gap-1"
                                  >

                                    <span
                                      className="w-4 h-4 rounded-full border border-black"

                                      style={{
                                        backgroundColor:
                                          option?.hex ||
                                          '#ffffff',
                                      }}
                                    />

                                    <span className="text-[10px]">

                                      {color}

                                    </span>

                                    {product.color_images?.[color] && (
                                      <CheckCircle className="w-3 h-3 text-[#008066]" />
                                    )}

                                  </div>
                                );
                              }
                            )}

                          </div>

                        </td>

                        {/* AVAILABILITY STATUS */}

                        <td className="p-3">

                          <button
                            type="button"

                            disabled={submitting}

                            onClick={() =>
                              toggleAvailability(
                                product.id,

                                Boolean(
                                  product.is_available
                                )
                              )
                            }

                            className={`px-3 py-1 text-xs font-bold border border-black ${
                              product.is_available
                                ? 'bg-green-200 text-green-900'
                                : 'bg-red-200 text-red-900'
                            }`}
                          >

                            {product.is_available
                              ? 'Active'
                              : 'Hidden'}

                          </button>

                        </td>

                        {/* ACTIONS */}

                        <td className="p-3">

                          <div className="flex justify-center gap-2">

                            <button
                              type="button"

                              onClick={() =>
                                handleEditClick(product)
                              }

                              className="text-[#293241] p-2 bg-white border border-black"

                              title="Edit Product"
                            >

                              <Edit2 className="w-4 h-4" />

                            </button>

                            <button
                              type="button"
                              disabled={submitting}

                              onClick={() =>
                                deleteProduct(product.id)
                              }

                              className="text-[#C62828] p-2 bg-white border border-black"

                              title="Delete Product"
                            >

                              <Trash2 className="w-4 h-4" />

                            </button>

                          </div>

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </div>

        </div>
      )}

      {/* ============================================ */}
      {/* SHIPPING & PAYMENTS */}
      {/* ============================================ */}

      {activeTab === 'shipping' && (
        <ShippingManager
          onSessionExpired={() => {
            setAuthenticated(false);

            clearPrivateData();

            setErrorMsg(
              'Administrator session expired. Please sign in again.'
            );
          }}
        />
      )}

      {/* ============================================ */}
      {/* ORDERS, RELEASES AND QR MANAGEMENT */}
      {/* ============================================ */}

      {activeTab !== 'products' &&
        activeTab !== 'shipping' && (

          <MerchandiseManager
            key={activeTab}

            tab={activeTab}

            products={products}

            orders={orders}

            releases={releases}

            items={items}

            scans={scans}

            refresh={fetchData}

            mutate={mutate}
          />

        )}

    </div>
  );
}
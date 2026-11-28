
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { StoreProduct } from '@/types';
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
} from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface StoreOrder {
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
}

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL', 'One Size'];

const COLOR_OPTIONS = [
  { name: 'Green', hex: '#008066' },
  { name: 'Cream', hex: '#F4F1EA' },
  { name: 'Black', hex: '#0A0A0A' },
  { name: 'Navy Blue', hex: '#293241' },
  { name: 'Red', hex: '#C62828' },
];

const EMPTY_FORM = {
  title: '',
  category: 't-shirts' as StoreProduct['category'],
  price: '',
  description: '',
  imageUrl: '',
};

export default function UnifiedStoreAdminPage() {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');

  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [selectedSizes, setSelectedSizes] = useState<string[]>([
    'S',
    'M',
    'L',
    'XL',
    'XXL',
  ]);

  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [colorImages, setColorImages] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  async function fetchProducts() {
    setLoadingProducts(true);

    const { data, error } = await supabase
      .from('store_products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      setErrorMsg(`Unable to load products: ${error.message}`);
    } else {
      setProducts((data || []) as StoreProduct[]);
    }

    setLoadingProducts(false);
  }

  // Fetch orders directly, without relying on a Supabase table relationship.
  async function fetchOrders() {
    setLoadingOrders(true);

    const { data, error } = await supabase
      .from('store_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
      setErrorMsg(`Unable to load orders: ${error.message}`);
      setOrders([]);
    } else {
      console.log('Orders successfully fetched:', data);
      setOrders((data || []) as StoreOrder[]);
    }

    setLoadingOrders(false);
  }

  function updateField(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function toggleSize(value: string) {
    setSelectedSizes((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  }

  function toggleColor(value: string) {
    const isCurrentlySelected = selectedColors.includes(value);

    if (isCurrentlySelected) {
      setSelectedColors((previous) =>
        previous.filter((item) => item !== value)
      );

      setColorImages((previous) => {
        const updated = { ...previous };
        delete updated[value];
        return updated;
      });
    } else {
      setSelectedColors((previous) => [...previous, value]);

      setColorImages((previous) => ({
        ...previous,
        [value]: previous[value] || '',
      }));
    }

    setErrorMsg('');
  }

  function updateColorImage(color: string, url: string) {
    setColorImages((previous) => ({
      ...previous,
      [color]: url,
    }));

    setErrorMsg('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSelectedSizes(['S', 'M', 'L', 'XL', 'XXL']);
    setSelectedColors([]);
    setColorImages({});
    setErrorMsg('');
  }

  function handleEditClick(product: StoreProduct) {
    setEditingId(product.id);

    setForm({
      title: product.title,
      category: product.category,
      price: String(product.price),
      description: product.description || '',
      imageUrl: product.image_url || '',
    });

    setSelectedSizes(product.sizes || []);
    setSelectedColors(product.colors || []);
    setColorImages(product.color_images || {});

    setSuccessMsg('');
    setErrorMsg('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();

    if (submitting) return;

    setSuccessMsg('');
    setErrorMsg('');

    if (!form.title.trim() || !form.price.trim()) {
      setErrorMsg('Please enter the product title and price.');
      return;
    }

    const parsedPrice = Number(form.price);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Please enter a valid product price.');
      return;
    }

    if (!selectedSizes.length) {
      setErrorMsg('Please select at least one available size.');
      return;
    }

    if (!selectedColors.length) {
      setErrorMsg('Please select at least one available colour.');
      return;
    }

    const missingImages = selectedColors.filter(
      (color) => !colorImages[color]?.trim()
    );

    if (missingImages.length > 0) {
      setErrorMsg(
        `Please add an image URL for: ${missingImages.join(', ')}.`
      );
      return;
    }

    for (const color of selectedColors) {
      try {
        new URL(colorImages[color].trim());
      } catch {
        setErrorMsg(`Please enter a valid image URL for ${color}.`);
        return;
      }
    }

    const firstColorImage = colorImages[selectedColors[0]]?.trim();
    const defaultImage = firstColorImage || form.imageUrl.trim();

    if (!defaultImage) {
      setErrorMsg('Please provide a product image URL.');
      return;
    }

    const savedColorImages: Record<string, string> = {};

    selectedColors.forEach((color) => {
      savedColorImages[color] = colorImages[color].trim();
    });

    const productData = {
      title: form.title.trim(),
      category: form.category,
      price: parsedPrice,
      description: form.description.trim(),
      image_url: defaultImage,
      sizes: selectedSizes,
      colors: selectedColors,
      color_images: savedColorImages,
    };

    setSubmitting(true);

    try {
      let error;

      if (editingId) {
        const result = await supabase
          .from('store_products')
          .update(productData)
          .eq('id', editingId);

        error = result.error;
      } else {
        const result = await supabase
          .from('store_products')
          .insert({
            ...productData,
            is_available: true,
          });

        error = result.error;
      }

      if (error) throw error;

      setSuccessMsg(
        editingId
          ? 'Product updated successfully!'
          : 'Product published successfully!'
      );

      cancelEdit();
      await fetchProducts();
    } catch (error: unknown) {
      console.error('Product save failed:', error);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to save product. Please check your Supabase setup.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleAvailability(id: string, currentStatus: boolean) {
    const { error } = await supabase
      .from('store_products')
      .update({ is_available: !currentStatus })
      .eq('id', id);

    if (error) {
      alert('Failed to update product availability.');
    } else {
      await fetchProducts();
    }
  }

  async function deleteProduct(id: string) {
    const confirmed = confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('store_products')
      .delete()
      .eq('id', id);

    if (error) {
      alert(
        'Failed to delete product. It may already have customer orders attached. ' +
          error.message
      );
    } else {
      await fetchProducts();
    }
  }

  async function updateOrderStatus(id: string, newStatus: string) {
    const { error } = await supabase
      .from('store_orders')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      alert(`Failed to update order status: ${error.message}`);
    } else {
      await fetchOrders();
    }
  }

  const inputClass =
    'w-full border-2 border-black p-3 text-sm bg-[#F4F1EA] text-[#293241] outline-none focus:border-[#008066]';

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* PAGE HEADER */}
      <div>
        <span className="bg-[#C62828] text-white text-[10px] font-bold uppercase px-3 py-1 border border-black">
          Unified Control Center
        </span>

        <h1 className="text-3xl font-bold text-[#293241] mt-3">
          Support Store Management
        </h1>

        <p className="text-gray-600 text-sm mt-2">
          Manage your merchandise, colour images, available variants and
          customer orders.
        </p>
      </div>

      {/* TABS */}
      <div className="flex border-b-2 border-black bg-[#F4F1EA]">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-5 py-4 font-bold text-sm border-r-2 border-black ${
            activeTab === 'products'
              ? 'bg-[#293241] text-white'
              : 'text-[#293241] hover:bg-white'
          }`}
        >
          <Tag className="w-4 h-4" />
          Products ({products.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-5 py-4 font-bold text-sm ${
            activeTab === 'orders'
              ? 'bg-[#293241] text-white'
              : 'text-[#293241] hover:bg-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Orders ({orders.length})
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {successMsg && (
        <div className="bg-green-100 border-2 border-[#008066] text-[#00664F] p-4 flex justify-between items-center gap-3">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CheckCircle className="w-5 h-5" />
            {successMsg}
          </div>

          <button onClick={() => setSuccessMsg('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-100 border-2 border-[#C62828] text-[#C62828] p-4 flex justify-between items-center gap-3">
          <p className="font-semibold text-sm">{errorMsg}</p>

          <button onClick={() => setErrorMsg('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-8">
          {/* ADD / EDIT FORM */}
          <div className="bg-[#F4F1EA] border-2 border-black p-5 md:p-6 shadow-[4px_4px_0px_#000000]">
            <div className="flex justify-between items-center mb-6 gap-3">
              <h2 className="text-xl font-bold text-[#293241] flex items-center gap-2">
                {editingId ? (
                  <Edit2 className="w-5 h-5 text-[#C62828]" />
                ) : (
                  <Plus className="w-5 h-5 text-[#008066]" />
                )}

                {editingId ? 'Edit Product' : 'List New Item'}
              </h2>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-xs font-bold bg-white text-[#293241] px-3 py-2 border border-black flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Cancel Editing
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              {/* BASIC INFORMATION */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                    Product Title *
                  </label>

                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g. Mission Impact T-Shirt"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                    Category *
                  </label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      updateField(
                        'category',
                        e.target.value as StoreProduct['category']
                      )
                    }
                    className={inputClass}
                  >
                    <option value="t-shirts">T-Shirts</option>
                    <option value="sweatshirts">Sweatshirts</option>
                    <option value="face-caps">Face Caps</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                    Price (₦) *
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField('price', e.target.value)}
                    placeholder="15000"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                    Default Image URL (Fallback)
                  </label>

                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => updateField('imageUrl', e.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />

                  <p className="text-[11px] text-gray-500 mt-1">
                    The first selected colour image automatically becomes the
                    main product image. This field is only a fallback.
                  </p>
                </div>
              </div>

              {/* AVAILABLE SIZES */}
              <div className="border-2 border-black bg-white p-4">
                <h3 className="font-bold text-sm text-[#293241] mb-2">
                  Available Sizes *
                </h3>

                <p className="text-xs text-gray-500 mb-4">
                  Select every size available for this product. For face caps,
                  select One Size.
                </p>

                <div className="flex flex-wrap gap-2">
                  {SIZE_OPTIONS.map((s) => {
                    const selected = selectedSizes.includes(s);

                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(s)}
                        className={`px-5 py-3 border-2 border-black text-sm font-bold transition-colors ${
                          selected
                            ? 'bg-[#008066] text-white'
                            : 'bg-[#F4F1EA] text-[#293241] hover:bg-gray-200'
                        }`}
                      >
                        {selected ? '✓ ' : ''}
                        {s}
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
                  Select the colours available for this one product. A
                  separate image URL field will appear for every selected
                  colour.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {COLOR_OPTIONS.map((c) => {
                    const selected = selectedColors.includes(c.name);

                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => toggleColor(c.name)}
                        className={`border-2 p-3 flex flex-col items-center gap-2 transition-all ${
                          selected
                            ? 'border-[#008066] bg-[#F4F1EA] shadow-[2px_2px_0px_#008066]'
                            : 'border-black bg-white hover:bg-[#F4F1EA]'
                        }`}
                      >
                        <span
                          className="w-9 h-9 rounded-full border-2 border-black"
                          style={{ backgroundColor: c.hex }}
                        />

                        <span className="text-xs font-bold text-[#293241]">
                          {c.name}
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

              {/* SEPARATE IMAGE URL FIELD FOR EACH COLOUR */}
              {selectedColors.length > 0 && (
                <div className="border-2 border-[#008066] bg-white p-4 space-y-4">
                  <div>
                    <h3 className="font-bold text-sm text-[#293241] flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[#008066]" />
                      Product Images — One Image Per Colour
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      Enter the image link for each colour separately. For
                      example, paste the Green shirt image link in the Green
                      field and the Black shirt image link in the Black field.
                    </p>
                  </div>

                  {selectedColors.map((color) => {
                    const colorOption = COLOR_OPTIONS.find(
                      (item) => item.name === color
                    );

                    return (
                      <div
                        key={color}
                        className="border-2 border-black/20 p-3 space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-8 h-8 rounded-full border-2 border-black flex-shrink-0"
                            style={{
                              backgroundColor: colorOption?.hex || '#ffffff',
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
                          value={colorImages[color] || ''}
                          onChange={(e) =>
                            updateColorImage(color, e.target.value)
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
                                e.currentTarget.style.display = 'none';
                              }}
                              onLoad={(e) => {
                                e.currentTarget.style.display = 'block';
                              }}
                            />

                            <div className="text-xs">
                              <p className="font-bold text-[#008066]">
                                Image URL entered
                              </p>

                              <p className="text-gray-500">
                                This image will appear when a customer selects
                                {` ${color}.`}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* DESCRIPTION */}
              <div>
                <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={4}
                  placeholder="Brief description about the item..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* SUBMIT */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#008066] text-white font-bold px-6 py-3 border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#293241] transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      {editingId ? 'Update Product' : 'Publish Product'}
                    </>
                  )}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="bg-white text-[#293241] font-bold px-6 py-3 border-2 border-black hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* INVENTORY */}
          <div className="bg-[#F4F1EA] border-2 border-black p-5 md:p-6 shadow-[4px_4px_0px_#000000]">
            <h2 className="text-xl font-bold text-[#293241] mb-5 flex items-center gap-2">
              <Tag className="w-5 h-5 text-[#C62828]" />
              Store Inventory
            </h2>

            {loadingProducts ? (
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
                      <th className="p-3">Product</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Options</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => {
                      const savedImages = product.color_images || {};

                      return (
                        <tr
                          key={product.id}
                          className="border-b border-black/20 hover:bg-white/60"
                        >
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

                          <td className="p-3 text-sm capitalize">
                            {product.category.replace('-', ' ')}
                          </td>

                          <td className="p-3 text-sm font-bold">
                            ₦{Number(product.price).toLocaleString('en-NG')}
                          </td>

                          <td className="p-3">
                            <p className="text-xs mb-1">
                              Sizes: {(product.sizes || []).join(', ')}
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {(product.colors || []).map((c) => {
                                const colorOption = COLOR_OPTIONS.find(
                                  (item) => item.name === c
                                );

                                return (
                                  <div
                                    key={c}
                                    className="flex items-center gap-1"
                                    title={`${c}${
                                      savedImages[c]
                                        ? ' — image added'
                                        : ' — no image'
                                    }`}
                                  >
                                    <span
                                      className="w-4 h-4 rounded-full border border-black"
                                      style={{
                                        backgroundColor:
                                          colorOption?.hex || '#ffffff',
                                      }}
                                    />

                                    <span className="text-[10px]">{c}</span>

                                    {savedImages[c] && (
                                      <CheckCircle className="w-3 h-3 text-[#008066]" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </td>

                          <td className="p-3">
                            <button
                              onClick={() =>
                                toggleAvailability(
                                  product.id,
                                  product.is_available ?? true
                                )
                              }
                              className={`px-3 py-1 text-xs font-bold border border-black ${
                                product.is_available
                                  ? 'bg-green-200 text-green-900'
                                  : 'bg-red-200 text-red-900'
                              }`}
                            >
                              {product.is_available ? 'Active' : 'Hidden'}
                            </button>
                          </td>

                          <td className="p-3">
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => handleEditClick(product)}
                                className="text-[#293241] p-2 bg-white border border-black hover:bg-[#F4F1EA]"
                                title="Edit Product"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => deleteProduct(product.id)}
                                className="text-[#C62828] p-2 bg-white border border-black hover:bg-red-50"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CUSTOMER ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="bg-[#F4F1EA] border-2 border-black p-5 md:p-6 shadow-[4px_4px_0px_#000000]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-xl font-bold text-[#293241] flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#C62828]" />
              Incoming Customer Orders
            </h2>

            <button
              type="button"
              onClick={fetchOrders}
              disabled={loadingOrders}
              className="bg-[#293241] text-white px-4 py-2 text-xs font-bold border-2 border-black disabled:opacity-50"
            >
              {loadingOrders ? 'Refreshing...' : 'Refresh Orders'}
            </button>
          </div>

          {loadingOrders ? (
            <p className="text-sm text-gray-500 py-4">
              Loading customer orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="py-8 text-center">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-gray-400" />
              <p className="text-sm font-bold text-[#293241]">
                No customer orders found.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                If orders exist in Supabase, check the error message above or
                your table's SELECT security policy.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="border-b-2 border-black text-xs uppercase bg-[#293241] text-white">
                    <th className="p-3">Customer</th>
                    <th className="p-3">Item Ordered</th>
                    <th className="p-3">Details</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => {
                    const orderedProduct = products.find(
                      (product) => product.id === order.product_id
                    );

                    return (
                      <tr
                        key={order.id}
                        className="border-b border-black/20 hover:bg-white/60"
                      >
                        <td className="p-3">
                          <p className="font-bold text-sm text-[#293241]">
                            {order.full_name}
                          </p>

                          <p className="text-xs text-gray-600">
                            {order.phone_number}
                          </p>

                          <p className="text-xs text-gray-600">
                            {order.email || 'No email provided'}
                          </p>

                          <p className="text-xs text-gray-600 mt-1 max-w-[220px]">
                            {order.delivery_address}
                          </p>
                        </td>

                        <td className="p-3 text-sm font-bold">
                          {orderedProduct?.title || 'Unknown Item'}
                        </td>

                        <td className="p-3 text-xs">
                          <p>
                            Size: <b>{order.size || 'N/A'}</b>
                          </p>

                          <p>
                            Colour: <b>{order.color || 'N/A'}</b>
                          </p>

                          <p>
                            Quantity: <b>{order.quantity}</b>
                          </p>
                        </td>

                        <td className="p-3 text-sm font-bold">
                          ₦{Number(order.total_price).toLocaleString('en-NG')}
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-2 py-1 text-xs font-bold border border-black capitalize ${
                              order.status === 'completed'
                                ? 'bg-green-200 text-green-900'
                                : order.status === 'cancelled'
                                  ? 'bg-red-200 text-red-900'
                                  : 'bg-yellow-100 text-yellow-900'
                            }`}
                          >
                            {order.status || 'pending'}
                          </span>
                        </td>

                        <td className="p-3">
                          <select
                            value={order.status || 'pending'}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value)
                            }
                            className="border border-black p-2 text-xs bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

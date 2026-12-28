'use client';

import { useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import type { StoreProduct } from '@/types';

const CART_KEY = 'eli7-store-cart-v1';
const EMPTY_SNAPSHOT = '[]';

const MAX_LINES = 20;
const MAX_QUANTITY = 99;

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// --------------------------------------------------
// CART ITEM
// --------------------------------------------------

export interface CartLine {
  key: string;
  product_id: string;
  title: string;
  image_url: string;
  size: string;
  color: string;
  quantity: number;
  unit_price: number;
}

export function cartLineKey(
  productId: string,
  size: string,
  color: string
) {
  return JSON.stringify([productId, size, color]);
}

function safeImage(value: unknown) {
  if (typeof value !== 'string') return '';

  const url = value.trim();

  return /^https?:\/\//i.test(url) ||
    /^\/(?!\/)/.test(url)
    ? url
    : '';
}

// --------------------------------------------------
// VALIDATE STORED CART
// --------------------------------------------------

function readLines(snapshot: string): CartLine[] {
  try {
    const parsed = JSON.parse(snapshot);

    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const valid: CartLine[] = [];

    for (const line of parsed) {
      if (!line || typeof line !== 'object') continue;

      if (
        typeof line.product_id !== 'string' ||
        !UUID.test(line.product_id) ||
        typeof line.title !== 'string' ||
        !line.title.trim() ||
        typeof line.size !== 'string' ||
        !line.size.trim() ||
        line.size.length > 100 ||
        typeof line.color !== 'string' ||
        !line.color.trim() ||
        line.color.length > 100 ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > MAX_QUANTITY ||
        typeof line.unit_price !== 'number' ||
        !Number.isFinite(line.unit_price) ||
        line.unit_price <= 0
      ) {
        continue;
      }

      const key = cartLineKey(
        line.product_id,
        line.size,
        line.color
      );

      if (seen.has(key)) continue;

      seen.add(key);

      valid.push({
        key,
        product_id: line.product_id,
        title: line.title,
        image_url: safeImage(line.image_url),
        size: line.size,
        color: line.color,
        quantity: line.quantity,
        unit_price: line.unit_price,
      });

      if (valid.length >= MAX_LINES) break;
    }

    return valid;

  } catch {
    return [];
  }
}

// --------------------------------------------------
// PERSISTENT CART STORAGE
// --------------------------------------------------

let memorySnapshot = EMPTY_SNAPSHOT;
let useMemory = false;

const listeners = new Set<() => void>();

function getSnapshot() {
  if (typeof window === 'undefined') {
    return EMPTY_SNAPSHOT;
  }

  if (useMemory) return memorySnapshot;

  try {
    return window.localStorage.getItem(CART_KEY)
      || EMPTY_SNAPSHOT;

  } catch {
    useMemory = true;

    return memorySnapshot;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (
      event.key === CART_KEY ||
      event.key === null
    ) {
      listener();
    }
  };

  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(listener);

    window.removeEventListener(
      'storage',
      onStorage
    );
  };
}

function writeLines(lines: CartLine[]) {
  if (typeof window === 'undefined') return;

  memorySnapshot = JSON.stringify(lines);

  if (!useMemory) {
    try {
      window.localStorage.setItem(
        CART_KEY,
        memorySnapshot
      );

    } catch {
      useMemory = true;
    }
  }

  listeners.forEach((listener) => listener());
}

// --------------------------------------------------
// CART HOOK
// --------------------------------------------------

export function useStoreCart() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => EMPTY_SNAPSHOT
  );

  const lines = useMemo(
    () => readLines(snapshot),
    [snapshot]
  );

  return {
    lines,

    count: lines.reduce(
      (sum, line) => sum + line.quantity,
      0
    ),

    estimatedSubtotal: lines.reduce(
      (sum, line) =>
        sum + line.unit_price * line.quantity,
      0
    ),
  };
}

// --------------------------------------------------
// ADD PRODUCT
// --------------------------------------------------

export function addToCart(
  product: StoreProduct,
  size: string,
  color: string,
  quantity = 1
) {
  if (
    !UUID.test(product.id) ||
    !product.is_available ||
    !product.sizes?.includes(size) ||
    !product.colors?.includes(color) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return {
      success: false as const,
      message: 'Select an available size and colour.',
    };
  }

  const price = Number(product.price);

  if (!Number.isFinite(price) || price <= 0) {
    return {
      success: false as const,
      message: 'This product is currently unavailable.',
    };
  }

  const lines = readLines(getSnapshot());

  const key = cartLineKey(
    product.id,
    size,
    color
  );

  const existing = lines.find(
    (line) => line.key === key
  );

  const nextQuantity =
    (existing?.quantity || 0) + quantity;

  if (nextQuantity > MAX_QUANTITY) {
    return {
      success: false as const,
      message: 'A maximum of 99 items per variant can be booked.',
    };
  }

  if (!existing && lines.length >= MAX_LINES) {
    return {
      success: false as const,
      message: 'Your cart has reached its 20-variant limit.',
    };
  }

  const updated: CartLine = {
    key,
    product_id: product.id,
    title: product.title,

    image_url: safeImage(
      product.color_images?.[color] ||
      product.image_url
    ),

    size,
    color,
    quantity: nextQuantity,
    unit_price: price,
  };

  writeLines(
    existing
      ? lines.map((line) =>
          line.key === key ? updated : line
        )

      : [...lines, updated]
  );

  return {
    success: true as const,
    message: 'Added to cart.',
  };
}

// --------------------------------------------------
// UPDATE QUANTITY
// --------------------------------------------------

export function updateCartQuantity(
  key: string,
  quantity: number
) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return;
  }

  writeLines(
    readLines(getSnapshot()).map((line) =>
      line.key === key
        ? { ...line, quantity }
        : line
    )
  );
}

// --------------------------------------------------
// REMOVE PRODUCT
// --------------------------------------------------

export function removeCartLine(key: string) {
  writeLines(
    readLines(getSnapshot()).filter(
      (line) => line.key !== key
    )
  );
}

// --------------------------------------------------
// REMOVE SUCCESSFULLY BOOKED PRODUCTS
// --------------------------------------------------

export function removeBookedItems(
  booked: Pick<CartLine, 'key' | 'quantity'>[]
) {
  const bookedQuantities = new Map(
    booked.map((line) => [
      line.key,
      line.quantity,
    ])
  );

  writeLines(
    readLines(getSnapshot()).flatMap((line) => {
      const quantity =
        line.quantity -
        (bookedQuantities.get(line.key) || 0);

      return quantity > 0
        ? [{ ...line, quantity }]
        : [];
    })
  );
}

// --------------------------------------------------
// CART BUTTON
// --------------------------------------------------

export function CartButton({
  className = '',
}: {
  className?: string;
}) {
  const { count } = useStoreCart();

  return (
    <Link
      href="/store/cart"
      aria-label={`View cart, ${count} items`}
      className={`relative inline-flex shrink-0 items-center justify-center gap-2 px-3 py-2.5 text-xs sm:text-sm font-bold bg-[#F4F1EA] text-[#293241] border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#008066] hover:text-white transition-colors ${className}`}
    >
      <ShoppingCart className="w-4 h-4 shrink-0" />

      Cart

      <span className="min-w-[22px] h-[22px] px-1.5 flex items-center justify-center bg-[#008066] text-white border border-black text-[11px] tabular-nums">
        {count}
      </span>
    </Link>
  );
}
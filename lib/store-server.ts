
import 'server-only';

import { createClient } from '@supabase/supabase-js';

import {
  randomBytes,
  createHash,
  createHmac,
  timingSafeEqual,
} from 'node:crypto';

import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'eli7_store_admin';

export const ORDER_STATUSES = [
  'received',
  'confirmed',
  'processing',
  'ready_for_dispatch',
  'shipped',
  'delivered',
  'cancelled',
] as const;

// --------------------------------------------------
// SUPABASE SERVER CLIENT
// --------------------------------------------------

export function getStoreDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Missing server database configuration.'
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

// --------------------------------------------------
// SECURE COMPARISON
// --------------------------------------------------

export function secureCompare(a: string, b: string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  return (
    first.length === second.length &&
    timingSafeEqual(first, second)
  );
}

// --------------------------------------------------
// CUSTOMER ORDER TRACKING
// --------------------------------------------------

export function hashTrackingSecret(secret: string) {
  return createHash('sha256')
    .update(secret)
    .digest('hex');
}

export function generateTrackingCredentials() {
  const reference =
    'ELI7-' +
    randomBytes(8).toString('hex').toUpperCase();

  const secret = randomBytes(16).toString('hex');

  return {
    reference,
    secret,
    secretHash: hashTrackingSecret(secret),
  };
}

// --------------------------------------------------
// SHARED ADMIN PASSWORD
// --------------------------------------------------

function getAdminSecret() {
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    throw new Error(
      'ADMIN_PASSWORD is not configured in .env.local.'
    );
  }

  return password;
}

export function validateAdminSecret(value: string) {
  return secureCompare(value, getAdminSecret());
}

// --------------------------------------------------
// ADMIN SESSION
// --------------------------------------------------

function signSession(value: string) {
  return createHmac('sha256', getAdminSecret())
    .update(value)
    .digest('hex');
}

export function createAdminSession() {
  const expires = Date.now() + 8 * 60 * 60 * 1000;

  const nonce = randomBytes(16).toString('hex');

  const value = `${expires}.${nonce}`;

  return `${value}.${signSession(value)}`;
}

export async function isStoreAdmin() {
  try {
    const cookieStore = await cookies();

    const session =
      cookieStore.get(ADMIN_COOKIE)?.value;

    if (!session) {
      return false;
    }

    const parts = session.split('.');

    if (parts.length !== 3) {
      return false;
    }

    const [expires, nonce, signature] = parts;

    const expiry = Number(expires);

    if (
      !Number.isFinite(expiry) ||
      expiry <= Date.now()
    ) {
      return false;
    }

    const expectedSignature = signSession(
      `${expires}.${nonce}`
    );

    return secureCompare(
      signature,
      expectedSignature
    );
  } catch {
    return false;
  }
}

// --------------------------------------------------
// WEBSITE URL
// --------------------------------------------------

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://www.eli7foundation.org'
  ).replace(/\/+$/, '');
}

// --------------------------------------------------
// MERCHANDISE QR VERIFICATION URL
// --------------------------------------------------

export function getVerificationUrl(token: string) {
  return `${getSiteUrl()}/verify/${encodeURIComponent(token)}`;
}

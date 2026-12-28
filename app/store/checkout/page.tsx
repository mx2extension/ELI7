'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import {
  ArrowLeft,
  PackageSearch,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

import StorePaymentPanel, {
  readStoreCheckout,
  type CheckoutCredentials,
} from '@/components/store/StorePaymentPanel';

export default function StoreCheckoutPage() {
  const [credentials, setCredentials] =
    useState<CheckoutCredentials | null>(null);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCredentials(readStoreCheckout());
    setReady(true);
  }, []);

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 md:py-12 pb-20 text-[#293241]">

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

        <Link
          href="/store"
          className="inline-flex items-center gap-2 text-sm font-bold hover:text-[#008066]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </Link>

        <Link
          href="/store/track"
          className="inline-flex items-center gap-2 text-sm text-[#008066] font-bold hover:underline"
        >
          <PackageSearch className="w-4 h-4" />
          Track Order
        </Link>

      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold mb-3">
        Checkout
      </h1>

      <p className="text-sm text-gray-600 mb-6">
        Review your order, confirm delivery costs and complete
        your secure payment.
      </p>

      {!ready ? (

        <div className="flex justify-center items-center gap-3 py-12">
          <Loader2 className="w-5 h-5 animate-spin text-[#008066]" />
          Preparing checkout...
        </div>

      ) : credentials ? (

        <>
          <StorePaymentPanel
            reference={credentials.reference}
            secret={credentials.secret}
            initialEmail={credentials.email}
            showCredentials
          />

          <div className="flex flex-wrap gap-3 mt-6">

            <Link
              href="/store/track"
              className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-black bg-[#008066] text-white px-4 py-3 text-sm font-bold shadow-[3px_3px_0px_#000000]"
            >
              <PackageSearch className="w-4 h-4" />
              Track Your Order
            </Link>

            <Link
              href="/store"
              className="flex-1 inline-flex items-center justify-center border-2 border-black bg-[#F4F1EA] px-4 py-3 text-sm font-bold"
            >
              Continue Shopping
            </Link>

          </div>
        </>

      ) : (

        <div className="bg-[#F4F1EA] border-2 border-black p-6 space-y-4 shadow-[4px_4px_0px_#000000]">

          <ShieldCheck className="w-8 h-8 text-[#008066]" />

          <h2 className="text-xl font-extrabold">
            Resume Your Checkout
          </h2>

          <p className="text-sm text-gray-600">
            Your checkout session is not available in this tab.
            Use your saved tracking reference and private code
            to recover your order or verify your payment.
          </p>

          <Link
            href="/store/track"
            className="inline-flex items-center gap-2 bg-[#008066] text-white font-bold px-5 py-3 border-2 border-black"
          >
            <PackageSearch className="w-4 h-4" />
            Retrieve My Order
          </Link>

        </div>

      )}

    </main>
  );
}
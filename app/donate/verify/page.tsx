'use client';

import { useEffect, useState } from 'react';
import {
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function PaystackVerificationPage() {
  const [message, setMessage] = useState(
    'Confirming your donation securely...'
  );

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyPayment() {
      const params = new URLSearchParams(
        window.location.search
      );

      const reference =
        params.get('reference') ||
        params.get('trxref') ||
        '';

      if (!reference) {
        if (active) {
          setFailed(true);

          setMessage(
            'We could not find a payment reference. Please contact ELI7 Foundation if you were charged.'
          );
        }

        return;
      }

      try {
        const response = await fetch(
          '/api/paystack/verify',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ reference }),
          }
        );

        const result = await response.json();

        if (
          !response.ok ||
          !result.success ||
          !result.donation
        ) {
          throw new Error(
            result.error ||
              'We could not confirm this payment.'
          );
        }

        const donation = result.donation;

        // Use the verified Paystack reference,
        // not the numeric transaction ID.
        const paymentReference =
          donation.reference || reference;

        const amount = Number(donation.amount);

        const currency = String(
          donation.currency || ''
        ).toUpperCase();

        if (
          typeof paymentReference !== 'string' ||
          !paymentReference.trim() ||
          paymentReference !== reference ||
          typeof donation.donorName !== 'string' ||
          !Number.isFinite(amount) ||
          amount <= 0 ||
          !/^[A-Z]{3}$/.test(currency) ||
          !donation.completedAt ||
          !Number.isFinite(
            new Date(donation.completedAt).getTime()
          )
        ) {
          throw new Error(
            'Your payment was confirmed, but the donation details could not be prepared. Please contact ELI7 Foundation.'
          );
        }

        if (!active) return;

        sessionStorage.setItem(
          'eli7_successful_donation',
          JSON.stringify({
            donorName: donation.donorName,
            amount,
            currency,
            purpose: donation.purpose,
            reference: paymentReference,
            completedAt: donation.completedAt,
          })
        );

        window.location.replace('/thank-you');

      } catch (error) {
        console.error(
          'Donation verification failed:',
          error
        );

        if (active) {
          setFailed(true);

          setMessage(
            error instanceof Error
              ? error.message
              : 'Payment verification failed. Please contact our support team before trying again.'
          );
        }
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-16 bg-[#F4F1EA] text-[#293241]">
      <div className="w-full max-w-lg border-2 border-[#0A0A0A] p-8 text-center shadow-[6px_6px_0px_#0A0A0A] bg-transparent">

        {failed ? (
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-[#C62828]" />
        ) : (
          <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-[#C62828]" />
        )}

        <h1 className="text-2xl font-extrabold font-['Bricolage_Grotesque'] mb-3">
          {failed
            ? 'Payment Confirmation'
            : 'Verifying Your Donation'}
        </h1>

        <p className="text-sm leading-relaxed font-medium">
          {message}
        </p>

        {failed && (
          <div className="mt-6 space-y-3">

            <p className="text-xs text-[#293241]">
              Please do not make another payment until you have
              checked whether the first transaction was successful.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full inline-flex items-center justify-center bg-[#00897B] text-white px-6 py-3 border-2 border-[#0A0A0A] text-xs font-bold uppercase"
            >
              Retry Verification
            </button>

            <a
              href="/contact"
              className="w-full inline-flex items-center justify-center bg-[#293241] text-white px-6 py-3 border-2 border-[#0A0A0A] text-xs font-bold uppercase"
            >
              Contact Our Team
            </a>

          </div>
        )}

      </div>
    </main>
  );
}
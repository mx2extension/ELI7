'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Download, ArrowRight, Home, CheckCircle2 } from 'lucide-react';

type DonationReceipt = {
  donorName: string;
  amount: number;
  currency: 'NGN' | 'USD' | 'GBP';
  purpose?: string;
  transactionId: string;
  completedAt: string;
};

const currencySymbols: Record<string, string> = {
  NGN: '₦',
  USD: '$',
  GBP: '£',
};

export default function ThankYouPage() {
  const [donation, setDonation] = useState<DonationReceipt | null>(null);
  const [ready, setReady] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('eli7_successful_donation');
      if (saved) {
        const parsed = JSON.parse(saved) as DonationReceipt;
        if (
          parsed &&
          typeof parsed.donorName === 'string' &&
          typeof parsed.amount === 'number' &&
          ['NGN', 'USD', 'GBP'].includes(parsed.currency) &&
          typeof parsed.transactionId === 'string'
        ) {
          setDonation(parsed);
        }
      }
    } catch (error) {
      console.error('Unable to read donation confirmation:', error);
    } finally {
      setReady(true);
    }
  }, []);

  const downloadCertificate = async () => {
    if (!donation) return;

    setDownloading(true);
    try {
      // jsPDF creates a real PDF document; this is not a screenshot of the page.
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const center = pageWidth / 2;
      const donor = donation.donorName.trim() || 'Friend';

      pdf.setFillColor(250, 248, 241);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      pdf.setDrawColor(10, 10, 10);
      pdf.setLineWidth(1.2);
      pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);
      pdf.setDrawColor(198, 40, 40);
      pdf.setLineWidth(0.7);
      pdf.rect(14, 14, pageWidth - 28, pageHeight - 28);

      pdf.setTextColor(198, 40, 40);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.text('ELI7 FOUNDATION', center, 42, { align: 'center' });

      pdf.setTextColor(41, 50, 65);
      pdf.setFontSize(29);
      pdf.text('CERTIFICATE OF APPRECIATION', center, 66, { align: 'center' });

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(13);
      pdf.text('Presented with heartfelt gratitude to', center, 88, { align: 'center' });

      pdf.setTextColor(198, 40, 40);
      pdf.setFont('times', 'bolditalic');
      pdf.setFontSize(28);
      pdf.text(donor, center, 108, { align: 'center', maxWidth: pageWidth - 50 });

      pdf.setTextColor(41, 50, 65);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(12);
      const message =
        'In recognition of your generous donation and for showing that kindness and genuine love have no borders. Your support helps us continue our work and make a meaningful difference.';
      const lines = pdf.splitTextToSize(message, 220);
      pdf.text(lines, center, 127, { align: 'center' });

      const symbol = currencySymbols[donation.currency] || '';
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text(
        `Donation: ${symbol}${donation.amount.toLocaleString()} ${donation.currency}`,
        center,
        153,
        { align: 'center' }
      );

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text(
        `Reference: ${donation.transactionId}`,
        center,
        163,
        { align: 'center' }
      );
      pdf.text(
        `Date: ${new Date(donation.completedAt).toLocaleDateString()}`,
        center,
        170,
        { align: 'center' }
      );

      pdf.setTextColor(0, 137, 123);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('Thank you for extending love beyond borders.', center, 188, {
        align: 'center',
      });

      pdf.setTextColor(41, 50, 65);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text('With love and gratitude, ELI7 Foundation', center, 198, {
        align: 'center',
      });

      const safeName = donor
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase() || 'donor';
      pdf.save(`ELI7-Thank-You-Certificate-${safeName}.pdf`);
    } catch (error) {
      console.error('Certificate download failed:', error);
      alert('We could not create the certificate just now. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (!ready) {
    return (
      <main className="min-h-screen flex items-center justify-center px-5 text-[#293241]">
        <p className="font-semibold">Preparing your thank-you page...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F1EA] px-4 py-12 md:px-8 text-[#293241]">
      <div className="max-w-3xl mx-auto">
        <section className="bg-white border-2 border-[#0A0A0A] p-6 md:p-12 shadow-[7px_7px_0px_#0A0A0A] text-center">
          <div className="w-16 h-16 rounded-full bg-[#00897B]/10 flex items-center justify-center mx-auto mb-5">
            <Heart className="w-8 h-8 text-[#C62828] fill-[#C62828]" />
          </div>

          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#00897B] mb-3">
            ELI7 Foundation
          </p>
          <h1 className="font-['Bricolage_Grotesque'] text-3xl md:text-5xl font-extrabold leading-tight">
            Thank You for Extending Love Beyond Borders
          </h1>
          <p className="text-lg md:text-xl font-semibold mt-4">
            Your kindness means more than you know.
          </p>

          {donation ? (
            <div className="mt-7 inline-flex items-center gap-2 bg-[#00897B]/10 text-[#00695C] px-4 py-2 text-sm font-bold">
              <CheckCircle2 className="w-5 h-5" />
              Your donation has been recorded as successful.
            </div>
          ) : (
            <div className="mt-7 border border-[#C62828]/40 bg-[#C62828]/5 p-4 text-sm leading-relaxed">
              This page does not have a donation confirmation in this browser
              session. If your payment was successful but you cannot see your
              confirmation, please contact our team before making another payment.
            </div>
          )}

          <div className="text-left mt-9 space-y-5 text-sm md:text-base leading-8">
            <p>Dear <strong>{donation?.donorName || 'Friend'}</strong>,</p>
            <p>
              There is something truly beautiful about people coming together
              to make a difference, even when they come from different
              countries, cultures, religions, beliefs and backgrounds.
            </p>
            <p>
              Your decision to support our work reminds us that kindness has
              no borders. Love does not ask where someone comes from, what they
              believe in, or what they look like before reaching out. Sometimes,
              it simply sees a need and chooses to help.
            </p>
            <p>
              We want you to know that we do not take your generosity for
              granted. The fact that you chose to be part of this journey, to
              give, and to stand with people you may never have met means so
              much to us.
            </p>
            <p>
              Your donation is more than a contribution. It is a reminder that
              genuine love still exists, and that together, we can make life a
              little better for someone else.
            </p>
            <p>
              From everyone at ELI7 Foundation, thank you for believing in what
              we do and for being part of this story.
            </p>
            <p className="font-bold pt-2">
              With love and heartfelt gratitude,
              <br />
              ELI7 Foundation
            </p>
          </div>

          {donation && (
            <div className="mt-8 border-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 text-left">
              <h2 className="font-extrabold text-sm uppercase mb-3">
                Your donation
              </h2>
              <div className="flex justify-between gap-4 text-sm py-2 border-b border-black/10">
                <span>Amount</span>
                <strong>
                  {currencySymbols[donation.currency]}
                  {donation.amount.toLocaleString()} {donation.currency}
                </strong>
              </div>
              <div className="flex justify-between gap-4 text-sm py-2 border-b border-black/10">
                <span>Reference</span>
                <strong className="break-all text-right">{donation.transactionId}</strong>
              </div>
              <div className="flex justify-between gap-4 text-sm py-2">
                <span>Date</span>
                <strong>{new Date(donation.completedAt).toLocaleDateString()}</strong>
              </div>
            </div>
          )}

          <div className="mt-9 flex flex-col sm:flex-row justify-center gap-3">
            {donation && (
              <button
                type="button"
                onClick={downloadCertificate}
                disabled={downloading}
                className="inline-flex items-center justify-center gap-2 bg-[#00897B] text-white font-bold px-6 py-4 border-2 border-[#0A0A0A] hover:bg-[#293241] disabled:opacity-60"
              >
                <Download className="w-5 h-5" />
                {downloading ? 'Preparing Certificate...' : 'Download Thank-You Certificate'}
              </button>
            )}
            <Link
              href="/donate"
              className="inline-flex items-center justify-center gap-2 bg-[#C62828] text-white font-bold px-6 py-4 border-2 border-[#0A0A0A] hover:bg-[#293241]"
            >
              Make Another Donation
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] px-6 py-4 font-bold hover:bg-[#F4F1EA]"
            >
              <Home className="w-5 h-5" />
              Return Home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

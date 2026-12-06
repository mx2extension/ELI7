
import type { Metadata } from 'next';
import Link from 'next/link';

import {
  ShieldCheck,
  ShieldAlert,
  Heart,
  ArrowUpRight,
  Package,
} from 'lucide-react';

import { getStoreDatabase } from '@/lib/store-server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Merchandise Verification',
  description:
    'Verify registered limited-edition ELI7 Foundation merchandise.',
  robots: {
    index: false,
    follow: false,
  },
};

interface Props {
  params: Promise<{ token: string }>;
}

export default async function VerificationPage({
  params,
}: Props) {
  const { token } = await params;

  let item = null;
  let release = null;
  let product = null;

  let verificationStatus:
    | 'valid'
    | 'revoked'
    | 'invalid'
    | 'unavailable' = 'invalid';

  try {
    if (/^[a-f0-9]{64}$/i.test(token)) {
      const supabase = getStoreDatabase();

      const { data, error } = await supabase
        .from('merchandise_items')
        .select(`
          id,
          release_id,
          product_id,
          product_title,
          serial_number,
          qr_status,
          size,
          color
        `)
        .eq('qr_token', token.toLowerCase())
        .maybeSingle();

      if (error) throw error;

      item = data;

      if (item) {
        verificationStatus =
          item.qr_status === 'active'
            ? 'valid'
            : item.qr_status === 'revoked'
              ? 'revoked'
              : 'invalid';

        if (verificationStatus === 'valid') {
          const [releaseResult, productResult] =
            await Promise.all([
              supabase
                .from('merchandise_releases')
                .select(
                  'release_name, edition_size, description'
                )
                .eq('id', item.release_id)
                .maybeSingle(),

              supabase
                .from('store_products')
                .select('image_url, color_images')
                .eq('id', item.product_id)
                .maybeSingle(),
            ]);

          if (
            releaseResult.error ||
            productResult.error ||
            !releaseResult.data
          ) {
            throw new Error('Unable to retrieve merchandise.');
          }

          release = releaseResult.data;
          product = productResult.data;
        }

        const { error: scanError } = await supabase
          .from('merchandise_scan_logs')
          .insert({
            merchandise_item_id: item.id,
            verification_result: verificationStatus,
          });

        if (scanError) {
          console.error(
            'Merchandise scan logging failed:',
            scanError.code
          );
        }
      }
    }
  } catch {
    verificationStatus = 'unavailable';
  }

  const isValid = verificationStatus === 'valid';

  const productImage =
    product?.color_images?.[item?.color || ''] ||
    product?.image_url ||
    null;

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 md:py-16 pb-20">
      <div className="text-center mb-8">
        <span className="inline-block bg-[#293241] text-white border border-black text-[10px] font-bold uppercase px-3 py-2">
          ELI7 Foundation
        </span>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#293241] mt-4">
          Merchandise Verification
        </h1>

        <p className="text-sm text-gray-600 mt-3">
          A unique piece. A meaningful purpose.
        </p>
      </div>

      <section className="bg-[#F4F1EA] border-2 border-black shadow-[6px_6px_0px_#000000]">
        <div
          className={`p-6 md:p-8 text-center text-white border-b-2 border-black ${
            isValid
              ? 'bg-[#008066]'
              : 'bg-[#293241]'
          }`}
        >
          {isValid ? (
            <ShieldCheck className="w-14 h-14 mx-auto mb-3" />
          ) : (
            <ShieldAlert className="w-14 h-14 mx-auto mb-3" />
          )}

          <h2 className="text-2xl font-extrabold">
            {isValid
              ? 'Registered Merchandise'
              : verificationStatus === 'revoked'
                ? 'Verification Revoked'
                : verificationStatus === 'unavailable'
                  ? 'Verification Unavailable'
                  : 'Unable to Verify'}
          </h2>

          <p className="text-sm mt-2 opacity-90">
            {isValid
              ? 'This code matches an active merchandise record registered with ELI7 Foundation.'
              : verificationStatus === 'revoked'
                ? 'This verification code is no longer active.'
                : verificationStatus === 'unavailable'
                  ? 'Please try again shortly.'
                  : 'This code does not match an active merchandise record.'}
          </p>
        </div>

        {isValid && item && release ? (
          <div className="p-5 md:p-7 space-y-6">
            {productImage && (
              <div className="border-2 border-black bg-white overflow-hidden">
                <img
                  src={productImage}
                  alt={item.product_title}
                  className="w-full max-h-[380px] object-contain"
                />
              </div>
            )}

            <div>
              <span className="text-xs uppercase font-extrabold text-[#008066]">
                Limited Edition Collection
              </span>

              <h3 className="text-2xl font-extrabold text-[#293241] mt-2">
                {item.product_title}
              </h3>

              <p className="text-sm text-gray-600 mt-1">
                {release.release_name}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="border-2 border-black bg-white p-4">
                <p className="text-[10px] font-bold uppercase text-gray-500">
                  Serial Number
                </p>

                <p className="text-3xl font-mono font-extrabold text-[#293241] mt-2">
                  #{String(item.serial_number).padStart(3, '0')}
                </p>
              </div>

              <div className="border-2 border-black bg-white p-4">
                <p className="text-[10px] font-bold uppercase text-gray-500">
                  Edition Size
                </p>

                <p className="text-3xl font-mono font-extrabold text-[#293241] mt-2">
                  {release.edition_size}
                </p>

                <p className="text-xs text-gray-500">
                  Total pieces in this edition
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm border-b-2 border-black pb-5">
              <div>
                <p className="text-xs text-gray-500">Colour</p>
                <p className="font-bold text-[#293241]">
                  {item.color || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Size</p>
                <p className="font-bold text-[#293241]">
                  {item.size || 'N/A'}
                </p>
              </div>
            </div>

            {release.description && (
              <p className="text-sm text-gray-700 leading-relaxed">
                {release.description}
              </p>
            )}

            <div className="border-2 border-black bg-white p-5">
              <Heart className="w-7 h-7 text-[#C62828] mb-3" />

              <h3 className="text-xl font-extrabold text-[#293241]">
                Wear Your Impact
              </h3>

              <p className="text-sm text-gray-700 leading-relaxed mt-3">
                This merchandise represents more than a piece
                of clothing. It represents a commitment to
                extending love, empowering communities and
                building sustainable futures.
              </p>

              <p className="text-sm text-gray-700 leading-relaxed mt-3">
                Through the support of people like you,
                ELI7 Foundation continues its work across
                education, health, economic empowerment,
                protection and disability inclusion.
              </p>

              <p className="font-bold text-sm text-[#008066] mt-4">
                Thank you for being part of the mission.
              </p>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              Verification confirms that this code matches
              our merchandise registry. A copied QR code alone
              cannot establish the authenticity of a physical item.
              Check that the physical serial number and merchandise
              details match this record.
            </p>
          </div>
        ) : (
          <div className="p-6 text-center">
            <p className="text-sm text-gray-700 leading-relaxed">
              If you purchased this merchandise through our
              official support store, please contact ELI7
              Foundation for assistance.
            </p>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 mt-5 bg-[#293241] text-white px-5 py-3 border-2 border-black font-bold text-sm"
            >
              Contact Our Team
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
        <Link
          href="/store"
          className="flex items-center justify-center gap-2 bg-[#008066] text-white border-2 border-black shadow-[3px_3px_0px_#000000] px-5 py-4 font-bold text-sm"
        >
          <Package className="w-5 h-5" />
          Explore Our Merchandise
        </Link>

        <Link
          href="/about"
          className="flex items-center justify-center gap-2 bg-[#F4F1EA] text-[#293241] border-2 border-black shadow-[3px_3px_0px_#000000] px-5 py-4 font-bold text-sm"
        >
          Learn About Our Mission
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </main>
  );
}

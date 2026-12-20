'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import Link from 'next/link';

import {
  Barcode,
  Camera,
  CircleAlert,
  Clock,
  Loader2,
  ShieldCheck,
  ShieldX,
  UserRound,
  QrCode,
  X,
} from 'lucide-react';

import { supabase } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

type VerificationStatus =
  | 'active'
  | 'suspended'
  | 'revoked'
  | 'inactive'
  | 'expired'
  | 'invalid';

interface VerificationResult {
  status: VerificationStatus;
  member_id: string | null;
  name: string | null;
  role: string | null;
  category: 'board' | 'team' | null;
  area: string | null;
  image: string | null;
  issued_at: string | null;
  expires_at: string | null;
}

interface NativeDetector {
  detect(
    source: HTMLVideoElement
  ): Promise<{ rawValue: string }[]>;
}

type DetectorClass = {
  new(options: {
    formats: string[];
  }): NativeDetector;

  getSupportedFormats?(): Promise<string[]>;
};

// =============================================
// VERIFICATION HELPERS
// =============================================

const formatCode = (value: string) =>
  value.trim().toUpperCase();

const isCode = (value: string) =>
  /^[A-F0-9]{20}$/.test(value);

// Accept either a traditional barcode reference
// or an official ELI7 QR code verification URL.

function extractCredential(value: string): string {
  const raw = value.trim();

  const directCode = formatCode(raw);

  if (isCode(directCode)) {
    return directCode;
  }

  try {
    const url = new URL(raw);

    const allowedOrigins = [
      'https://eli7foundation.org',
      'https://www.eli7foundation.org',
    ];

    if (
      !allowedOrigins.includes(url.origin) ||
      url.pathname.replace(/\/$/, '') !== '/verify/member'
    ) {
      return '';
    }

    const hashParams = new URLSearchParams(
      url.hash.slice(1)
    );

    const code =
      hashParams.get('code') ||
      url.searchParams.get('code');

    if (!code) return '';

    const normalized = formatCode(code);

    return isCode(normalized)
      ? normalized
      : '';
  } catch {
    return '';
  }
}

const invalidResult: VerificationResult = {
  status: 'invalid',
  member_id: null,
  name: null,
  role: null,
  category: null,
  area: null,
  image: null,
  issued_at: null,
  expires_at: null,
};

function dateLabel(
  value: string | null,
  dateOnly = false
) {
  if (!value) return 'Not specified';

  const date = new Date(
    dateOnly
      ? value + 'T00:00:00Z'
      : value
  );

  if (Number.isNaN(date.getTime())) {
    return 'Not specified';
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: dateOnly
      ? 'UTC'
      : 'Africa/Lagos',
  }).format(date);
}

// =============================================
// INVALID CREDENTIAL MESSAGES
// =============================================

const failureCopy: Record<
  Exclude<VerificationStatus, 'active'>,
  {
    title: string;
    message: string;
  }
> = {
  suspended: {
    title: 'Credential suspended',
    message:
      'This card is temporarily invalid. Contact ELI7 Foundation if you need further confirmation.',
  },

  revoked: {
    title: 'Credential revoked',
    message:
      'This card is no longer valid. Do not rely on it as proof of current affiliation.',
  },

  inactive: {
    title: 'Membership inactive',
    message:
      'This card does not confirm current membership of ELI7 Foundation.',
  },

  expired: {
    title: 'Credential expired',
    message:
      'This identification card has expired. A new valid card is required.',
  },

  invalid: {
    title: 'Credential not verified',
    message:
      'No valid record was found for this credential. Check the printed reference. The card may have been replaced or may not be genuine.',
  },
};

// =============================================
// PERSONNEL VERIFICATION PAGE
// =============================================

export default function PersonnelVerificationPage() {
  const [code, setCode] = useState('');

  const [result, setResult] =
    useState<VerificationResult | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  const [cameraError, setCameraError] = useState('');

  const [cameraFormats, setCameraFormats] =
    useState<string[]>([]);

  const [cameraOpen, setCameraOpen] = useState(false);

  const [photoFailed, setPhotoFailed] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  const requestRef = useRef(0);

  const cameraAvailable = cameraFormats.length > 0;

  // =============================================
  // CHECK CAMERA SCANNING SUPPORT
  // =============================================

  useEffect(() => {
    let alive = true;

    const Detector = (
      window as unknown as {
        BarcodeDetector?: DetectorClass;
      }
    ).BarcodeDetector;

    if (
      Detector &&
      typeof navigator.mediaDevices?.getUserMedia === 'function'
    ) {
      if (
        typeof Detector.getSupportedFormats === 'function'
      ) {
        Detector.getSupportedFormats()
          .then(formats => {
            if (!alive) return;

            const availableFormats = [
              'code_128',
              'qr_code',
            ].filter(format =>
              formats.includes(format)
            );

            setCameraFormats(availableFormats);
          })
          .catch(() => {
            if (alive) {
              setCameraFormats([]);
            }
          });
      } else {
        setCameraFormats([
          'code_128',
          'qr_code',
        ]);
      }
    }

    return () => {
      alive = false;
      requestRef.current += 1;
    };
  }, []);

  // =============================================
  // VERIFY PERSONNEL CREDENTIAL
  // =============================================

  const verify = useCallback(async (raw: string) => {
    const normalized = extractCredential(raw);

    const request = ++requestRef.current;

    setResult(null);
    setPhotoFailed(false);
    setError('');

    if (!normalized || !isCode(normalized)) {
      setLoading(false);

      setError(
        'Enter the complete 20-character barcode reference or scan an official ELI7 verification QR code.'
      );

      return;
    }

    setCode(normalized);

    setLoading(true);

    try {
      const { data, error } = await supabase.rpc(
        'verify_team_credential',
        {
          p_code: normalized,
        }
      );

      if (request !== requestRef.current) {
        return;
      }

      if (error) {
        throw error;
      }

      const record = Array.isArray(data)
        ? data[0] as VerificationResult | undefined
        : undefined;

      setResult(record ?? invalidResult);
    } catch {
      if (request === requestRef.current) {
        setError(
          'Verification is temporarily unavailable. Please try again. This does not establish that the card is valid or invalid.'
        );
      }
    } finally {
      if (request === requestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // =============================================
  // AUTOMATIC QR CODE VERIFICATION
  // =============================================

  useEffect(() => {
    function verifyScannedCode() {
      const hashParams = new URLSearchParams(
        window.location.hash.slice(1)
      );

      const queryParams = new URLSearchParams(
        window.location.search
      );

      const scannedCode =
        hashParams.get('code') ||
        queryParams.get('code');

      if (scannedCode) {
        setCameraOpen(false);

        void verify(scannedCode);
      }
    }

    verifyScannedCode();

    window.addEventListener(
      'hashchange',
      verifyScannedCode
    );

    return () => {
      window.removeEventListener(
        'hashchange',
        verifyScannedCode
      );
    };
  }, [verify]);

  // =============================================
  // MANUAL VERIFICATION
  // =============================================

  function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setCameraOpen(false);

    void verify(code);
  }

  // =============================================
  // BARCODE AND QR CODE CAMERA SCANNER
  // =============================================

  useEffect(() => {
    if (!cameraOpen || cameraFormats.length === 0) {
      return;
    }

    let stopped = false;

    let stream: MediaStream | undefined;

    let timer:
      | ReturnType<typeof setTimeout>
      | undefined;

    async function begin() {
      try {
        const Detector = (
          window as unknown as {
            BarcodeDetector?: DetectorClass;
          }
        ).BarcodeDetector;

        if (!Detector) {
          throw new Error(
            'Camera barcode scanning is unavailable in this browser.'
          );
        }

        const detector = new Detector({
          formats: cameraFormats,
        });

        stream =
          await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: {
                ideal: 'environment',
              },
            },
            audio: false,
          });

        if (stopped) {
          stream
            .getTracks()
            .forEach(track => track.stop());

          return;
        }

        const video = videoRef.current;

        if (!video) {
          throw new Error(
            'Could not initialize camera.'
          );
        }

        video.srcObject = stream;

        await video.play();

        async function scan() {
          if (stopped || !video) return;

          try {
            if (video.readyState >= 2) {
              const found =
                await detector.detect(video);

              if (stopped) return;

              const match = found
                .map(item =>
                  extractCredential(item.rawValue)
                )
                .find(isCode);

              if (match) {
                setCameraOpen(false);

                void verify(match);

                return;
              }
            }
          } catch {
            if (!stopped) {
              setCameraError(
                'Camera could not read the code. Enter the printed reference instead.'
              );

              setCameraOpen(false);
            }

            return;
          }

          if (!stopped) {
            timer = setTimeout(() => {
              void scan();
            }, 180);
          }
        }

        void scan();
      } catch {
        if (!stopped) {
          setCameraError(
            'Camera scanning is unavailable or permission was declined. Scan the QR code using your regular phone camera or enter the printed reference.'
          );

          setCameraOpen(false);
        }
      }
    }

    void begin();

    return () => {
      stopped = true;

      if (timer) {
        clearTimeout(timer);
      }

      stream
        ?.getTracks()
        .forEach(track => track.stop());
    };
  }, [cameraOpen, cameraFormats, verify]);

  return (
    <main className="min-h-screen bg-transparent px-5 pb-20 pt-12 text-[#293241] sm:pt-20">

      <div className="mx-auto max-w-3xl space-y-6">

        {/* VERIFICATION HEADER */}

        <header className="border-2 border-[#0A0A0A] bg-[#008066] p-6 text-white shadow-[6px_6px_0px_#0A0A0A] sm:p-9">

          <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider">
            <ShieldCheck size={24} />

            ELI7 Foundation
          </div>

          <h1 className="mt-5 font-['Bricolage_Grotesque'] text-3xl font-extrabold sm:text-4xl">

            Personnel Verification

          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">

            Confirm whether an official ELI7 Foundation
            identification card is currently valid.

          </p>

        </header>

        {/* SCANNING INFORMATION */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="flex items-start gap-3 border-2 border-[#0A0A0A] bg-[#FFFFFE] p-4 shadow-[3px_3px_0px_#0A0A0A]">

            <Barcode
              size={24}
              className="shrink-0 text-[#293241]"
            />

            <div>

              <h2 className="text-sm font-extrabold">
                Barcode verification
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-[#293241]/70">
                Scan the traditional barcode or enter
                its printed reference below.
              </p>

            </div>

          </div>

          <div className="flex items-start gap-3 border-2 border-[#0A0A0A] bg-[#FFFFFE] p-4 shadow-[3px_3px_0px_#0A0A0A]">

            <QrCode
              size={24}
              className="shrink-0 text-[#008066]"
            />

            <div>

              <h2 className="text-sm font-extrabold">
                QR code verification
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-[#293241]/70">
                Scan using your smartphone camera
                to open this official verification page.
              </p>

            </div>

          </div>

        </div>

        {/* VERIFICATION FORM */}

        <section className="space-y-5 border-2 border-[#0A0A0A] bg-[#FFFFFE] p-5 shadow-[5px_5px_0px_#0A0A0A] sm:p-8">

          <form
            className="space-y-3"
            onSubmit={submit}
          >

            <label
              htmlFor="code"
              className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide"
            >
              <Barcode size={19} />

              Credential reference

            </label>

            <input
              id="code"
              type="text"
              value={code}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="Enter the 20-character code"
              onChange={e => {
                requestRef.current += 1;

                setLoading(false);
                setCode(e.target.value);
                setResult(null);
                setError('');
              }}
              className="w-full border-2 border-[#293241] bg-white px-4 py-4 font-mono text-base tracking-wider outline-none focus:border-[#00897B] focus:ring-2 focus:ring-[#00897B]/20"
              aria-describedby="code-help"
            />

            <p
              id="code-help"
              className="text-sm leading-relaxed text-[#293241]/75"
            >
              Enter the reference printed below the barcode,
              or paste an official ELI7 verification link.
              The permanent personnel ID is not the
              barcode reference.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">

              <button
                type="submit"
                disabled={loading || !code.trim()}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#008066] px-5 py-3 font-bold text-white shadow-[3px_3px_0px_#0A0A0A] hover:bg-[#006C57] disabled:opacity-50"
              >

                {loading ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <ShieldCheck size={18} />
                )}

                {loading
                  ? 'Verifying…'
                  : 'Verify card'}

              </button>

              {cameraAvailable && (
                <button
                  type="button"
                  onClick={() => {
                    setCameraError('');

                    setCameraOpen(v => !v);
                  }}
                  className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-white px-4 py-3 text-sm font-bold hover:bg-[#F4F1EA]"
                >

                  <Camera size={18} />

                  {cameraOpen
                    ? 'Close camera'
                    : 'Scan code'}

                </button>
              )}

            </div>

          </form>

          {/* LIVE CAMERA */}

          {cameraOpen && (
            <div className="space-y-3 border-2 border-[#293241] bg-[#F4F1EA] p-3">

              <div className="flex items-center justify-between gap-3">

                <p className="text-sm font-bold">
                  Position the entire barcode or QR code
                  in view, where supported.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setCameraOpen(false)
                  }
                  aria-label="Close camera"
                  className="p-2"
                >
                  <X size={18} />
                </button>

              </div>

              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                className="aspect-video w-full bg-black object-contain"
              />

            </div>
          )}

          {cameraError && (
            <p
              role="alert"
              className="text-sm text-[#C62828]"
            >
              {cameraError}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 border-l-4 border-[#C62828] bg-red-50 p-3 text-sm text-red-800"
            >

              <CircleAlert
                size={18}
                className="shrink-0"
              />

              {error}

            </p>
          )}

        </section>

        {/* VERIFIED PERSONNEL */}

        {result && result.status === 'active' && (
          <section
            aria-live="polite"
            className="border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[6px_6px_0px_#0A0A0A]"
          >

            <div className="flex items-center gap-3 bg-[#008066] px-6 py-4 text-white">

              <ShieldCheck size={28} />

              <div>

                <h2 className="text-lg font-extrabold">
                  Verified Personnel
                </h2>

                <p className="text-xs">
                  Official ELI7 credential currently valid
                </p>

              </div>

            </div>

            <div className="space-y-6 p-5 sm:p-8">

              {/* PERSONNEL PHOTOGRAPH AND NAME */}

              <div className="flex flex-col items-center gap-5 sm:flex-row">

                {result.image && !photoFailed ? (
                  <img
                    src={result.image}
                    alt={'Photograph of ' + result.name}
                    onError={() =>
                      setPhotoFailed(true)
                    }
                    className="h-40 w-32 border-2 border-[#0A0A0A] object-cover object-top shadow-[4px_4px_0px_#0A0A0A]"
                  />
                ) : (
                  <div
                    className="flex h-40 w-32 items-center justify-center border-2 border-[#0A0A0A] bg-[#F4F1EA]"
                    aria-label="Photo unavailable"
                  >
                    <UserRound size={52} />
                  </div>
                )}

                <div className="text-center sm:text-left">

                  <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold sm:text-3xl">

                    {result.name}

                  </h3>

                  <p className="mt-1 text-base font-bold text-[#008066]">

                    {result.role}

                  </p>

                  {result.area && (
                    <p className="mt-1 text-sm">

                      {result.area}

                    </p>
                  )}

                  <p className="mt-3 font-mono text-sm font-bold">

                    {result.member_id}

                  </p>

                  <span className="mt-3 inline-flex items-center gap-1.5 border border-[#008066] bg-green-50 px-2.5 py-1 text-xs font-extrabold text-[#008066]">

                    <ShieldCheck size={14} />

                    VERIFIED

                  </span>

                </div>

              </div>

              {/* VERIFIED PERSONNEL DETAILS */}

              <dl className="divide-y divide-[#293241]/15 border-y border-[#293241]/15">

                {[
                  [
                    'Organisation',
                    'ELI7 Foundation',
                  ],

                  [
                    'Category',
                    result.category === 'board'
                      ? 'Board of Directors'
                      : 'Team Member',
                  ],

                  [
                    'Card issued',
                    dateLabel(result.issued_at),
                  ],

                  [
                    'Valid until',
                    result.expires_at
                      ? dateLabel(
                          result.expires_at,
                          true
                        )
                      : 'No fixed expiry',
                  ],

                  [
                    'Card status',
                    'Active',
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-5 py-3 text-sm"
                  >

                    <dt className="text-[#293241]/70">
                      {label}
                    </dt>

                    <dd className="text-right font-bold">
                      {value}
                    </dd>

                  </div>
                ))}

              </dl>

              {/* VERIFICATION NOTICE */}

              <div className="border-l-4 border-[#008066] bg-[#F4F1EA] p-4 text-sm leading-relaxed">

                Compare the photograph and details with
                the person presenting the card.
                A valid barcode or QR code confirms our
                credential record, but a copied code is
                not proof of the holder’s identity.

                {(photoFailed || !result.image) && (
                  <p className="mt-2 font-bold text-[#C62828]">

                    Photograph unavailable. Contact the
                    Foundation before relying on the card.

                  </p>
                )}

              </div>

              <button
                type="button"
                onClick={() => {
                  requestRef.current += 1;

                  setResult(null);
                  setCode('');
                  setError('');
                  setCameraError('');
                  setPhotoFailed(false);

                  window.history.replaceState(
                    null,
                    '',
                    window.location.pathname
                  );
                }}
                className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#FFFFFE] px-5 py-3 text-sm font-bold text-[#293241] transition-colors hover:bg-[#F4F1EA]"
              >

                <QrCode size={17} />

                Verify another card

              </button>

            </div>

          </section>
        )}

        {/* INVALID OR REVOKED CREDENTIAL */}

        {result && result.status !== 'active' && (
          <section
            role="status"
            className="border-2 border-[#C62828] bg-[#FFFFFE] p-6 shadow-[5px_5px_0px_#0A0A0A]"
          >

            <div className="flex items-start gap-3">

              {result.status === 'expired' ||
                result.status === 'suspended' ? (

                  <Clock
                    size={26}
                    className="shrink-0 text-[#C62828]"
                  />

                ) : (

                  <ShieldX
                    size={26}
                    className="shrink-0 text-[#C62828]"
                  />

                )}

              <div>

                <h2 className="text-xl font-extrabold text-[#C62828]">

                  {failureCopy[result.status].title}

                </h2>

                <p className="mt-2 text-sm leading-relaxed">

                  {failureCopy[result.status].message}

                </p>

              </div>

            </div>

          </section>
        )}

        {/* FOOTER LINKS */}

        <footer className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm">

          <Link
            href="/"
            className="font-bold text-[#008066] hover:underline"
          >
            ELI7 Foundation
          </Link>

          <Link
            href="/contact"
            className="font-bold text-[#008066] hover:underline"
          >
            Contact us
          </Link>

          <Link
            href="/team"
            className="font-bold text-[#008066] hover:underline"
          >
            Meet our team
          </Link>

        </footer>

      </div>

    </main>
  );
}
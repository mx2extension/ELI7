'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Heart,
  CreditCard,
  Building2,
  Check,
  Send,
  Sparkles,
  Copy,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ChevronDown,
  Search,
} from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

const PAYMENT_LOGOS_URL =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1796531107/Payment_Logos__Flutterwave_Mastercard_Visa_Verve_cenbcx.png';

const ZENITH_LOGO_URL =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1796530931/Dynamic_Gray_and_Red_Z_Emblem_lrhurl.png';

const MIN_NGN_AMOUNT = 500;

type DonationSettings = {
  support_email: string;
  ngn_bank_name: string;
  ngn_account_name: string;
  ngn_account: string;
  usd_bank_name: string;
  usd_account_name: string;
  usd_account: string;
};

type CheckoutCurrency = string;

type CurrencyOption = {
  code: CheckoutCurrency;
  name: string;
  fractionDigits: number;
  presets: string[];
};

type DonationQuote = {
  requestedAmount: number;
  requestedCurrency: CheckoutCurrency;
  chargeAmount: number;
  chargeCurrency: 'NGN';
  amountInSubunit: number;
  exchangeRate: number;
  rateUpdatedAt: string | null;
};

const NGN_OPTION: CurrencyOption = {
  code: 'NGN',
  name: 'Nigerian Naira',
  fractionDigits: 2,
  presets: ['10000', '50000', '250000', '500000', '1000000'],
};

const PRIORITY_CURRENCIES = ['NGN', 'USD', 'GBP', 'EUR', 'CAD', 'AUD'];
const CURRENCY_ALIASES: Record<string, string> = {
  NGN: 'Nigeria naira',
  USD: 'USA United States America dollar',
  GBP: 'UK United Kingdom Britain England Scotland pound sterling',
  EUR: 'Europe European Union euro Germany France Spain Italy Netherlands',
  CAD: 'Canada dollar',
  AUD: 'Australia dollar',
  ZAR: 'South Africa rand',
  GHS: 'Ghana cedi',
  KES: 'Kenya shilling',
  AED: 'UAE United Arab Emirates Dubai dirham',
  INR: 'India rupee',
  JPY: 'Japan yen',
  CNY: 'China yuan renminbi',
  CHF: 'Switzerland Swiss franc',
  BRL: 'Brazil real',
  NZD: 'New Zealand dollar',
  KRW: 'South Korea won',
  SAR: 'Saudi Arabia riyal',
  XOF: 'West Africa CFA franc Benin Burkina Faso Ivory Coast Côte d’Ivoire Guinea-Bissau Mali Niger Senegal Togo',
  XAF: 'Central Africa CFA franc Cameroon Central African Republic Chad Republic of the Congo Equatorial Guinea Gabon',
  XCD: 'Eastern Caribbean dollar Anguilla Antigua Barbuda Dominica Grenada Montserrat Saint Kitts Nevis Saint Lucia Saint Vincent Grenadines',
  XPF: 'CFP franc French Polynesia New Caledonia Wallis Futuna',
};

function formatMoney(value: number, currency: CheckoutCurrency) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(value);
}

function isValidAmount(amount: string, digits: number) {
  const pattern = digits === 0
    ? /^\d+$/
    : new RegExp(`^\\d+(?:\\.\\d{1,${digits}})?$`);
  const numericAmount = Number(amount);
  return pattern.test(amount) &&
    Number.isFinite(numericAmount) && numericAmount > 0 &&
    Number.isSafeInteger(Math.round(numericAmount * 10 ** digits));
}

type BillingFrequency =
  | 'one_time'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'bi_annually'
  | 'annually';

const FREQUENCY_OPTIONS: {
  id: BillingFrequency;
  label: string;
  suffix: string;
  adverb: string;
}[] = [
  { id: 'one_time', label: 'One-Time', suffix: '', adverb: '' },
  { id: 'daily', label: 'Daily', suffix: ' / day', adverb: 'daily' },
  { id: 'weekly', label: 'Weekly', suffix: ' / week', adverb: 'weekly' },
  { id: 'monthly', label: 'Monthly', suffix: ' / month', adverb: 'monthly' },
  {
    id: 'bi_annually',
    label: 'Bi-Annually',
    suffix: ' / 6 months',
    adverb: 'every 6 months (bi-annually)',
  },
  { id: 'annually', label: 'Annually', suffix: ' / year', adverb: 'annually' },
];

const emptySettings: DonationSettings = {
  support_email: '',
  ngn_bank_name: '',
  ngn_account_name: '',
  ngn_account: '',
  usd_bank_name: '',
  usd_account_name: '',
  usd_account: '',
};

export default function DonatePage() {
  const [activeTab, setActiveTab] = useState<'online' | 'transfer'>('online');

  // SETTINGS FETCHED FROM SUPABASE
  const [settings, setSettings] = useState<DonationSettings>(emptySettings);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState('');

  const supportEmail = settings.support_email;

  // ONLINE DONATION
  const [currency, setCurrency] = useState<CheckoutCurrency>('NGN');
  const [currencies, setCurrencies] = useState<CurrencyOption[]>([NGN_OPTION]);
  const [currenciesLoading, setCurrenciesLoading] = useState(true);
  const [currenciesError, setCurrenciesError] = useState('');
  const [currenciesRefresh, setCurrenciesRefresh] = useState(0);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [currencySearch, setCurrencySearch] = useState('');
  const currencyMenuRef = useRef<HTMLDivElement>(null);
  const currencyButtonRef = useRef<HTMLButtonElement>(null);
  const currencySearchRef = useRef<HTMLInputElement>(null);

  const [frequency, setFrequency] = useState<BillingFrequency>('one_time');
  const [amountChoice, setAmountChoice] = useState('');
  const [amount, setAmount] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('General Foundation Support');
  const [isProcessing, setIsProcessing] = useState(false);
  const [quote, setQuote] = useState<DonationQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [quoteRefresh, setQuoteRefresh] = useState(0);
  const [recurringConsent, setRecurringConsent] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [showTransferForm, setShowTransferForm] = useState(false);

  // A quote is usable only for the exact currently selected amount and currency.
  const selectedCurrencyOption =
    currencies.find((option) => option.code === currency) ??
    (currency === 'NGN' ? NGN_OPTION : {
      code: currency, name: currency, fractionDigits: 2, presets: [],
    });
  const amountDigits = selectedCurrencyOption.fractionDigits;
  const numericAmount = Number(amount);
  const validAmount = isValidAmount(amount, amountDigits);
  const currentQuote = validAmount &&
    quote?.requestedCurrency === currency &&
    quote?.requestedAmount === numericAmount ? quote : null;

  // BANK TRANSFER NOTIFICATION
  const [transferName, setTransferName] = useState('');
  const [transferEmail, setTransferEmail] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferCurrency, setTransferCurrency] = useState('NGN');
  const [transferPurpose, setTransferPurpose] = useState(
    'General Foundation Support'
  );

  const [receiptSubmitted, setReceiptSubmitted] = useState(false);
  const [submittingReceipt, setSubmittingReceipt] = useState(false);

  // COPY ACCOUNT NUMBER
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const name =
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          '';

        if (name) {
          setFullName(name);
          setTransferName(name);
        }

        if (user.email) {
          setEmail(user.email);
          setTransferEmail(user.email);
        }
      }
    }

    loadUser();
  }, []);

  // ==========================================
  // FETCH SETTINGS DIRECTLY FROM SUPABASE
  // ==========================================

  async function fetchSettings() {
    setSettingsLoading(true);
    setSettingsError('');

    try {
      const { data, error } = await supabase
        .from('settings')
        .select('key, value');

      if (error) throw error;

      const settingsMap: Record<string, string> = {};

      (data || []).forEach((item) => {
        settingsMap[item.key] = item.value;
      });

      setSettings({
        support_email: settingsMap['support_email'] || '',

        ngn_bank_name: settingsMap['ngn_bank_name'] || '',
        ngn_account_name: settingsMap['ngn_account_name'] || '',
        ngn_account: settingsMap['ngn_account'] || '',

        usd_bank_name: settingsMap['usd_bank_name'] || '',
        usd_account_name: settingsMap['usd_account_name'] || '',
        usd_account: settingsMap['usd_account'] || '',
      });
    } catch (error: any) {
      console.error('Error fetching foundation settings:', error);

      setSettingsError(
        error.message || 'Unable to retrieve foundation account details.'
      );
    } finally {
      setSettingsLoading(false);
    }
  }

  // ==========================================
  // COPY BANK ACCOUNT NUMBER
  // ==========================================

  async function copyAccountNumber(
    accountNumber: string,
    field: string
  ) {
    try {
      await navigator.clipboard.writeText(accountNumber);

      setCopiedField(field);

      setTimeout(() => {
        setCopiedField(null);
      }, 2500);
    } catch (error) {
      console.error('Copy failed:', error);
      alert('Unable to copy account number. Please copy it manually.');
    }
  }

  // Load all current provider-supported currencies from the server.
  // The raw exchange-rate table never reaches the browser.
  useEffect(() => {
    const controller = new AbortController();
    setCurrenciesLoading(true);
    setCurrenciesError('');

    async function loadCurrencies() {
      try {
        const response = await fetch('/api/paystack/initialize', {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });
        const result = await response.json().catch(() => null);

        if (!response.ok || !Array.isArray(result?.currencies)) {
          throw new Error(result?.error || 'Unable to load international currencies. NGN donations are still available.');
        }
        if (!controller.signal.aborted) {
          const choices = (result.currencies as CurrencyOption[])
            .filter((option) => /^[A-Z]{3}$/.test(option.code) &&
              typeof option.name === 'string' &&
              Number.isInteger(option.fractionDigits) &&
              option.fractionDigits >= 0 && option.fractionDigits <= 4 &&
              Array.isArray(option.presets))
            .sort((a, b) => {
              const ai = PRIORITY_CURRENCIES.indexOf(a.code);
              const bi = PRIORITY_CURRENCIES.indexOf(b.code);
              return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) ||
                a.code.localeCompare(b.code);
            });
          if (!choices.some((option) => option.code === 'NGN')) {
            choices.unshift(NGN_OPTION);
          }
          setCurrencies(choices);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setCurrenciesError(err instanceof Error ? err.message : 'Unable to load international currencies.');
        }
      } finally {
        if (!controller.signal.aborted) setCurrenciesLoading(false);
      }
    }

    loadCurrencies();
    return () => controller.abort();
    // Only refresh the catalog when requested, not whenever the donor selects a currency.
  }, [currenciesRefresh]);

  useEffect(() => {
    if (currencies.some((option) => option.code === currency)) return;
    // A currency removed by the provider must never carry an amount over to NGN.
    setCurrency('NGN');
    setAmount('');
    setAmountChoice('');
    setQuote(null);
    setQuoteError('');
    setCheckoutError('');
    setRecurringConsent(false);
  }, [currencies, currency]);

  useEffect(() => {
    if (!showCurrencyMenu) return;
    currencySearchRef.current?.focus();

    function closeOutside(event: PointerEvent) {
      if (currencyMenuRef.current && !currencyMenuRef.current.contains(event.target as Node)) {
        setShowCurrencyMenu(false);
        setCurrencySearch('');
      }
    }

    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [showCurrencyMenu]);

  const filteredCurrencies = currencies.filter((option) =>
    `${option.code} ${option.name} ${CURRENCY_ALIASES[option.code] ?? ''}`
      .toLowerCase().includes(currencySearch.trim().toLowerCase())
  );

  // Reset the amount on currency changes: ₦10,000 must never become £10,000.
  function handleCurrencyChange(selected: CheckoutCurrency) {
    setShowCurrencyMenu(false);
    setCurrencySearch('');
    if (selected === currency) return;
    setCurrency(selected);
    setAmount('');
    setAmountChoice('');
    setQuote(null);
    setQuoteError('');
    setCheckoutError('');
    setRecurringConsent(false);
  }

  // Suggested and custom amounts are alternative ways to set the same donation.
  // Selecting a preset clears the custom field; typing a custom amount clears the preset.
  function handleAmountChoice(value: string) {
    setAmountChoice(value);
    if (value === amount) return;
    setAmount(value);
    setQuote(null);
    setQuoteError('');
    setCheckoutError('');
    setRecurringConsent(false);
  }

  function handleCustomAmount(value: string) {
    setAmountChoice('');
    if (value === amount) return;
    setAmount(value);
    setQuote(null);
    setQuoteError('');
    setCheckoutError('');
    setRecurringConsent(false);
  }

  // Fetch a server-calculated checkout quote, debounced while the donor types.
  // This request never initializes a payment or inserts a donation.
  useEffect(() => {
    setQuote(null);
    setQuoteError('');
    setRecurringConsent(false);
    if (activeTab !== 'online' || !validAmount) {
      setQuoteLoading(false);
      return;
    }
    if (currency === 'NGN' && numericAmount < MIN_NGN_AMOUNT) {
      setQuoteLoading(false);
      setQuoteError(`The minimum donation is ₦${MIN_NGN_AMOUNT.toLocaleString('en-NG')}.`);
      return;
    }

    const controller = new AbortController();
    setQuoteLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch('/api/paystack/initialize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'quote', currency, amount }),
          signal: controller.signal,
          cache: 'no-store',
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.quote) {
          throw new Error(result?.error || 'Unable to calculate the checkout amount.');
        }
        if (!controller.signal.aborted) {
          setQuote(result.quote);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setQuoteError(err instanceof Error ? err.message : 'Unable to calculate the checkout amount.');
        }
      } finally {
        if (!controller.signal.aborted) setQuoteLoading(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [activeTab, currency, amount, numericAmount, validAmount, quoteRefresh]);

  // ONLINE DONATION / PAYSTACK
  async function handleOnlineDonate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isProcessing) return;
    setCheckoutError('');

    if (!fullName.trim() || !email.trim() || !validAmount || !currentQuote) {
      setCheckoutError('Please enter your details and review the checkout amount.');
      return;
    }

    if (frequency !== 'one_time' && !recurringConsent) {
      setCheckoutError('Please confirm the recurring charge.');
      return;
    }

    setIsProcessing(true);
    let redirecting = false;
    try {
      const response = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'initialize',
          donorName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          amount,
          currency,
          frequency,
          purpose: purpose.trim() || 'General Foundation Support',
          expectedAmountInSubunit: currentQuote.amountInSubunit,
          recurringConsent,
        }),
      });

      const result = await response.json().catch(() => null);
      // If the provider's rate changed while completing the form, the new charge
      // must be explicitly reviewed before creating a payment.
      if (response.status === 409 && result?.quote) {
        setQuote(result.quote);
        setRecurringConsent(false);
        setCheckoutError(result.error || 'Review the updated checkout amount before continuing.');
        return;
      }

      if (!response.ok || !result?.authorization_url) {
        throw new Error(result?.error || 'Unable to initialize Paystack payment. Please try again.');
      }

      window.location.assign(result.authorization_url);
      redirecting = true;
    } catch (err) {
      console.error('Paystack initialization failed');
      setCheckoutError(err instanceof Error ? err.message : 'Unable to start payment.');
    } finally {
      if (!redirecting) setIsProcessing(false);
    }
  }

  // ==========================================
  // BANK TRANSFER NOTIFICATION
  // ==========================================

  async function handleTransferNotification(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!transferName.trim() || !transferEmail.trim() || !transferAmount ||
        !Number.isFinite(Number(transferAmount)) || Number(transferAmount) <= 0) {
      alert('Please fill out all required fields.');
      return;
    }

    setSubmittingReceipt(true);

    try {
      const { error } = await supabase
        .from('donations')
        .insert([
          {
            donor_name: transferName,
            email: transferEmail,
            amount: parseFloat(transferAmount),
            currency: transferCurrency,
            purpose: transferPurpose,
            payment_status: 'pending',
          },
        ]);

      if (error) throw error;

      setReceiptSubmitted(true);
      setTransferAmount('');
    } catch (err: any) {
      alert('Failed to submit transfer notification: ' + err.message);
    } finally {
      setSubmittingReceipt(false);
    }
  }

  // ==========================================
  // CURRENCY & FREQUENCY HELPERS
  // ==========================================

  // Keep the provider's original array immutable and list highest amounts first.
  const getPresets = () =>
    [...selectedCurrencyOption.presets].sort(
      (a, b) => Number(b) - Number(a)
    );

  const selectedFrequencyOption =
    FREQUENCY_OPTIONS.find((item) => item.id === frequency) ||
    FREQUENCY_OPTIONS[0];

  // ==========================================
  // STYLING
  // ==========================================

  const inputStyle =
    'w-full p-3.5 border-2 border-[#0A0A0A] bg-[#F4F1EA] text-[#293241] font-medium text-sm placeholder:text-[#555555] focus:outline-none focus:border-[#C62828] transition-colors';

  const labelStyle =
    'block text-xs font-bold uppercase mb-2 text-[#293241]';

  const sectionStyle =
    'border-2 border-[#0A0A0A] p-6 md:p-8 shadow-[6px_6px_0px_#0A0A0A]';

  // ==========================================
  // BANK ACCOUNT CARD
  // ==========================================

  function BankAccountCard({
    title,
    bankName,
    accountName,
    accountNumber,
    field,
    currencyLabel,
    bankLogoUrl,
  }: {
    title: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
    field: string;
    currencyLabel: string;
    bankLogoUrl?: string;
  }) {
    const isComplete = Boolean(
      bankName.trim() &&
        accountName.trim() &&
        accountNumber.trim()
    );

    const resolvedLogo =
      bankLogoUrl ||
      (bankName.toLowerCase().includes('zenith') ? ZENITH_LOGO_URL : undefined);

    return (
      <div className="border-2 border-[#0A0A0A] p-5 bg-transparent space-y-4 shadow-[4px_4px_0px_#0A0A0A]">

        <div className="flex items-center justify-between gap-2">
          <span className="inline-block bg-[#293241] text-white text-[10px] font-bold uppercase px-2.5 py-1 border border-[#0A0A0A]">
            {title}
          </span>

          <span className="text-[10px] font-extrabold text-[#00897B]">
            {currencyLabel}
          </span>
        </div>

        {settingsLoading ? (
          <div className="min-h-[160px] flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#C62828]" />
            <p className="text-xs font-bold text-gray-500">
              Loading bank details...
            </p>
          </div>
        ) : isComplete ? (
          <div className="space-y-4">

            <div>
              <p className="text-xs font-bold uppercase text-gray-500 mb-1">
                Bank Name
              </p>

              <div className="flex items-center gap-2.5">
                {resolvedLogo && (
                  <img
                    src={resolvedLogo}
                    alt={`${bankName} logo`}
                    className="w-7 h-7 object-contain shrink-0"
                  />
                )}
                <p className="font-extrabold text-lg text-[#293241]">
                  {bankName}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-gray-500 mb-1">
                Account Name
              </p>

              <p className="font-bold text-[#293241]">
                {accountName}
              </p>
            </div>

            <div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-4">

              <p className="text-xs font-bold uppercase text-gray-500 mb-2">
                Account Number
              </p>

              <div className="flex items-center justify-between gap-2">

                <p className="text-xl sm:text-2xl font-extrabold tracking-wider text-[#293241] break-all">
                  {accountNumber}
                </p>

                <button
                  type="button"
                  onClick={() => copyAccountNumber(accountNumber, field)}
                  className="shrink-0 bg-[#C62828] text-white px-3 py-2 text-xs font-bold border-2 border-[#0A0A0A] hover:bg-[#293241] transition-colors flex items-center gap-1"
                >
                  {copiedField === field ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>

              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#00897B] font-bold">
              <CheckCircle2 className="w-4 h-4" />
              Official foundation account
            </div>

          </div>
        ) : (
          <div className="border-2 border-[#293241] p-5 bg-transparent space-y-3">

            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[#C62828]" />
              <p className="font-bold text-sm text-[#293241]">
                Account Details Unavailable
              </p>
            </div>

            <p className="text-sm text-[#293241] leading-relaxed">
              Our {currencyLabel} bank account details are not yet fully
              configured. Please contact us using the support email below.
            </p>

          </div>
        )}

      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="min-h-screen bg-transparent py-8 md:py-12 px-4 md:px-8 text-[#293241]">

      <div className="max-w-5xl mx-auto space-y-6">

        {/* PAGE INTRODUCTION */}

        <div className="text-center space-y-3 mb-5">

          <div className="inline-flex items-center gap-2 bg-[#C62828] text-white text-xs font-bold uppercase px-3 py-1.5 border-2 border-[#0A0A0A]">
            <Heart className="w-3.5 h-3.5 fill-white" />
            Support Our Mission
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold font-['Bricolage_Grotesque'] text-[#293241]">
            Invest in Sustainable Impact
          </h1>

          <p className="text-sm md:text-base text-[#293241] font-medium leading-relaxed max-w-2xl mx-auto">
            Your contributions directly support community empowerment,
            education initiatives, healthcare and sustainable development.
            Choose your preferred way to give below.
          </p>

          <div className="flex justify-center gap-2 pt-2">
            <span className="w-12 h-1.5 bg-[#C62828]" />
            <span className="w-12 h-1.5 bg-[#00897B]" />
            <span className="w-4 h-1.5 bg-[#FFD23F]" />
          </div>

        </div>

        {/* PAYMENT TABS */}

        <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">

          <button
            type="button"
            aria-pressed={activeTab === 'online'}
            disabled={isProcessing}
            onClick={() => setActiveTab('online')}
            className={`flex items-center justify-center gap-2 py-3.5 px-3 font-bold text-xs sm:text-sm border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] transition-all ${
              activeTab === 'online'
                ? 'bg-[#293241] text-white translate-x-[2px] translate-y-[2px] shadow-none'
                : 'bg-transparent text-[#293241] hover:bg-[#F4F1EA]'
            }`}
          >
            <CreditCard className="w-4 h-4 text-[#C62828]" />
            Online Checkout
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'transfer'}
            disabled={isProcessing}
            onClick={() => setActiveTab('transfer')}
            className={`flex items-center justify-center gap-2 py-3.5 px-3 font-bold text-xs sm:text-sm border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] transition-all ${
              activeTab === 'transfer'
                ? 'bg-[#293241] text-white translate-x-[2px] translate-y-[2px] shadow-none'
                : 'bg-transparent text-[#293241] hover:bg-[#F4F1EA]'
            }`}
          >
            <Building2 className="w-4 h-4 text-[#C62828]" />
            Bank Transfer
          </button>

        </div>

        {/* ONLINE CHECKOUT */}

        {activeTab === 'online' && (

          <div className={`${sectionStyle} space-y-5`}>

            {/* ONLINE DONATION FORM */}

            <div className="space-y-5">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-[#0A0A0A]">

                <h2 className="text-xl md:text-2xl font-bold font-['Bricolage_Grotesque'] text-[#293241] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#C62828]" />
                  Online Donation
                </h2>

              </div>

              <form id="online-donation-form" onSubmit={handleOnlineDonate} className="space-y-5">
                <fieldset disabled={isProcessing} className="space-y-5 min-w-0">
                  {/* Compact selectors; preserve the existing strong borders and section shadow. */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                    <div
                      ref={currencyMenuRef}
                      className="relative min-w-0"
                      onBlur={(e) => {
                        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
                          setShowCurrencyMenu(false);
                          setCurrencySearch('');
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape' && showCurrencyMenu) {
                          e.preventDefault();
                          e.stopPropagation();
                          setShowCurrencyMenu(false);
                          setCurrencySearch('');
                          currencyButtonRef.current?.focus();
                        }
                      }}
                    >
                      <label id="donation-currency-label" htmlFor="donation-currency" className={labelStyle}>Currency</label>
                      <button
                        ref={currencyButtonRef}
                        id="donation-currency"
                        type="button"
                        aria-expanded={showCurrencyMenu}
                        aria-controls="currency-menu"
                        aria-labelledby="donation-currency-label selected-currency-name"
                        onClick={() => {
                          setCurrencySearch('');
                          setShowCurrencyMenu((open) => !open);
                        }}
                        className={`${inputStyle} flex items-center justify-between gap-2 text-left`}
                      >
                        <span id="selected-currency-name" className="truncate">
                          {currency} — {selectedCurrencyOption.name}
                        </span>
                        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showCurrencyMenu ? 'rotate-180' : ''}`} />
                      </button>

                      {showCurrencyMenu && (
                        <div id="currency-menu" className="absolute z-30 top-full mt-1 left-0 w-full sm:min-w-[280px] border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[4px_4px_0px_#0A0A0A]">
                          <div className="p-2 border-b-2 border-[#0A0A0A]">
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#293241] pointer-events-none" />
                              <input
                                ref={currencySearchRef}
                                type="search"
                                value={currencySearch}
                                aria-label="Search currencies"
                                onChange={(e) => setCurrencySearch(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') e.preventDefault();
                                }}
                                placeholder="Search currency or code..."
                                className={`${inputStyle} !pl-9 !py-2.5`}
                              />
                            </div>
                          </div>
                          <div className="max-h-60 overflow-y-auto overscroll-contain">
                            {filteredCurrencies.map((option) => (
                              <button
                                key={option.code}
                                type="button"
                                aria-pressed={currency === option.code}
                                onClick={() => {
                                  handleCurrencyChange(option.code);
                                  currencyButtonRef.current?.focus();
                                }}
                                className={`w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left border-b border-[#0A0A0A]/10 hover:bg-[#F4F1EA] focus:bg-[#F4F1EA] focus:outline-none text-sm ${currency === option.code ? 'bg-[#F4F1EA] font-bold' : ''}`}
                              >
                                <span className="min-w-0 flex items-start gap-2">
                                  <strong className="shrink-0 text-[#C62828]">{option.code}</strong>
                                  <span className="break-words">{option.name}</span>
                                </span>
                                {currency === option.code && <Check className="w-4 h-4 shrink-0 text-[#00897B]" />}
                              </button>
                            ))}
                            {currenciesLoading && (
                              <p className="p-3 text-xs flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading currencies...</p>
                            )}
                            {!filteredCurrencies.length && !currenciesLoading && (
                              <p className="p-3 text-xs font-medium">No matching currencies.</p>
                            )}
                          </div>
                          {currenciesError && (
                            <div className="border-t-2 border-[#0A0A0A] p-3 text-xs text-[#C62828] space-y-2">
                              <p>{currenciesError}</p>
                              <button type="button" className="font-bold underline" onClick={() => setCurrenciesRefresh((n) => n + 1)}>Retry currency list</button>
                            </div>
                          )}
                          <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="block p-2 text-[11px] font-medium underline border-t border-[#0A0A0A]/20">
                            Rates By Exchange Rate API
                          </a>
                        </div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="giving-frequency" className={labelStyle}>Giving Frequency</label>
                      <select
                        id="giving-frequency"
                        value={frequency}
                        onChange={(e) => {
                          setFrequency(e.target.value as BillingFrequency);
                          setRecurringConsent(false);
                          setCheckoutError('');
                        }}
                        className={inputStyle}
                      >
                        {FREQUENCY_OPTIONS.map((item) => (
                          <option key={item.id} value={item.id}>{item.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-1">
                      <label htmlFor="donation-amount" className={labelStyle}>
                        Suggested Amount ({currency})
                      </label>
                      <select
                        id="donation-amount"
                        value={amountChoice}
                        onChange={(e) => handleAmountChoice(e.target.value)}
                        className={inputStyle}
                      >
                        <option value="">Select an amount</option>
                        {getPresets().map((preset) => (
                          <option key={preset} value={preset}>
                            {formatMoney(Number(preset), currency)}
                          </option>
                        ))}
                      </select>
                      {!getPresets().length && (
                        <p className="mt-1 text-xs font-medium">
                          Enter your preferred amount below.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Custom donation amount: independent, always-visible section. */}
                  <div className="border-t-2 border-[#0A0A0A] pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5 md:items-center">
                      <div>
                        <label
                          htmlFor="custom-donation-amount"
                          className="block text-sm font-extrabold uppercase text-[#293241] mb-1"
                        >
                          Or Enter a Custom Amount
                        </label>
                        <p
                          id="custom-amount-help"
                          className="text-xs font-medium text-[#293241] leading-relaxed"
                        >
                          Enter your preferred amount in {currency}. This replaces a selected suggested amount.
                        </p>
                      </div>

                      <div className="flex min-w-0">
                        <span
                          aria-hidden="true"
                          className="shrink-0 flex items-center justify-center px-4 border-2 border-r-0 border-[#0A0A0A] bg-[#293241] text-white font-extrabold text-xs tracking-wider"
                        >
                          {currency}
                        </span>
                        <input
                          id="custom-donation-amount"
                          type="number"
                          inputMode={amountDigits === 0 ? 'numeric' : 'decimal'}
                          min={currency === 'NGN' ? MIN_NGN_AMOUNT : 10 ** -amountDigits}
                          step={10 ** -amountDigits}
                          value={amountChoice ? '' : amount}
                          onChange={(e) => handleCustomAmount(e.target.value)}
                          placeholder="Enter your amount"
                          className={`${inputStyle} min-w-0 flex-1`}
                          aria-describedby="custom-amount-help"
                          required={!amountChoice}
                        />
                      </div>
                    </div>
                  </div>

                  <div aria-live="polite" className="text-sm">
                    {quoteLoading && (
                      <p className="flex items-center gap-2 font-medium text-[#293241]">
                        <Loader2 className="w-4 h-4 animate-spin text-[#C62828]" />
                        Calculating checkout amount...
                      </p>
                    )}
                    {quoteError && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#C62828] font-bold">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <p>{quoteError}</p>
                        {(currency !== 'NGN' || numericAmount >= MIN_NGN_AMOUNT) && (
                          <button type="button" onClick={() => setQuoteRefresh((n) => n + 1)} className="underline">
                            Try again
                          </button>
                        )}
                      </div>
                    )}
                    {amount && !validAmount && (
                      <p className="text-[#C62828] font-bold">{amountDigits === 0 ? 'Enter a positive whole-number amount.' : `Enter a positive amount with up to ${amountDigits} decimal places.`}</p>
                    )}
                    {currentQuote && currency !== 'NGN' && (
                      <div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-4 shadow-[4px_4px_0px_#0A0A0A] space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <span className="text-xs font-bold uppercase">Paystack Charge (NGN)</span>
                          <strong className="text-xl font-extrabold">
                            {formatMoney(currentQuote.chargeAmount, 'NGN')}{selectedFrequencyOption.suffix}
                          </strong>
                        </div>
                        <div className="text-xs leading-relaxed font-medium space-y-1">
                            <p>
                              {formatMoney(currentQuote.requestedAmount, currency)} converted to NGN at the reference rate
                              {' '}(1 {currency} ≈ {'₦' + currentQuote.exchangeRate.toLocaleString('en-NG', { maximumFractionDigits: 8 })}).
                            </p>
                            <p>Your card issuer may apply a different exchange rate or fees. Your final debit in {currency} may differ.</p>
                            {currentQuote.rateUpdatedAt && (
                              <p>Rate updated {new Date(currentQuote.rateUpdatedAt).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })} (UTC).</p>
                            )}
                            <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline text-[#293241]">
                              Rates By Exchange Rate API
                            </a>
                        </div>
                      </div>
                    )}
                  </div>

                {/* DONOR INFORMATION */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="donor-name" className={labelStyle}>Full Name *</label>
                      <input
                        id="donor-name"
                        type="text"
                        autoComplete="name"
                        maxLength={200}
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="donor-email" className={labelStyle}>Email Address *</label>
                      <input
                        id="donor-email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={inputStyle}
                        required
                      />
                    </div>
                  </div>

                  <div className="border-y-2 border-[#0A0A0A]">
                    <button type="button" aria-expanded={showOptional} aria-controls="optional-donor-info"
                      onClick={() => setShowOptional((value) => !value)}
                      className="w-full py-3 flex justify-between items-center gap-2 text-sm font-bold text-[#293241] text-left">
                      Additional donation information (optional)
                      <ChevronDown className={`w-4 h-4 text-[#C62828] shrink-0 transition-transform ${showOptional ? 'rotate-180' : ''}`} />
                    </button>
                    {showOptional && (
                      <div id="optional-donor-info" className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                        <div>
                          <label htmlFor="donor-phone" className={labelStyle}>Phone Number</label>
                          <input id="donor-phone" type="tel" autoComplete="tel" maxLength={50}
                            placeholder="+234..." value={phone} onChange={(e) => setPhone(e.target.value)} className={inputStyle} />
                        </div>
                        <div>
                          <label htmlFor="donation-purpose" className={labelStyle}>Donation Purpose</label>
                          <input id="donation-purpose" type="text" maxLength={250}
                            value={purpose} onChange={(e) => setPurpose(e.target.value)} className={inputStyle} />
                        </div>
                      </div>
                    )}
                  </div>

                  {frequency !== 'one_time' && currentQuote && (
                    <label className="flex items-start gap-3 text-sm font-medium leading-relaxed">
                      <input type="checkbox" checked={recurringConsent}
                        onChange={(e) => setRecurringConsent(e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#C62828]" required />
                      <span>
                        I authorize Paystack to charge <strong>{formatMoney(currentQuote.chargeAmount, 'NGN')}</strong>
                        {' '}<strong>{selectedFrequencyOption.adverb}</strong> until cancelled.
                        Recurring charges remain fixed in NGN; the foreign-currency equivalent may change.
                        A card supporting recurring payments is required.
                      </span>
                    </label>
                  )}

                  <p className="text-xs text-[#293241] font-medium leading-relaxed">
                    Choose your preferred currency; Nigerian and supported international cards are accepted. All online payments are processed by Paystack in NGN.
                  </p>
                </fieldset>

                {checkoutError && (
                  <p role="alert" className="text-sm text-[#C62828] font-bold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    {checkoutError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isProcessing || showCurrencyMenu || quoteLoading || !currentQuote || (frequency !== 'one_time' && !recurringConsent)}
                  className="w-full bg-[#C62828] text-white font-bold py-4 px-6 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#293241] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all uppercase text-xs sm:text-sm disabled:opacity-50"
                >
                  {isProcessing
                    ? 'Connecting to Paystack...'
                    : currentQuote
                      ? `Proceed to Pay ${formatMoney(currentQuote.chargeAmount, 'NGN')}${selectedFrequencyOption.suffix}`
                      : 'Proceed to Pay'}
                </button>

                {/* SECURED BY PAYSTACK BADGE */}
                <div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-3 shadow-[4px_4px_0px_#0A0A0A] flex flex-wrap items-center justify-center gap-3">
                  <p className="text-center text-xs font-bold text-[#293241] tracking-wide">
                    Secured by{' '}
                    <span className="font-extrabold text-sm tracking-tight text-[#0A0A0A]">
                      paystack
                    </span>
                  </p>

                  <div className="flex items-center justify-center">
                    <img
                      src={PAYMENT_LOGOS_URL}
                      alt="Secured by Paystack - Accepted payment methods"
                      className="h-7 sm:h-8 w-auto object-contain"
                    />
                  </div>
                </div>

              </form>

            </div>

          </div>

        )}

        {/* BANK TRANSFER */}

        {activeTab === 'transfer' && (

          <div className="space-y-7">

            <div className={`${sectionStyle} space-y-6`}>

              <div>

                <h2 className="text-xl md:text-2xl font-bold font-['Bricolage_Grotesque'] text-[#293241] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#C62828]" />
                  Direct Bank Transfer Accounts
                </h2>

                <p className="text-sm text-[#293241] font-medium mt-2 leading-relaxed">
                  Transfer your support funds directly into our foundation
                  accounts. Once completed, notify us using the form below.
                </p>

              </div>

              {/* SETTINGS FETCH ERROR */}

              {settingsError && (

                <div className="border-2 border-red-600 bg-red-50 p-4 flex items-start gap-3">

                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />

                  <div>

                    <p className="font-bold text-sm text-red-800">
                      Unable to load bank details
                    </p>

                    <p className="text-xs text-red-700 mt-1">
                      {settingsError}
                    </p>

                    <button
                      type="button"
                      onClick={fetchSettings}
                      className="mt-3 text-xs font-bold text-red-800 underline"
                    >
                      Try Again
                    </button>

                  </div>

                </div>

              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* NAIRA ACCOUNT */}

                <BankAccountCard
                  title="Naira Account (NGN)"
                  currencyLabel="NGN"
                  bankName={settings.ngn_bank_name}
                  accountName={settings.ngn_account_name}
                  accountNumber={settings.ngn_account}
                  field="ngn"
                  bankLogoUrl={ZENITH_LOGO_URL}
                />

                {/* USD ACCOUNT */}

                <BankAccountCard
                  title="Dollar Account (USD)"
                  currencyLabel="USD"
                  bankName={settings.usd_bank_name}
                  accountName={settings.usd_account_name}
                  accountNumber={settings.usd_account}
                  field="usd"
                />

              </div>

              {/* TRANSFER INSTRUCTIONS */}

              <div className="border-2 border-[#293241] bg-transparent p-4 text-sm text-[#293241] font-medium leading-relaxed">

                <p className="font-bold mb-1">
                  Important: Transfer Confirmation
                </p>

                After completing your transfer, please use the
                notification form below to inform our team.

                <p className="mt-3 font-bold">
                  Need assistance?
                </p>

                {settingsLoading ? (

                  <p className="text-gray-500 mt-1">
                    Loading support contact...
                  </p>

                ) : supportEmail ? (

                  <a
                    href={`mailto:${supportEmail}`}
                    className="block font-bold underline text-[#C62828] mt-1"
                  >
                    {supportEmail}
                  </a>

                ) : (

                  <p className="text-gray-500 mt-1">
                    Support email currently unavailable.
                  </p>

                )}

              </div>

            </div>

            {/* TRANSFER NOTIFICATION */}

            <div className={sectionStyle}>

              <button
                type="button"
                onClick={() => setShowTransferForm((value) => !value)}
                aria-expanded={showTransferForm}
                aria-controls="transfer-notification-content"
                className="w-full flex items-center justify-between gap-4 text-left"
              >
                <span className="text-xl font-bold font-['Bricolage_Grotesque'] text-[#293241] flex items-center gap-2">
                  <Send className="w-5 h-5 text-[#C62828] shrink-0" />
                  Notify Us of Your Transfer
                </span>
                <ChevronDown className={`w-5 h-5 text-[#C62828] shrink-0 transition-transform ${showTransferForm ? 'rotate-180' : ''}`} />
              </button>

              {showTransferForm && (
                <div id="transfer-notification-content" className="mt-4">
                  <p className="text-sm text-[#293241] mb-5 font-medium leading-relaxed">
                    Already made a bank transfer? Fill out this form so our team can verify your contribution.
                  </p>

              {receiptSubmitted ? (

                <div className="border-2 border-[#0A0A0A] p-6 bg-[#00897B] text-white space-y-3">

                  <p className="font-extrabold text-lg flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    Transfer Notification Received!
                  </p>

                  <p className="text-sm font-medium text-white leading-relaxed">
                    Thank you for supporting ELI7 Foundation. Our team will
                    verify your transfer against our bank records.
                  </p>

                  <button
                    type="button"
                    onClick={() => setReceiptSubmitted(false)}
                    className="mt-3 bg-[#293241] text-white text-xs font-bold px-4 py-3 border-2 border-[#0A0A0A] hover:bg-[#C62828] transition-all"
                  >
                    Submit Another Notification
                  </button>

                </div>

              ) : (

                <form
                  onSubmit={handleTransferNotification}
                  className="space-y-5"
                >

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>
                      <label className={labelStyle}>
                        Your Full Name *
                      </label>

                      <input
                        type="text"
                        value={transferName}
                        onChange={(e) => setTransferName(e.target.value)}
                        placeholder="Enter your full name"
                        className={inputStyle}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelStyle}>
                        Your Email Address *
                      </label>

                      <input
                        type="email"
                        value={transferEmail}
                        onChange={(e) => setTransferEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputStyle}
                        required
                      />
                    </div>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>
                      <label className={labelStyle}>
                        Amount Transferred *
                      </label>

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        placeholder="e.g. 20000"
                        className={inputStyle}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelStyle}>
                        Currency *
                      </label>

                      <select
                        value={transferCurrency}
                        onChange={(e) => setTransferCurrency(e.target.value)}
                        className={inputStyle}
                      >
                        <option value="NGN">NGN (Naira)</option>
                        <option value="USD">USD (Dollar)</option>
                        <option value="GBP">GBP (Pounds)</option>
                      </select>
                    </div>

                  </div>

                  <div>
                    <label className={labelStyle}>
                      Purpose
                    </label>

                    <input
                      type="text"
                      value={transferPurpose}
                      onChange={(e) => setTransferPurpose(e.target.value)}
                      className={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReceipt}
                    className="bg-[#293241] text-white font-bold py-3.5 px-7 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:bg-[#C62828] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all uppercase text-xs sm:text-sm disabled:opacity-50 flex items-center gap-2"
                  >
                    {submittingReceipt ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting Notification...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Transfer Confirmation
                      </>
                    )}
                  </button>

                </form>

              )}
                </div>
              )}

            </div>

          </div>

        )}

      </div>

    </div>
  );
}
'use client';
import { useAdminPassword, adminPasswordHeader } from './password-context';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

import {
  ShieldCheck,
  Users,
  DollarSign,
  ArrowUpRight,
  RefreshCw,
  Heart,
  HandHeart,
  FolderKanban,
  Newspaper,
  Images,
  ShoppingBag,
  Package,
  Shirt,
  Settings,
  LayoutGrid,
  AlertCircle,
  CheckCircle2,
  Clock,
  Globe2,
  ExternalLink,
  Plus,
  Target,
} from 'lucide-react';

// ==================================================
// MANAGEMENT MODULES
// ==================================================

const managementModules = [
  {
    title: 'Donations & Pledges',
    description:
      'View, search, verify and manage donor records and payment statuses.',
    href: '/admin/donations',
    label: 'Core Ledger',
    icon: DollarSign,
    color: '#00897B',
    group: 'finance',
  },
  {
    title: 'Programs',
    description:
      'Create, update and manage ongoing and upcoming programs.',
    href: '/admin/programs',
    label: 'Our Work',
    icon: Target,
    color: '#00897B',
    group: 'content',
  },
  {
    title: 'Projects',
    description:
      'Manage humanitarian projects, outreach activities and project galleries.',
    href: '/admin/projects',
    label: 'Field Activities',
    icon: FolderKanban,
    color: '#293241',
    group: 'content',
  },
  {
    title: 'News & Articles',
    description:
      'Publish announcements, institutional engagements and foundation updates.',
    href: '/admin/news',
    label: 'Publications',
    icon: Newspaper,
    color: '#C62828',
    group: 'content',
  },
  {
    title: 'Impact Stories',
    description:
      'Review, approve, publish and manage stories of community impact.',
    href: '/admin/stories',
    label: 'Human Impact',
    icon: Heart,
    color: '#C62828',
    group: 'content',
  },
  {
    title: 'Gallery',
    description:
      'Manage photographs and visual documentation of foundation activities.',
    href: '/admin/gallery',
    label: 'Media Library',
    icon: Images,
    color: '#293241',
    group: 'content',
  },
  {
    title: 'Volunteer Applications',
    description:
      'Review volunteer submissions and community participation.',
    href: '/admin/volunteers',
    label: 'Community',
    icon: Users,
    color: '#00897B',
    group: 'community',
  },
  {
    title: 'Global Communities',
    description: 'Monitor community membership, progress reports and support requests worldwide.',
    href: '/admin/communities',
    label: 'Global Movement',
    icon: Globe2,
    color: '#00897B',
    group: 'community',
  },
  {
    title: 'Store Products',
    description:
      'Manage merchandise, product images, pricing, colours and availability.',
    href: '/admin/products',
    label: 'Support Store',
    icon: ShoppingBag,
    color: '#293241',
    group: 'commerce',
  },
  {
    title: 'Store Orders',
    description:
      'Review merchandise orders and manage fulfilment requests.',
    href: '/admin/orders',
    label: 'Merchandise',
    icon: Package,
    color: '#00897B',
    group: 'commerce',
  },
  {
    title: 'Make Love Contagious',
    description:
      'Manage personalized T-shirt requests, campaign artwork and order fulfilment.',
    href: '/admin/make-love-contagious',
    label: 'Global Movement',
    icon: Shirt,
    color: '#C62828',
    group: 'commerce',
  },
  {
    title: 'System Settings',
    description:
      'Manage bank accounts, support contacts and administrative preferences.',
    href: '/admin/settings',
    label: 'Configuration',
    icon: Settings,
    color: '#293241',
    group: 'system',
  },
];

const moduleGroups = [
  {
    id: 'finance',
    title: 'Finance & Contributions',
    description: 'Manage contributions and donor records.',
    icon: DollarSign,
  },
  {
    id: 'content',
    title: 'Content & Foundation Activities',
    description: 'Manage public-facing content and activities.',
    icon: LayoutGrid,
  },
  {
    id: 'community',
    title: 'Community & Engagement',
    description: 'Manage people connecting with the foundation.',
    icon: HandHeart,
  },
  {
    id: 'commerce',
    title: 'Store & Campaigns',
    description: 'Manage merchandise and campaign requests.',
    icon: ShoppingBag,
  },
  {
    id: 'system',
    title: 'System Administration',
    description: 'Manage administrative preferences.',
    icon: Settings,
  },
];

// ==================================================
// QUICK ACTIONS
// ==================================================

const quickActions = [
  {
    title: 'Manage Programs',
    href: '/admin/programs',
    icon: Target,
  },
  {
    title: 'Manage Projects',
    href: '/admin/projects',
    icon: FolderKanban,
  },
  {
    title: 'Publish News',
    href: '/admin/news',
    icon: Newspaper,
  },
  {
    title: 'Review Stories',
    href: '/admin/stories',
    icon: Heart,
  },
  {
    title: 'Global Communities',
    href: '/admin/communities',
    icon: Globe2,
  },
  {
    title: 'Campaign Orders',
    href: '/admin/make-love-contagious',
    icon: Shirt,
  },
  {
    title: 'Store Orders',
    href: '/admin/orders',
    icon: Package,
  },
];

// ==================================================
// PUBLIC WEBSITE SHORTCUTS
// ==================================================

const publicPages = [
  { title: 'Homepage', href: '/' },
  { title: 'Global Communities', href: '/communities' },
  { title: 'Our Programs', href: '/programs' },
  { title: 'Projects', href: '/projects' },
  { title: 'Our Impact', href: '/impact' },
  { title: 'News', href: '/news' },
  { title: 'Stories', href: '/stories' },
  { title: 'Support Store', href: '/store' },
  {
    title: 'Make Love Contagious',
    href: '/make-love-contagious',
  },
];

// ==================================================
// TYPES
// ==================================================

interface CampaignOrder {
  id: string;
  order_status: string;
}

interface CampaignResponse {
  orders?: CampaignOrder[];
  total?: number;
  pageSize?: number;
  error?: string;
}

interface DonationMetrics {
  totalAmount: number | null;
  totalCount: number | null;
  confirmedCount: number | null;
  pendingCount: number | null;
}

interface CampaignMetrics {
  total: number | null;
  pending: number | null;
}

// ==================================================
// SHARED STYLES
// ==================================================

const cardClass =
  'bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A]';

const headingClass =
  "font-extrabold font-['Bricolage_Grotesque'] text-[#293241]";

const campaignAdminUrl =
  '/api/make-love-contagious/admin';

// ==================================================
// FETCH CAMPAIGN METRICS THROUGH EXISTING ADMIN API
// ==================================================

async function fetchCampaignPage(
  page: number, password: string
): Promise<CampaignResponse> {
  const response = await fetch(
    `${campaignAdminUrl}?page=${page}`,
    {
      method: 'GET',
      credentials: 'same-origin',
      headers: { 'X-Admin-Password': adminPasswordHeader(password) },
      cache: 'no-store',
    }
  );

  if (!response.ok) {
    throw new Error(
      `Campaign API returned HTTP ${response.status}.`
    );
  }

  const result: CampaignResponse = await response.json();

  if (result.error) {
    throw new Error(result.error);
  }

  if (
    !Array.isArray(result.orders) ||
    typeof result.total !== 'number' ||
    !Number.isFinite(result.total) ||
    result.total < 0
  ) {
    throw new Error(
      'Unexpected campaign API response.'
    );
  }

  return result;
}

async function fetchCampaignMetrics(password: string): Promise<CampaignMetrics> {
  const firstPage = await fetchCampaignPage(1, password);

  const total = firstPage.total as number;
  const firstOrders = firstPage.orders || [];

  if (total === 0) {
    return {
      total: 0,
      pending: 0,
    };
  }

  const pageSize =
    typeof firstPage.pageSize === 'number' &&
    firstPage.pageSize > 0
      ? firstPage.pageSize
      : firstOrders.length;

  if (pageSize <= 0) {
    return {
      total,
      pending: null,
    };
  }

  const totalPages = Math.ceil(total / pageSize);

  // Prevent excessive requests from the dashboard.
  // Large order archives can still be reviewed
  // from the dedicated campaign management page.

  if (totalPages > 20) {
    return {
      total,
      pending: null,
    };
  }

  const orders = new Map<string, CampaignOrder>();

  firstOrders.forEach((order) => {
    orders.set(order.id, order);
  });

  try {
    for (let page = 2; page <= totalPages; page++) {
      const result = await fetchCampaignPage(page, password);

      (result.orders || []).forEach((order) => {
        orders.set(order.id, order);
      });
    }

    // Avoid reporting an incomplete pending count
    // if orders changed while pages were loading.

    if (orders.size !== total) {
      return {
        total,
        pending: null,
      };
    }

    const pending = Array.from(orders.values()).filter(
      (order) => order.order_status === 'pending'
    ).length;

    return {
      total,
      pending,
    };
  } catch (error) {
    console.error(
      'Unable to retrieve all campaign order pages:',
      error
    );

    return {
      total,
      pending: null,
    };
  }
}

// ==================================================
// FETCH DONATION METRICS
// ==================================================

async function fetchDonationMetrics(): Promise<DonationMetrics> {
  const [
    totalCountResult,
    confirmedCountResult,
    pendingCountResult,
  ] = await Promise.all([
    supabase
      .from('donations')
      .select('*', {
        count: 'exact',
        head: true,
      }),

    supabase
      .from('donations')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .in('payment_status', [
        'completed',
        'success',
      ]),

    supabase
      .from('donations')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('payment_status', 'pending'),
  ]);

  const totalCount = totalCountResult.error
    ? null
    : totalCountResult.count;

  const confirmedCount = confirmedCountResult.error
    ? null
    : confirmedCountResult.count;

  const pendingCount = pendingCountResult.error
    ? null
    : pendingCountResult.count;

  let totalAmount: number | null = null;

  if (confirmedCount === 0) {
    totalAmount = 0;
  } else if (confirmedCount !== null) {
    try {
      const pageSize = 500;

      let sum = 0;
      let fetchedCount = 0;

      for (
        let offset = 0;
        offset < confirmedCount;
        offset += pageSize
      ) {
        const { data, error } = await supabase
          .from('donations')
          .select('amount')
          .in('payment_status', [
            'completed',
            'success',
          ])
          .order('id', {
            ascending: true,
          })
          .range(
            offset,
            offset + pageSize - 1
          );

        if (error) {
          throw error;
        }

        const records = data || [];

        fetchedCount += records.length;

        sum += records.reduce(
          (acc, record) =>
            acc + Number(record.amount || 0),
          0
        );
      }

      if (
        fetchedCount === confirmedCount &&
        Number.isFinite(sum)
      ) {
        totalAmount = sum;
      }
    } catch (error) {
      console.error(
        'Donation amount calculation failed:',
        error
      );
    }
  }

  return {
    totalAmount,
    totalCount,
    confirmedCount,
    pendingCount,
  };
}

// ==================================================
// MAIN ADMIN DASHBOARD
// ==================================================

export default function AdminDashboardPage() {
  const apiPassword = useAdminPassword();
  const [donations, setDonations] =
    useState<DonationMetrics>({
      totalAmount: null,
      totalCount: null,
      confirmedCount: null,
      pendingCount: null,
    });

  const [campaign, setCampaign] =
    useState<CampaignMetrics>({
      total: null,
      pending: null,
    });

  const [loading, setLoading] = useState(true);

  const [donationError, setDonationError] =
    useState(false);

  const [campaignError, setCampaignError] =
    useState(false);

  const [lastSynced, setLastSynced] =
    useState<Date | null>(null);

  // ------------------------------------------------
  // SYNCHRONIZE DASHBOARD
  // ------------------------------------------------

  const fetchMetrics = async () => {
    setLoading(true);
    setDonationError(false);
    setCampaignError(false);

    try {
      const [
        donationResult,
        campaignResult,
      ] = await Promise.allSettled([
        fetchDonationMetrics(),
        fetchCampaignMetrics(apiPassword),
      ]);

      let hasError = false;

      // Donation metrics

      if (donationResult.status === 'fulfilled') {
        setDonations(donationResult.value);

        const incomplete = Object.values(
          donationResult.value
        ).some((value) => value === null);

        if (incomplete) {
          setDonationError(true);
          hasError = true;
        }
      } else {
        console.error(
          'Donation metrics error:',
          donationResult.reason
        );

        setDonations({
          totalAmount: null,
          totalCount: null,
          confirmedCount: null,
          pendingCount: null,
        });

        setDonationError(true);
        hasError = true;
      }

      // Campaign metrics

      if (campaignResult.status === 'fulfilled') {
        setCampaign(campaignResult.value);
      } else {
        console.error(
          'Campaign metrics error:',
          campaignResult.reason
        );

        setCampaign({
          total: null,
          pending: null,
        });

        setCampaignError(true);
        hasError = true;
      }

      if (!hasError) {
        setLastSynced(new Date());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  // ------------------------------------------------
  // METRIC FORMATTERS
  // ------------------------------------------------

  const formatCount = (
    value: number | null
  ) => {
    if (loading) return '...';
    if (value === null) return '—';

    return value.toLocaleString('en-NG');
  };

  const formatCurrency = (
    value: number | null
  ) => {
    if (loading) return '...';
    if (value === null) return '—';

    return `₦${value.toLocaleString('en-NG', {
      maximumFractionDigits: 2,
    })}`;
  };

  const financialMetrics = [
    {
      title: 'Total Confirmed Raised',
      value: formatCurrency(
        donations.totalAmount
      ),
      description:
        'From successful and completed donations',
      icon: DollarSign,
      color: '#00897B',
    },
    {
      title: 'Total Submissions',
      value: formatCount(
        donations.totalCount
      ),
      description:
        'All recorded donation submissions',
      icon: Users,
      color: '#C62828',
    },
    {
      title: 'Confirmed Donations',
      value: formatCount(
        donations.confirmedCount
      ),
      description:
        'Successfully completed contributions',
      icon: CheckCircle2,
      color: '#00897B',
    },
    {
      title: 'Pending Donations',
      value: formatCount(
        donations.pendingCount
      ),
      description:
        'Contributions awaiting confirmation',
      icon: Clock,
      color: '#B7791F',
    },
  ];

  // ==================================================
  // DASHBOARD INTERFACE
  // ==================================================

  return (
    <div className="min-h-screen py-8 md:py-12 px-4 md:px-8 max-w-7xl mx-auto space-y-8 md:space-y-10 bg-[#F4F1EA]">

      {/* ============================================
          TOP BANNER
      ============================================ */}

      <div className="bg-[#293241] text-[#FFFFFE] p-5 sm:p-8 border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A]">

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">

          <div className="space-y-3">

            <div className="flex flex-wrap items-center gap-2">

              <span className="bg-[#C62828] text-white text-[10px] font-bold uppercase px-2.5 py-1 border border-[#0A0A0A]">
                Secure Admin
              </span>

              <span className="text-xs font-medium text-white/70">
                Extend Love Initiative Foundation (ELI7)
              </span>

            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold font-['Bricolage_Grotesque'] tracking-tight">
              Command Center
            </h1>

            <p className="text-white/80 text-sm font-medium max-w-2xl leading-relaxed">
              Manage contributions, foundation activities,
              publications, community engagement,
              merchandise and humanitarian campaigns
              from one central administrative dashboard.
            </p>

          </div>

          <div className="flex flex-wrap items-center gap-3">

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#FFFFFE] text-[#293241] font-bold px-4 py-3 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all flex items-center gap-2 text-xs uppercase"
            >
              <Globe2 className="w-4 h-4" />
              View Website
            </Link>

            <button
              type="button"
              onClick={fetchMetrics}
              disabled={loading}
              className="bg-[#00897B] text-white font-bold px-4 py-3 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all flex items-center gap-2 text-xs uppercase disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  loading ? 'animate-spin' : ''
                }`}
              />

              {loading
                ? 'Syncing...'
                : 'Sync Metrics'}

            </button>

          </div>

        </div>

        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-2 text-xs text-white/70">

            <Clock className="w-3.5 h-3.5" />

            {loading
              ? 'Synchronizing dashboard data...'
              : lastSynced
                ? `Last successful sync: ${lastSynced.toLocaleString(
                    'en-NG'
                  )}`
                : 'Dashboard metrics not yet synchronized'}

          </div>

          <div className="flex items-center gap-2 text-xs font-bold">

            <span
              className={`w-2 h-2 rounded-full ${
                loading
                  ? 'bg-yellow-400 animate-pulse'
                  : donationError || campaignError
                    ? 'bg-yellow-400'
                    : 'bg-emerald-400'
              }`}
            />

            {loading
              ? 'Connecting'
              : donationError || campaignError
                ? 'Partial metrics available'
                : 'Metrics synchronized'}

          </div>

        </div>

      </div>

      {/* ============================================
          FINANCIAL OVERVIEW
      ============================================ */}

      <section className="space-y-4">

        <div className="flex items-center justify-between gap-4">

          <div>

            <h2 className={`${headingClass} text-xl md:text-2xl`}>
              Financial Overview
            </h2>

            <p className="text-xs text-gray-600 mt-1">
              Monitor incoming contributions and payment activity.
            </p>

          </div>

          <Link
            href="/admin/donations"
            className="flex items-center gap-1 text-xs font-bold text-[#00897B] hover:underline"
          >
            View Donations
            <ArrowUpRight className="w-4 h-4" />
          </Link>

        </div>

        {donationError && !loading && (

          <div
            role="alert"
            className="bg-amber-50 border border-amber-400 p-3 flex items-start gap-2 text-xs text-[#293241]"
          >
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />

            <p>
              Some financial metrics are temporarily
              unavailable. You can still access your
              donation management page.
            </p>
          </div>

        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">

          {financialMetrics.map((metric) => {

            const Icon = metric.icon;

            return (

              <div
                key={metric.title}
                className={`${cardClass} p-5 space-y-3`}
              >

                <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase text-[#0A0A0A]/70">

                  <span>{metric.title}</span>

                  <Icon
                    className="w-5 h-5 shrink-0"
                    style={{
                      color: metric.color,
                    }}
                  />

                </div>

                <div className={`${headingClass} text-3xl break-words`}>
                  {metric.value}
                </div>

                <p className="text-xs font-medium text-gray-500">
                  {metric.description}
                </p>

              </div>

            );

          })}

        </div>

      </section>

      {/* ============================================
          QUICK ACTIONS
      ============================================ */}

      <section className={`${cardClass} p-4 sm:p-6 space-y-5`}>

        <div className="flex items-center gap-3">

          <div className="bg-[#00897B] text-white w-10 h-10 flex items-center justify-center border-2 border-[#0A0A0A]">

            <Plus className="w-5 h-5" />

          </div>

          <div>

            <h2 className={`${headingClass} text-xl`}>
              Quick Actions
            </h2>

            <p className="text-xs text-gray-600">
              Access frequently used management tools.
            </p>

          </div>

        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">

          {quickActions.map((action) => {

            const Icon = action.icon;

            return (

              <Link
                key={action.title}
                href={action.href}
                className="group bg-[#F4F1EA] border-2 border-[#0A0A0A] p-3 sm:p-4 flex flex-col items-start gap-3 hover:bg-[#00897B] hover:text-white hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#0A0A0A] transition-all text-[#293241]"
              >

                <div className="w-full flex items-center justify-between">

                  <Icon className="w-5 h-5" />

                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />

                </div>

                <span className="text-xs sm:text-sm font-bold leading-tight">
                  {action.title}
                </span>

              </Link>

            );

          })}

        </div>

      </section>

      {/* ============================================
          MAKE LOVE CONTAGIOUS OVERVIEW
      ============================================ */}

      <section className="space-y-4">

        <div>

          <h2 className={`${headingClass} text-xl md:text-2xl`}>
            Campaign Overview
          </h2>

          <p className="text-xs text-gray-600 mt-1">
            Monitor personalized campaign merchandise requests.
          </p>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Campaign Main Card */}

          <div className="bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] p-5 sm:p-6 space-y-4">

            <div className="flex items-center justify-between">

              <span className="bg-[#FFFFFE] text-[#293241] border border-[#0A0A0A] px-2 py-1 text-[10px] font-bold uppercase">
                Global Movement
              </span>

              <Shirt className="w-6 h-6" />

            </div>

            <h3 className="text-2xl md:text-3xl font-extrabold font-['Bricolage_Grotesque'] leading-tight">
              Make Love Contagious.
            </h3>

            <p className="text-sm text-white/85 leading-relaxed">
              Manage personalized T-shirt requests
              and support a movement that makes
              kindness visible.
            </p>

            <Link
              href="/admin/make-love-contagious"
              className="inline-flex items-center justify-center gap-2 bg-[#FFFFFE] text-[#293241] border-2 border-[#0A0A0A] px-4 py-2.5 text-xs font-bold shadow-[3px_3px_0px_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
            >
              Manage Campaign
              <ArrowUpRight className="w-4 h-4" />
            </Link>

          </div>

          {/* Total Campaign Orders */}

          <Link
            href="/admin/make-love-contagious"
            className={`${cardClass} p-6 flex flex-col justify-between gap-5 hover:-translate-y-0.5 transition-all group`}
          >

            <div className="flex items-center justify-between gap-2">

              <span className="text-xs font-bold uppercase text-[#293241]/70">
                Total Campaign Orders
              </span>

              <Package className="w-5 h-5 text-[#00897B]" />

            </div>

            <div className={`${headingClass} text-5xl`}>
              {formatCount(campaign.total)}
            </div>

            <div className="flex items-center justify-between gap-3">

              <p className="text-xs text-gray-500">
                {campaignError
                  ? 'Open campaign to review orders'
                  : 'All personalized T-shirt requests'}
              </p>

              <ArrowUpRight className="w-4 h-4 group-hover:scale-110 transition-transform" />

            </div>

          </Link>

          {/* Pending Campaign Orders */}

          <Link
            href="/admin/make-love-contagious"
            className={`${cardClass} p-6 flex flex-col justify-between gap-5 hover:-translate-y-0.5 transition-all group`}
          >

            <div className="flex items-center justify-between gap-2">

              <span className="text-xs font-bold uppercase text-[#293241]/70">
                Pending Campaign Orders
              </span>

              <Clock className="w-5 h-5 text-amber-600" />

            </div>

            <div className={`${headingClass} text-5xl`}>
              {formatCount(campaign.pending)}
            </div>

            <div className="flex items-center justify-between gap-3">

              <p className="text-xs text-gray-500">
                {!loading && campaign.pending === null
                  ? 'Review pending requests in campaign manager'
                  : 'Requests awaiting processing'}
              </p>

              <ArrowUpRight className="w-4 h-4 group-hover:scale-110 transition-transform" />

            </div>

          </Link>

        </div>

        {campaignError && !loading && (

          <div className="flex items-start gap-2 text-xs text-[#293241]/70">

            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />

            <p>
              Campaign summary is temporarily unavailable.
              The campaign management module remains
              accessible.
            </p>

          </div>

        )}

      </section>

      {/* GLOBAL COMMUNITIES OVERVIEW */}
      <section className={`${cardClass} p-5 sm:p-6 space-y-4`}>
        <div className="flex items-center gap-3">
          <div className="bg-[#00897B] text-white w-10 h-10 flex items-center justify-center border-2 border-[#0A0A0A]">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`${headingClass} text-xl md:text-2xl`}>Global Communities</h2>
            <p className="text-xs text-gray-600 mt-1">Born in Nigeria. Built for Humanity.</p>
          </div>
        </div>
        <p className="text-sm text-[#293241] leading-relaxed">
          Monitor community submissions, membership growth, progress reports and support needs worldwide.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/communities" className="inline-flex items-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] px-4 py-3 text-xs font-bold shadow-[3px_3px_0px_#0A0A0A]">
            Manage Communities <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link href="/communities" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#F4F1EA] text-[#293241] border-2 border-[#0A0A0A] px-4 py-3 text-xs font-bold shadow-[3px_3px_0px_#0A0A0A]">
            View Public Page <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ============================================
          MANAGEMENT MODULES
      ============================================ */}

      <section className="space-y-7">

        <div className="border-b-2 border-[#0A0A0A] pb-4">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 bg-[#293241] text-white border-2 border-[#0A0A0A] flex items-center justify-center">

              <LayoutGrid className="w-5 h-5" />

            </div>

            <div>

              <h2 className={`${headingClass} text-2xl`}>
                Management Modules
              </h2>

              <p className="text-xs text-gray-600 mt-1">
                Access and manage all areas of the
                foundation&apos;s platform.
              </p>

            </div>

          </div>

        </div>

        {moduleGroups.map((group) => {

          const GroupIcon = group.icon;

          const modules = managementModules.filter(
            (module) => module.group === group.id
          );

          return (

            <div
              key={group.id}
              className="space-y-4"
            >

              <div className="flex items-start gap-3">

                <GroupIcon className="w-5 h-5 text-[#00897B] mt-0.5 shrink-0" />

                <div>

                  <h3 className={`${headingClass} text-lg`}>
                    {group.title}
                  </h3>

                  <p className="text-xs text-gray-600 mt-1">
                    {group.description}
                  </p>

                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5">

                {modules.map((module) => {

                  const Icon = module.icon;

                  return (

                    <Link
                      key={module.title}
                      href={module.href}
                      className="group bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-5 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#0A0A0A] transition-all flex flex-col justify-between gap-4"
                    >

                      <div className="space-y-4">

                        <div className="flex items-center justify-between gap-3">

                          <div
                            style={{
                              backgroundColor:
                                module.color,
                            }}
                            className="w-10 h-10 border-2 border-[#0A0A0A] flex items-center justify-center text-white shrink-0"
                          >

                            <Icon className="w-5 h-5" />

                          </div>

                          <span
                            style={{
                              backgroundColor:
                                module.color,
                            }}
                            className="text-white text-[9px] font-bold uppercase px-2 py-1 border border-[#0A0A0A]"
                          >
                            {module.label}
                          </span>

                        </div>

                        <div className="space-y-2">

                          <h4 className="text-xl font-bold font-['Bricolage_Grotesque'] text-[#293241] leading-tight">
                            {module.title}
                          </h4>

                          <p className="text-xs text-gray-600 font-medium leading-relaxed">
                            {module.description}
                          </p>

                        </div>

                      </div>

                      <div className="pt-3 border-t border-[#0A0A0A]/15 flex items-center justify-between">

                        <span className="text-xs font-bold text-[#00897B]">
                          Open Module
                        </span>

                        <ArrowUpRight className="w-5 h-5 text-[#0A0A0A] group-hover:scale-110 transition-transform" />

                      </div>

                    </Link>

                  );

                })}

              </div>

            </div>

          );

        })}

      </section>

      {/* ============================================
          PUBLIC WEBSITE SHORTCUTS
      ============================================ */}

      <section className={`${cardClass} p-5 sm:p-6 space-y-5`}>

        <div className="flex items-center gap-3">

          <div className="bg-[#293241] text-white w-10 h-10 flex items-center justify-center border-2 border-[#0A0A0A]">

            <Globe2 className="w-5 h-5" />

          </div>

          <div>

            <h2 className={`${headingClass} text-xl`}>
              Public Website
            </h2>

            <p className="text-xs text-gray-600">
              Quickly review your live public-facing pages.
            </p>

          </div>

        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

          {publicPages.map((page) => (

            <Link
              key={page.href}
              href={page.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#F4F1EA] border border-[#0A0A0A] px-3 py-3 flex items-center justify-between gap-2 hover:bg-[#293241] hover:text-white transition-colors text-[#293241]"
            >

              <span className="text-xs font-bold">
                {page.title}
              </span>

              <ExternalLink className="w-3.5 h-3.5 shrink-0" />

            </Link>

          ))}

        </div>

      </section>

      {/* ============================================
          SYSTEM CONNECTION
      ============================================ */}

      <section className={`${cardClass} p-5 sm:p-6`}>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

          <div className="flex items-start gap-3">

            <div className="w-11 h-11 bg-[#293241] text-white border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">

              <ShieldCheck className="w-6 h-6" />

            </div>

            <div className="space-y-1">

              <h3 className={`${headingClass} text-lg`}>
                System Connection
              </h3>

              <p className="text-xs text-gray-600 max-w-xl leading-relaxed">
                Financial metrics are retrieved from
                Supabase. Campaign metrics are retrieved
                through the existing campaign
                administration API.
              </p>

            </div>

          </div>

          <span
            className={`inline-flex items-center gap-2 border px-3 py-2 text-xs font-bold ${
              loading
                ? 'bg-yellow-50 text-yellow-700 border-yellow-300'
                : donationError || campaignError
                  ? 'bg-amber-50 text-amber-700 border-amber-300'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-300'
            }`}
          >

            <span
              className={`w-2 h-2 rounded-full ${
                loading
                  ? 'bg-yellow-500 animate-pulse'
                  : donationError || campaignError
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
              }`}
            />

            {loading
              ? 'Connecting'
              : donationError || campaignError
                ? 'Partial Data Available'
                : 'Data Connection Active'}

          </span>

        </div>

      </section>

      {/* ============================================
          ADMIN FOOTER
      ============================================ */}

      <div className="border-t-2 border-[#0A0A0A] pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">

        <div className="space-y-1">

          <p className="text-xs font-bold text-[#293241]">
            ELI7 Foundation — Administrative Command Center
          </p>

          <p className="text-[11px] text-gray-500">
            Extend Love Initiative Humanitarian Foundation.
          </p>

        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-[#00897B]">

          <Heart className="w-4 h-4" />

          Together, We Make Inclusion Real.

        </div>

      </div>

    </div>
  );
}
'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

import {
  Globe,
  Users,
  MapPin,
  Target,
  TrendingUp,
  HeartHandshake,
  Search,
  RefreshCw,
  Download,
  ArrowLeft,
  ArrowUpRight,
  Mail,
  Phone,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  ExternalLink,
  FileText,
  Copy,
  Check,
  X,
} from 'lucide-react';

// ==================================================
// TYPES
// ==================================================

interface SocialLinks {
  instagram_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
  tiktok_url: string | null;
  website_url: string | null;
  other_social_url: string | null;
}

interface Community extends SocialLinks {
  public_listing: boolean;
  public_email: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  how_to_join: string | null;

  id: string;
  community_reference: string;
  community_name: string;
  country: string;
  city: string;
  community_stage: string;
  coordinator_name: string;
  email: string;
  phone: string | null;
  current_members: number;
  target_members: number | null;
  start_date: string | null;
  focus_areas: string[];
  community_plans: string;
  community_structure: string | null;
  support_needed: string | null;
  consent: boolean;
  created_at: string;
}

interface CommunityUpdate extends SocialLinks {
  public_contact_consent: boolean;
  public_email: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  how_to_join: string | null;

  id: string;
  community_reference: string;
  submitted_by: string;
  email: string;
  current_members: number;
  target_members: number | null;
  people_reached: number;
  activities_completed: string;
  achievements: string | null;
  challenges: string | null;
  upcoming_activities: string | null;
  support_needed: string | null;
  created_at: string;
}

interface CommunityRecord extends Community {
  updates: CommunityUpdate[];
  latestMembers: number;
  latestTarget: number;
  growth: number;
  totalReached: number;
  latestSupport: string | null;
  latestActivity: string;
  resolvedSocials: SocialLinks;
}

// ==================================================
// STYLES
// ==================================================

const CARD =
  'bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A]';

const HEADING =
  "font-extrabold text-[#293241] font-['Bricolage_Grotesque']";

const INPUT =
  'w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-3 text-sm text-[#293241] outline-none focus:border-[#00897B] transition-colors';

const BUTTON =
  'inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed';

const SOCIAL_FIELDS = [
  { key: 'instagram_url', label: 'Instagram' },
  { key: 'facebook_url', label: 'Facebook' },
  { key: 'linkedin_url', label: 'LinkedIn' },
  { key: 'tiktok_url', label: 'TikTok' },
  { key: 'website_url', label: 'Website' },
  { key: 'other_social_url', label: 'Other Link' },
] as const;

// ==================================================
// HELPERS
// ==================================================

function formatDate(value: string | null) {
  if (!value) return 'Not specified';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Not specified';
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function stageLabel(stage: string) {
  switch (stage) {
    case 'planning':
      return 'Planning';
    case 'started':
      return 'Started';
    case 'existing':
      return 'Existing Community';
    default:
      return stage;
  }
}

function stageColor(stage: string) {
  switch (stage) {
    case 'planning':
      return '#D97706';
    case 'started':
      return '#00897B';
    case 'existing':
      return '#7C3AED';
    default:
      return '#293241';
  }
}

function safeUrl(value: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (
      url.protocol === 'https:' ||
      url.protocol === 'http:'
    ) {
      return url.href;
    }

    return null;
  } catch {
    return null;
  }
}

function csvValue(value: unknown) {
  let text = String(value ?? '');

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

async function fetchAll<T>(table: string): Promise<T[]> {
  const pageSize = 500;
  const records: T[] = [];

  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) throw error;

    const page = (data || []) as T[];

    records.push(...page);

    if (page.length < pageSize) break;

    from += pageSize;
  }

  return records;
}

// ==================================================
// REUSABLE COMPONENTS
// ==================================================

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-[#293241]/60 mb-1">
        {label}
      </p>

      <p className="text-sm text-[#293241] font-medium break-words whitespace-pre-wrap">
        {value ?? 'Not provided'}
      </p>
    </div>
  );
}

function TextSection({
  title,
  value,
}: {
  title: string;
  value: string | null;
}) {
  if (!value) return null;

  return (
    <div className="bg-[#F4F1EA] border border-[#0A0A0A] p-4">
      <h4 className="text-sm font-bold text-[#293241] mb-2">
        {title}
      </h4>

      <p className="text-sm text-[#293241]/85 leading-relaxed whitespace-pre-wrap break-words">
        {value}
      </p>
    </div>
  );
}

function SocialAccounts({
  links,
}: {
  links: SocialLinks;
}) {
  const available = SOCIAL_FIELDS.filter(
    (field) => safeUrl(links[field.key])
  );

  if (!available.length) {
    return (
      <p className="text-sm text-[#293241]/60">
        No social media links provided.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {available.map((field) => (
        <a
          key={field.key}
          href={safeUrl(links[field.key])!}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-[#FFFFFE] px-3 py-2 text-xs font-bold text-[#293241] hover:bg-[#00897B] hover:text-white transition-colors"
        >
          {field.label}
          <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </div>
  );
}

// ==================================================
// MAIN PAGE
// ==================================================

export default function AdminCommunitiesPage() {
  const [communities, setCommunities] =
    useState<Community[]>([]);

  const [updates, setUpdates] =
    useState<CommunityUpdate[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [supportOnly, setSupportOnly] = useState(false);

  const [expandedCommunity, setExpandedCommunity] =
    useState<string | null>(null);

  const [expandedUpdates, setExpandedUpdates] =
    useState<string[]>([]);

  const [copiedReference, setCopiedReference] =
    useState<string | null>(null);

  const [lastSynced, setLastSynced] =
    useState<Date | null>(null);

  const [page, setPage] = useState(1);

  const PAGE_SIZE = 12;

  // ==================================================
  // FETCH DATABASE RECORDS
  // ==================================================

  const fetchCommunities = async () => {
    setLoading(true);
    setError('');

    try {
      const [communityData, updateData] =
        await Promise.all([
          fetchAll<Community>('global_communities'),
          fetchAll<CommunityUpdate>('community_updates'),
        ]);

      setCommunities(communityData);
      setUpdates(updateData);
      setLastSynced(new Date());

    } catch (fetchError) {
      console.error(
        'Global communities fetch error:',
        fetchError
      );

      setError(
        'Unable to retrieve community records. Please check the Supabase connection and database read permissions.'
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, []);

  // ==================================================
  // COMBINE COMMUNITIES WITH THEIR PROGRESS REPORTS
  // ==================================================

  const communityRecords = useMemo<CommunityRecord[]>(() => {
    const updateMap = new Map<string, CommunityUpdate[]>();

    updates.forEach((update) => {
      const existing =
        updateMap.get(update.community_reference) || [];

      existing.push(update);

      updateMap.set(
        update.community_reference,
        existing
      );
    });

    return communities.map((community) => {
      const history = [
        ...(updateMap.get(
          community.community_reference
        ) || []),
      ].sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      const latest = history[0];

      const latestMembers =
        latest?.current_members ??
        community.current_members;

      const latestTarget =
        history.find(
          (item) => item.target_members !== null
        )?.target_members ??
        community.target_members ??
        0;

      const resolvedSocials = {} as SocialLinks;

      SOCIAL_FIELDS.forEach((field) => {
        resolvedSocials[field.key] =
          history.find(
            (item) => safeUrl(item[field.key])
          )?.[field.key] ??
          community[field.key] ??
          null;
      });

      return {
        ...community,

        updates: history,

        latestMembers,

        latestTarget,

        growth:
          latestMembers - community.current_members,

        totalReached: history.reduce(
          (sum, item) =>
            sum + Number(item.people_reached || 0),
          0
        ),

        latestSupport:
          history.find(
            (item) => item.support_needed?.trim()
          )?.support_needed ??
          community.support_needed,

        latestActivity:
          latest?.created_at || community.created_at,

        resolvedSocials,
      };
    });
  }, [communities, updates]);

  // ==================================================
  // STATISTICS
  // ==================================================

  const statistics = useMemo(() => {
    const countries = new Set(
      communityRecords
        .map((item) =>
          item.country.trim().toLowerCase()
        )
        .filter(Boolean)
    );

    return {
      totalCommunities: communityRecords.length,

      countries: countries.size,

      currentMembers: communityRecords.reduce(
        (sum, item) => sum + item.latestMembers,
        0
      ),

      targetMembers: communityRecords.reduce(
        (sum, item) => sum + item.latestTarget,
        0
      ),

      startingMembers: communityRecords.reduce(
        (sum, item) => sum + item.current_members,
        0
      ),

      progressReports: updates.length,

      peopleReached: communityRecords.reduce(
        (sum, item) => sum + item.totalReached,
        0
      ),

      supportRequests: communityRecords.filter(
        (item) => Boolean(item.latestSupport)
      ).length,
    };
  }, [communityRecords, updates]);

  const countryOptions = useMemo(() => {
    const countries = new Map<string, string>();

    communityRecords.forEach((item) => {
      const name = item.country.trim();

      if (name) {
        countries.set(name.toLowerCase(), name);
      }
    });

    return Array.from(countries.values()).sort(
      (a, b) => a.localeCompare(b)
    );
  }, [communityRecords]);

  // ==================================================
  // FILTERING AND SEARCH
  // ==================================================

  const filteredCommunities = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = communityRecords.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.community_name,
          item.community_reference,
          item.country,
          item.city,
          item.coordinator_name,
          item.email,
          ...(item.focus_areas || []),
        ].some((value) =>
          value?.toLowerCase().includes(query)
        );

      const matchesCountry =
        countryFilter === 'all' ||
        item.country.trim().toLowerCase() ===
          countryFilter.toLowerCase();

      const matchesStage =
        stageFilter === 'all' ||
        item.community_stage === stageFilter;

      const matchesSupport =
        !supportOnly || Boolean(item.latestSupport);

      return (
        matchesSearch &&
        matchesCountry &&
        matchesStage &&
        matchesSupport
      );
    });

    return result.sort((a, b) => {
      switch (sortBy) {
        case 'members':
          return b.latestMembers - a.latestMembers;

        case 'growth':
          return b.growth - a.growth;

        case 'name':
          return a.community_name.localeCompare(
            b.community_name
          );

        case 'oldest':
          return (
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
          );

        default:
          return (
            new Date(b.latestActivity).getTime() -
            new Date(a.latestActivity).getTime()
          );
      }
    });
  }, [
    communityRecords,
    search,
    countryFilter,
    stageFilter,
    sortBy,
    supportOnly,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    countryFilter,
    stageFilter,
    sortBy,
    supportOnly,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCommunities.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleCommunities =
    filteredCommunities.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE
    );

  // ==================================================
  // ACTIONS
  // ==================================================

  const toggleCommunity = (id: string) => {
    setExpandedCommunity((previous) =>
      previous === id ? null : id
    );
  };

  const toggleUpdate = (id: string) => {
    setExpandedUpdates((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const copyReference = async (reference: string) => {
    try {
      await navigator.clipboard.writeText(reference);

      setCopiedReference(reference);

      setTimeout(
        () => setCopiedReference(null),
        2000
      );
    } catch {
      window.alert(
        'Please select and copy the reference manually.'
      );
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCountryFilter('all');
    setStageFilter('all');
    setSortBy('recent');
    setSupportOnly(false);
    setPage(1);
  };

  // ==================================================
  // CSV EXPORT
  // ==================================================

  const downloadCSV = (
    filename: string,
    rows: unknown[][]
  ) => {
    const csv = rows
      .map((row) => row.map(csvValue).join(','))
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = filename;

    document.body.appendChild(anchor);

    anchor.click();
    anchor.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportCommunities = () => {
    const headers = [
      'Community Reference',
      'Community Name',
      'Country',
      'City',
      'Stage',
      'Coordinator',
      'Email',
      'Phone',
      'Starting Members',
      'Current Members',
      'Membership Goal',
      'Membership Growth',
      'Reported People Reached',
      'Progress Reports',
      'Start Date',
      'Focus Areas',
      'Community Plans',
      'Community Structure',
      'Support Needed',
      'Instagram',
      'Facebook',
      'LinkedIn',
      'TikTok',
      'Website',
      'Other Social Link',
      'Submitted At',
      'Latest Activity',
    ];

    const rows = filteredCommunities.map((item) => [
      item.community_reference,
      item.community_name,
      item.country,
      item.city,
      stageLabel(item.community_stage),
      item.coordinator_name,
      item.email,
      item.phone,
      item.current_members,
      item.latestMembers,
      item.latestTarget,
      item.growth,
      item.totalReached,
      item.updates.length,
      item.start_date,
      (item.focus_areas || []).join('; '),
      item.community_plans,
      item.community_structure,
      item.latestSupport,
      item.resolvedSocials.instagram_url,
      item.resolvedSocials.facebook_url,
      item.resolvedSocials.linkedin_url,
      item.resolvedSocials.tiktok_url,
      item.resolvedSocials.website_url,
      item.resolvedSocials.other_social_url,
      item.created_at,
      item.latestActivity,
    ]);

    downloadCSV(
      `ELI7-Global-Communities-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`,
      [headers, ...rows]
    );
  };

  const exportUpdates = () => {
    const references = new Set(
      filteredCommunities.map(
        (item) => item.community_reference
      )
    );

    const headers = [
      'Community Reference',
      'Submitted By',
      'Email',
      'Current Members',
      'Target Members',
      'People Reached',
      'Activities',
      'Achievements',
      'Challenges',
      'Upcoming Activities',
      'Support Needed',
      'Instagram',
      'Facebook',
      'LinkedIn',
      'TikTok',
      'Website',
      'Other Social Link',
      'Submitted At',
    ];

    const rows = updates
      .filter((item) =>
        references.has(item.community_reference)
      )
      .map((item) => [
        item.community_reference,
        item.submitted_by,
        item.email,
        item.current_members,
        item.target_members,
        item.people_reached,
        item.activities_completed,
        item.achievements,
        item.challenges,
        item.upcoming_activities,
        item.support_needed,
        item.instagram_url,
        item.facebook_url,
        item.linkedin_url,
        item.tiktok_url,
        item.website_url,
        item.other_social_url,
        item.created_at,
      ]);

    downloadCSV(
      `ELI7-Community-Progress-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`,
      [headers, ...rows]
    );
  };

  // ==================================================
  // METRIC CARDS
  // ==================================================

  const metricCards = [
    {
      title: 'Total Communities',
      value: statistics.totalCommunities,
      icon: Globe,
      color: '#00897B',
    },
    {
      title: 'Countries Represented',
      value: statistics.countries,
      icon: MapPin,
      color: '#C62828',
    },
    {
      title: 'Current Members',
      value: statistics.currentMembers,
      icon: Users,
      color: '#293241',
    },
    {
      title: 'Membership Goals',
      value: statistics.targetMembers,
      icon: Target,
      color: '#7C3AED',
    },
    {
      title: 'Progress Reports',
      value: statistics.progressReports,
      icon: TrendingUp,
      color: '#0284C7',
    },
    {
      title: 'Communities Requesting Support',
      value: statistics.supportRequests,
      icon: HeartHandshake,
      color: '#D97706',
    },
  ];

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <main className="space-y-8 pb-12">

      {/* BACK NAVIGATION */}

      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#293241] hover:text-[#00897B]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Command Center
      </Link>

      {/* HEADER */}

      <section className="bg-[#293241] text-white border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] p-6 md:p-9">

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">

          <div>

            <span className="inline-flex items-center gap-2 bg-[#00897B] px-3 py-2 text-xs font-bold uppercase tracking-wider border border-[#0A0A0A] mb-4">

              <Globe className="w-4 h-4" />

              ELI7 Global Movement

            </span>

            <h1 className="text-3xl md:text-5xl font-extrabold font-['Bricolage_Grotesque']">
              Global Communities.
            </h1>

            <p className="text-sm md:text-base text-white/80 mt-3 max-w-2xl leading-relaxed">
              Monitor community growth, activities,
              objectives and engagement across the world.
              One Foundation. One Vision.
              A World of Communities.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <Link
              href="/communities"
              target="_blank"
              rel="noopener noreferrer"
              className={`${BUTTON} bg-[#FFFFFE] text-[#293241]`}
            >
              Public Page
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <button
              onClick={fetchCommunities}
              disabled={loading}
              className={`${BUTTON} bg-[#00897B] text-white`}
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  loading ? 'animate-spin' : ''
                }`}
              />

              Refresh Data

            </button>

          </div>

        </div>

        {lastSynced && (
          <p className="text-xs text-white/60 mt-5">
            Last synchronized:{' '}
            {lastSynced.toLocaleString()}
          </p>
        )}

      </section>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="bg-[#FFFFFE] border-2 border-[#C62828] p-5 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-[#C62828] shrink-0" />

          <div>
            <p className="text-sm font-bold text-[#C62828]">
              Database Connection Notice
            </p>

            <p className="text-sm text-[#293241] mt-2">
              {error}
            </p>

            {lastSynced && (
              <p className="text-xs text-[#293241]/70 mt-2">
                Previously loaded data may be outdated.
              </p>
            )}
          </div>
        </div>
      )}

      {/* STATISTICS */}

      <section>

        <h2 className={`${HEADING} text-xl md:text-2xl mb-5`}>
          Global Overview
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">

          {metricCards.map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.title}
                className={`${CARD} p-4 md:p-5`}
              >

                <div
                  style={{
                    backgroundColor: metric.color,
                  }}
                  className="w-10 h-10 border-2 border-[#0A0A0A] text-white flex items-center justify-center mb-4"
                >
                  <Icon className="w-5 h-5" />
                </div>

                <p
                  style={{ color: metric.color }}
                  className="text-2xl md:text-3xl font-extrabold"
                >
                  {loading || (error && !lastSynced)
                    ? '—'
                    : metric.value.toLocaleString()}
                </p>

                <p className="text-xs md:text-sm font-bold text-[#293241] mt-2">
                  {metric.title}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* GROWTH OVERVIEW */}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <div className={`${CARD} p-6`}>

          <div className="flex items-center gap-3 mb-5">

            <TrendingUp className="w-6 h-6 text-[#00897B]" />

            <h3 className={`${HEADING} text-xl`}>
              Membership Growth
            </h3>

          </div>

          <div className="grid grid-cols-3 gap-3">

            {[
              {
                label: 'Starting Members',
                value: statistics.startingMembers,
              },
              {
                label: 'Current Members',
                value: statistics.currentMembers,
              },
              {
                label: 'Net Growth',
                value:
                  statistics.currentMembers -
                  statistics.startingMembers,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-[#F4F1EA] border border-[#0A0A0A] p-3"
              >

                <p className="text-xl md:text-2xl font-extrabold text-[#00897B]">
                  {loading || (error && !lastSynced)
                    ? '—'
                    : item.value.toLocaleString()}
                </p>

                <p className="text-xs text-[#293241] mt-2">
                  {item.label}
                </p>

              </div>
            ))}

          </div>

        </div>

        <div className="bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] p-6">

          <HeartHandshake className="w-8 h-8 mb-4" />

          <p className="text-3xl md:text-4xl font-extrabold">
            {loading || (error && !lastSynced)
              ? '—'
              : statistics.peopleReached.toLocaleString()}
          </p>

          <h3 className="text-lg font-bold mt-2">
            Reported People Reached
          </h3>

          <p className="text-xs text-white/80 mt-3 leading-relaxed">
            Combined reach reported by communities
            through their progress updates.
            Figures are self-reported and may include
            repeat beneficiaries.
          </p>

        </div>

      </section>

      {/* COMMUNITY DIRECTORY */}

      <section className={`${CARD} p-5 md:p-7`}>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">

          <div>

            <h2 className={`${HEADING} text-2xl`}>
              Community Directory
            </h2>

            <p className="text-sm text-[#293241]/65 mt-2">
              View community notifications and
              subsequent progress reports.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={exportCommunities}
              disabled={
                loading ||
                Boolean(error) ||
                !filteredCommunities.length
              }
              className={`${BUTTON} bg-[#00897B] text-white`}
            >
              <Download className="w-4 h-4" />
              Export Communities
            </button>

            <button
              onClick={exportUpdates}
              disabled={
                loading ||
                Boolean(error) ||
                !filteredCommunities.some(
                  (item) => item.updates.length
                )
              }
              className={`${BUTTON} bg-[#293241] text-white`}
            >
              <FileText className="w-4 h-4" />
              Export Reports
            </button>

          </div>

        </div>

        {/* FILTERS */}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

          <div className="relative">

            <Search className="absolute left-3 top-3.5 w-4 h-4 text-[#293241]/50" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search communities..."
              className={`${INPUT} pl-10`}
            />

          </div>

          <select
            value={countryFilter}
            onChange={(event) =>
              setCountryFilter(event.target.value)
            }
            className={INPUT}
            aria-label="Filter by country"
          >

            <option value="all">
              All Countries
            </option>

            {countryOptions.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}

          </select>

          <select
            value={stageFilter}
            onChange={(event) =>
              setStageFilter(event.target.value)
            }
            className={INPUT}
            aria-label="Filter by community stage"
          >
            <option value="all">All Stages</option>
            <option value="planning">Planning</option>
            <option value="started">Started</option>
            <option value="existing">
              Existing Communities
            </option>
          </select>

          <select
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value)
            }
            className={INPUT}
            aria-label="Sort communities"
          >
            <option value="recent">
              Latest Activity
            </option>
            <option value="oldest">
              Oldest Communities
            </option>
            <option value="members">
              Highest Membership
            </option>
            <option value="growth">
              Highest Growth
            </option>
            <option value="name">
              Community Name
            </option>
          </select>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-5">

          <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-bold text-[#293241]">

            <input
              type="checkbox"
              checked={supportOnly}
              onChange={(event) =>
                setSupportOnly(event.target.checked)
              }
              className="w-4 h-4 accent-[#00897B]"
            />

            Communities requesting support

          </label>

          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#C62828]"
          >
            <X className="w-4 h-4" />
            Clear Filters
          </button>

        </div>

      </section>

      {/* LOADING STATE */}

      {loading ? (

        <div className={`${CARD} p-14 text-center`}>

          <Loader2 className="w-9 h-9 text-[#00897B] animate-spin mx-auto mb-4" />

          <p className="text-sm font-bold text-[#293241]">
            Loading global communities...
          </p>

        </div>

      ) : error && !lastSynced ? (

        <div className={`${CARD} p-12 text-center`}>

          <AlertCircle className="w-10 h-10 text-[#C62828] mx-auto mb-4" />

          <h3 className={`${HEADING} text-xl`}>
            Community Records Unavailable
          </h3>

          <p className="text-sm text-[#293241]/70 mt-3">
            Check the database permissions and refresh.
          </p>

          <button
            onClick={fetchCommunities}
            className={`${BUTTON} bg-[#293241] text-white mt-5`}
          >
            Try Again
          </button>

        </div>

      ) : !visibleCommunities.length ? (

        <div className={`${CARD} p-12 text-center`}>

          <Globe className="w-12 h-12 text-[#00897B] mx-auto mb-5" />

          <h3 className={`${HEADING} text-2xl`}>
            No Communities Found
          </h3>

          <p className="text-sm text-[#293241]/70 mt-3">
            {communityRecords.length
              ? 'No communities match your current filters.'
              : 'No community records are visible to the current database connection.'}
          </p>

        </div>

      ) : (

        <section className="space-y-5">

          <p className="text-xs font-bold text-[#293241]/70">
            Showing {visibleCommunities.length} of{' '}
            {filteredCommunities.length} communities
          </p>

          {visibleCommunities.map((community) => {

            const expanded =
              expandedCommunity === community.id;

            const progress =
              community.latestTarget > 0
                ? Math.round(
                    (
                      community.latestMembers /
                      community.latestTarget
                    ) * 100
                  )
                : 0;

            const phone = community.phone
              ?.replace(/\D/g, '');

            return (

              <article
                key={community.id}
                className={CARD}
              >

                {/* COMMUNITY HEADER */}

                <div className="p-5 md:p-6">

                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">

                    <div className="flex items-start gap-4 min-w-0">

                      <div className="w-12 h-12 bg-[#00897B] text-white border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">

                        <Globe className="w-6 h-6" />

                      </div>

                      <div className="min-w-0">

                        <div className="flex flex-wrap items-center gap-2 mb-2">

                          <span
                            style={{
                              backgroundColor: stageColor(
                                community.community_stage
                              ),
                            }}
                            className="text-[10px] uppercase font-bold text-white px-2 py-1"
                          >
                            {stageLabel(
                              community.community_stage
                            )}
                          </span>

                          {community.latestSupport && (
                            <span className="text-[10px] uppercase font-bold bg-[#F4F1EA] border border-[#D97706] text-[#92400E] px-2 py-1">
                              Support Requested
                            </span>
                          )}

                        </div>

                        <h3 className={`${HEADING} text-xl md:text-2xl break-words`}>
                          {community.community_name}
                        </h3>

                        <p className="flex items-center gap-2 text-sm text-[#293241]/75 mt-2">

                          <MapPin className="w-4 h-4 text-[#C62828] shrink-0" />

                          {community.city}, {community.country}

                        </p>

                        <p className="text-xs text-[#293241]/60 mt-2">
                          Coordinator: {community.coordinator_name}
                        </p>

                      </div>

                    </div>

                    <button
                      onClick={() =>
                        toggleCommunity(community.id)
                      }
                      aria-expanded={expanded}
                      className={`${BUTTON} bg-[#F4F1EA] text-[#293241] shrink-0`}
                    >

                      {expanded
                        ? 'Close Details'
                        : 'View Community'}

                      {expanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}

                    </button>

                  </div>

                  {/* COMMUNITY METRICS */}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">

                    {[
                      {
                        label: 'Starting Members',
                        value: community.current_members,
                        color: '#293241',
                      },
                      {
                        label: 'Current Members',
                        value: community.latestMembers,
                        color: '#00897B',
                      },
                      {
                        label: 'Net Growth',
                        value:
                          community.growth > 0
                            ? `+${community.growth.toLocaleString()}`
                            : community.growth.toLocaleString(),
                        color:
                          community.growth >= 0
                            ? '#00897B'
                            : '#C62828',
                      },
                      {
                        label: 'Progress Reports',
                        value: community.updates.length,
                        color: '#7C3AED',
                      },
                    ].map((metric) => (

                      <div
                        key={metric.label}
                        className="bg-[#F4F1EA] border border-[#0A0A0A] p-3"
                      >

                        <p
                          style={{
                            color: metric.color,
                          }}
                          className="text-xl font-extrabold"
                        >
                          {metric.value.toLocaleString()}
                        </p>

                        <p className="text-xs text-[#293241] mt-1">
                          {metric.label}
                        </p>

                      </div>

                    ))}

                  </div>

                  {/* MEMBERSHIP GOAL */}

                  {community.latestTarget > 0 && (

                    <div className="mt-5">

                      <div className="flex justify-between items-center gap-3 mb-2">

                        <p className="text-xs font-bold text-[#293241]">
                          Membership Goal:{' '}
                          {community.latestTarget.toLocaleString()}
                        </p>

                        <p className="text-xs font-bold text-[#00897B]">
                          {progress}%
                        </p>

                      </div>

                      <div className="h-3 border border-[#0A0A0A] bg-[#F4F1EA]">

                        <div
                          className="h-full bg-[#00897B]"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, progress)
                            )}%`,
                          }}
                        />

                      </div>

                    </div>

                  )}

                  <div className="flex flex-wrap justify-between gap-3 text-xs text-[#293241]/65 mt-5">

                    <span className="inline-flex items-center gap-2">

                      <CalendarDays className="w-4 h-4" />

                      Submitted: {formatDate(community.created_at)}

                    </span>

                    <span>
                      Latest activity:{' '}
                      {formatDate(community.latestActivity)}
                    </span>

                  </div>

                </div>

                {/* EXPANDED COMMUNITY PROFILE */}

                {expanded && (

                  <div className="border-t-2 border-[#0A0A0A] p-5 md:p-7 space-y-8">

                    {/* COMMUNITY REFERENCE */}

                    <div className="bg-[#293241] text-white p-4 border-2 border-[#0A0A0A]">

                      <p className="text-xs font-bold uppercase tracking-wider mb-2">
                        Community Reference
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <p className="font-mono text-xs sm:text-sm break-all select-all">
                          {community.community_reference}
                        </p>

                        <button
                          onClick={() =>
                            copyReference(
                              community.community_reference
                            )
                          }
                          className="inline-flex items-center gap-2 text-xs font-bold bg-[#00897B] px-3 py-2"
                        >

                          {copiedReference ===
                          community.community_reference ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}

                          {copiedReference ===
                          community.community_reference
                            ? 'Copied'
                            : 'Copy'}

                        </button>

                      </div>

                    </div>

                    {/* COORDINATOR */}

                    <div>

                      <h4 className={`${HEADING} text-xl mb-5`}>
                        Community Coordinator
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                        <Detail
                          label="Full Name"
                          value={community.coordinator_name}
                        />

                        <Detail
                          label="Email Address"
                          value={community.email}
                        />

                        <Detail
                          label="Phone / WhatsApp"
                          value={community.phone}
                        />

                        <Detail
                          label="Country"
                          value={community.country}
                        />

                        <Detail
                          label="City / Region"
                          value={community.city}
                        />

                        <Detail
                          label="Starting Date"
                          value={formatDate(
                            community.start_date
                          )}
                        />

                      </div>

                      <div className="flex flex-wrap gap-3 mt-5">

                        <a
                          href={`mailto:${community.email}`}
                          className={`${BUTTON} bg-[#293241] text-white`}
                        >
                          <Mail className="w-4 h-4" />
                          Send Email
                        </a>

                        {phone &&
                          community.phone?.trim().startsWith('+') && (

                          <a
                            href={`https://wa.me/${phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${BUTTON} bg-[#00897B] text-white`}
                          >
                            <Phone className="w-4 h-4" />
                            WhatsApp
                          </a>

                        )}

                      </div>

                    </div>

                    {/* COMMUNITY VISION */}

                    <div className="border-t-2 border-[#0A0A0A] pt-6">

                      <h4 className={`${HEADING} text-xl mb-5`}>
                        Community Vision & Objectives
                      </h4>

                      <div className="flex flex-wrap gap-2 mb-5">

                        {(community.focus_areas || []).map(
                          (area) => (

                            <span
                              key={area}
                              className="bg-[#F4F1EA] border border-[#0A0A0A] text-xs font-bold text-[#293241] px-3 py-2"
                            >
                              {area}
                            </span>

                          )
                        )}

                      </div>

                      <div className="space-y-4">

                        <TextSection
                          title="Community Plans"
                          value={community.community_plans}
                        />

                        <TextSection
                          title="Community Structure"
                          value={community.community_structure}
                        />

                      </div>

                    </div>

                    <div className="border-t-2 border-[#0A0A0A] pt-6 space-y-3">
                      <h4 className={`${HEADING} text-xl`}>Public Directory Details</h4>
                      <Detail label="Public listing consent" value={community.public_listing ? 'Yes' : 'No'} />
                      <Detail label="Public community email" value={community.updates.find(item => item.public_contact_consent && item.public_email?.trim())?.public_email ?? community.public_email} />
                      <Detail label="Public phone (international format)" value={community.updates.find(item => item.public_contact_consent && item.public_phone?.trim())?.public_phone ?? community.public_phone} />
                      <Detail label="Public WhatsApp (international format)" value={community.updates.find(item => item.public_contact_consent && item.public_whatsapp?.trim())?.public_whatsapp ?? community.public_whatsapp} />
                      <Detail label="How to join the community" value={community.updates.find(item => item.public_contact_consent && item.how_to_join?.trim())?.how_to_join ?? community.how_to_join} />
                    </div>
                    {/* SOCIAL MEDIA */}

                    <div className="border-t-2 border-[#0A0A0A] pt-6">

                      <h4 className={`${HEADING} text-xl mb-4`}>
                        Community Social Media
                      </h4>

                      <SocialAccounts
                        links={community.resolvedSocials}
                      />

                    </div>

                    {/* SUPPORT REQUESTS */}

                    {community.latestSupport && (

                      <div className="border-2 border-[#D97706] bg-[#F4F1EA] p-5">

                        <div className="flex items-center gap-3 mb-3">

                          <HeartHandshake className="w-6 h-6 text-[#D97706]" />

                          <h4 className={`${HEADING} text-lg`}>
                            Latest Reported Support Needs
                          </h4>

                        </div>

                        <p className="text-sm text-[#293241] whitespace-pre-wrap break-words leading-relaxed">
                          {community.latestSupport}
                        </p>

                      </div>

                    )}

                    {/* PROGRESS HISTORY */}

                    <div className="border-t-2 border-[#0A0A0A] pt-6">

                      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                        <h4 className={`${HEADING} text-xl`}>
                          Community Progress History
                        </h4>

                        <span className="bg-[#00897B] text-white px-3 py-2 text-xs font-bold">
                          {community.updates.length} Reports
                        </span>

                      </div>

                      <div className="bg-[#F4F1EA] border border-[#0A0A0A] p-4 mb-5">

                        <p className="text-xs font-bold uppercase text-[#293241]/60">
                          Total Reported Reach
                        </p>

                        <p className="text-2xl font-extrabold text-[#00897B] mt-2">
                          {community.totalReached.toLocaleString()}
                        </p>

                      </div>

                      {!community.updates.length ? (

                        <div className="border border-dashed border-[#293241]/40 p-7 text-center">

                          <FileText className="w-8 h-8 text-[#293241]/40 mx-auto mb-3" />

                          <p className="text-sm text-[#293241]/70">
                            No progress reports have
                            been submitted yet.
                          </p>

                        </div>

                      ) : (

                        <div className="space-y-4">

                          {community.updates.map(
                            (update, index) => {

                              const updateExpanded =
                                expandedUpdates.includes(
                                  update.id
                                );

                              return (

                                <div
                                  key={update.id}
                                  className="border-2 border-[#0A0A0A]"
                                >

                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleUpdate(update.id)
                                    }
                                    aria-expanded={updateExpanded}
                                    className="w-full text-left bg-[#F4F1EA] p-4 flex items-center justify-between gap-4"
                                  >

                                    <div>

                                      <p className="text-sm font-bold text-[#293241]">
                                        Progress Report{' '}
                                        {community.updates.length - index}
                                      </p>

                                      <p className="text-xs text-[#293241]/65 mt-1">
                                        {formatDate(update.created_at)}
                                        {' · '}
                                        {update.submitted_by}
                                      </p>

                                    </div>

                                    {updateExpanded ? (
                                      <ChevronUp className="w-5 h-5 shrink-0" />
                                    ) : (
                                      <ChevronDown className="w-5 h-5 shrink-0" />
                                    )}

                                  </button>

                                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 border-t border-[#0A0A0A]">

                                    <Detail
                                      label="Members"
                                      value={update.current_members}
                                    />

                                    <Detail
                                      label="Membership Goal"
                                      value={update.target_members}
                                    />

                                    <Detail
                                      label="People Reached"
                                      value={update.people_reached}
                                    />

                                  </div>

                                  {updateExpanded && (

                                    <div className="border-t border-[#0A0A0A] p-4 space-y-4">

                                      <Detail
                                        label="Submitted By"
                                        value={update.submitted_by}
                                      />

                                      <Detail
                                        label="Contact Email"
                                        value={update.email}
                                      />

                                      <TextSection
                                        title="Activities & Progress"
                                        value={update.activities_completed}
                                      />

                                      <TextSection
                                        title="Achievements"
                                        value={update.achievements}
                                      />

                                      <TextSection
                                        title="Challenges"
                                        value={update.challenges}
                                      />

                                      <TextSection
                                        title="Upcoming Activities"
                                        value={update.upcoming_activities}
                                      />

                                      <Detail label="Public contact publication consent" value={update.public_contact_consent ? 'Yes' : 'No'} />
                                      <Detail label="Public community email" value={update.public_email} />
                                      <Detail label="Public phone (international format)" value={update.public_phone} />
                                      <Detail label="Public WhatsApp (international format)" value={update.public_whatsapp} />
                                      <Detail label="How to join the community" value={update.how_to_join} />
                                      <TextSection
                                        title="Support Needed"
                                        value={update.support_needed}
                                      />

                                      <div>

                                        <p className="text-sm font-bold text-[#293241] mb-3">
                                          Social Media Updates
                                        </p>

                                        <SocialAccounts
                                          links={update}
                                        />

                                      </div>

                                    </div>

                                  )}

                                </div>

                              );
                            }
                          )}

                        </div>

                      )}

                    </div>

                  </div>

                )}

              </article>

            );
          })}

          {/* PAGINATION */}

          {totalPages > 1 && (

            <div className="flex items-center justify-between gap-4 pt-4">

              <button
                onClick={() =>
                  setPage(Math.max(1, currentPage - 1))
                }
                disabled={currentPage === 1}
                className={`${BUTTON} bg-[#FFFFFE] text-[#293241]`}
              >
                Previous
              </button>

              <span className="text-sm font-bold text-[#293241]">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() =>
                  setPage(
                    Math.min(
                      totalPages,
                      currentPage + 1
                    )
                  )
                }
                disabled={currentPage === totalPages}
                className={`${BUTTON} bg-[#293241] text-white`}
              >
                Next
              </button>

            </div>

          )}

        </section>

      )}

      {/* FOOTER */}

      <div className="border-t-2 border-[#0A0A0A] pt-6 text-center">

        <p className="text-xs font-bold uppercase tracking-widest text-[#293241]/60">
          ELI7 Foundation — Global Communities Administration
        </p>

        <p className="text-sm font-bold text-[#00897B] mt-2">
          Together, We Make Inclusion Real.
        </p>

      </div>

    </main>
  );
}
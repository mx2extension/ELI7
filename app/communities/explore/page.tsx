'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import {
  Globe,
  MapPin,
  Users,
  Search,
  ArrowUpRight,
  ArrowRight,
  Heart,
  HeartHandshake,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  ExternalLink,
  Loader2,
  AlertCircle,
  RefreshCw,
  Plus,
  X,
  Target,
} from 'lucide-react';

interface Community {
  id: string;
  community_name: string;
  country: string;
  city: string;
  community_stage: 'planning' | 'started' | 'existing';
  focus_areas: string[];
  community_plans: string;
  start_date: string | null;
  current_members: number;
  instagram_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
  tiktok_url: string | null;
  website_url: string | null;
  other_social_url: string | null;
  public_email: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  how_to_join: string | null;
  created_at: string;
}

const cardClass =
  'bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A]';

const headingClass =
  "font-extrabold font-['Bricolage_Grotesque']";

const inputClass =
  'w-full min-w-0 bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-3 text-sm text-[#0A0A0A] outline-none focus:border-[#00897B]';

const stageLabels: Record<string, string> = {
  planning: 'Getting Started',
  started: 'Recently Established',
  existing: 'Established Community',
};

const focusColors = [
  '#00897B',
  '#C62828',
  '#293241',
  '#7C3AED',
  '#D97706',
  '#0284C7',
];

const PAGE_SIZE = 12;

function safeUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(
      /^https?:\/\//i.test(value.trim())
        ? value.trim()
        : `https://${value.trim()}`
    );

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function uniqueValues(values: string[]) {
  const result = new Map<string, string>();

  values.forEach((value) => {
    const trimmed = value.trim();

    if (trimmed && !result.has(normalize(trimmed))) {
      result.set(normalize(trimmed), trimmed);
    }
  });

  return Array.from(result.values()).sort((a, b) =>
    a.localeCompare(b)
  );
}

function CommunityCard({
  community,
}: {
  community: Community;
}) {
  const [expanded, setExpanded] = useState(false);

  const socials = [
    {
      label: 'Instagram',
      url: safeUrl(community.instagram_url),
    },
    {
      label: 'Facebook',
      url: safeUrl(community.facebook_url),
    },
    {
      label: 'LinkedIn',
      url: safeUrl(community.linkedin_url),
    },
    {
      label: 'TikTok',
      url: safeUrl(community.tiktok_url),
    },
    {
      label: 'Website',
      url: safeUrl(community.website_url),
    },
    {
      label: 'Other Platform',
      url: safeUrl(community.other_social_url),
    },
  ].filter((social) => social.url !== null);

  return (
    <article
      className={`${cardClass} flex flex-col min-w-0`}
    >
      {/* Community Header */}

      <div className="bg-[#293241] text-[#FFFFFE] p-5 border-b-2 border-[#0A0A0A]">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 shrink-0 bg-[#00897B] border-2 border-[#0A0A0A] flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="text-[10px] uppercase tracking-widest font-bold text-white/70">
              {stageLabels[community.community_stage] ||
                'Community'}
            </span>

            <h2
              className={`${headingClass} text-xl leading-tight mt-1 break-words`}
            >
              {community.community_name}
            </h2>

            <div className="flex items-center gap-2 text-sm text-white/80 mt-3">
              <MapPin className="w-4 h-4 shrink-0" />

              <span className="break-words">
                {community.city}, {community.country}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Community Details */}

      <div className="p-5 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-4 mb-5">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00897B]" />

            <span className="text-sm font-bold text-[#293241]">
              {Number(
                community.current_members || 0
              ).toLocaleString()}{' '}
              members
            </span>
          </div>

          {community.start_date && (
            <div className="flex items-center gap-2 text-xs text-[#293241]/70">
              <CalendarDays className="w-4 h-4" />

              <span>
                Since {formatDate(community.start_date)}
              </span>
            </div>
          )}
        </div>

        {/* Focus Areas */}

        {community.focus_areas?.length > 0 && (
          <div className="mb-5">
            <p className="text-[10px] uppercase tracking-widest font-bold text-[#293241]/60 mb-2">
              Focus Areas
            </p>

            <div className="flex flex-wrap gap-2">
              {community.focus_areas.map((focus, index) => (
                <span
                  key={`${focus}-${index}`}
                  className="text-[11px] font-bold text-white px-2.5 py-1.5 border border-[#0A0A0A]"
                  style={{
                    backgroundColor:
                      focusColors[index % focusColors.length],
                  }}
                >
                  {focus}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Community Introduction */}

        <p
          className={`text-sm leading-relaxed text-[#293241]/85 whitespace-pre-wrap break-words ${
            expanded ? '' : 'line-clamp-3'
          }`}
        >
          {community.community_plans ||
            'A community committed to extending love and making inclusion real.'}
        </p>

        {/* Expanded Profile */}

        {expanded && (
          <div className="mt-6 pt-5 border-t border-[#0A0A0A]/15">
            <h3
              className={`${headingClass} text-lg text-[#293241] mb-3`}
            >
              Connect with this Community
            </h3>

            {community.how_to_join && <div className="mb-4"><h4 className="font-bold mb-2">How to Join Us</h4><p className="text-sm whitespace-pre-wrap break-words">{community.how_to_join}</p></div>}
            <div className="grid gap-2 mb-4">
              {community.public_email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(community.public_email) && <a className="bg-[#00897B] text-white border-2 border-[#0A0A0A] p-3 font-bold text-sm break-all" href={`mailto:${encodeURIComponent(community.public_email)}?subject=${encodeURIComponent('Interest in joining your ELI7 community')}`}>Email Community: {community.public_email}</a>}
              {community.public_whatsapp && /^\+[1-9]\d{6,14}$/.test(community.public_whatsapp) && <a className="border-2 border-[#0A0A0A] p-3 font-bold text-sm" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${community.public_whatsapp.slice(1)}?text=${encodeURIComponent('Hello, I would like to join your ELI7 community.')}`}>Connect on WhatsApp</a>}
              {community.public_phone && /^\+[1-9]\d{6,14}$/.test(community.public_phone) && <a className="border-2 border-[#0A0A0A] p-3 font-bold text-sm" href={`tel:${community.public_phone}`}>Call Community: {community.public_phone}</a>}
            </div>
            {socials.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 border-2 border-[#0A0A0A] px-3 py-3 text-xs font-bold hover:bg-[#00897B] hover:text-white transition-colors"
                  >
                    {social.label}

                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#293241]/70">
                This community has not shared any public
                social media links yet.
              </p>
            )}

            <div className="bg-[#F4F1EA] border border-[#0A0A0A]/20 p-3 mt-4">
              <p className="text-xs leading-relaxed text-[#293241]/80">
                Community information is self-reported.
                Connect directly with the community through
                its published platforms to learn how you
                can participate.
              </p>
            </div>
          </div>
        )}

        {/* Expand Button */}

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="w-full flex items-center justify-between gap-3 bg-[#F4F1EA] border-2 border-[#0A0A0A] px-4 py-3 text-sm font-bold text-[#293241] hover:bg-[#00897B] hover:text-white transition-colors"
          >
            {expanded
              ? 'Close Community Profile'
              : 'Explore Community'}

            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ExploreCommunitiesPage() {
  const [communities, setCommunities] = useState<
    Community[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [focus, setFocus] = useState('');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);

  // ==========================================
  // FETCH PUBLIC COMMUNITIES
  // ==========================================

  const fetchCommunities = async () => {
    setLoading(true);
    setError('');

    try {
      const records: Community[] = [];
      const batchSize = 500;
      let offset = 0;

      while (true) {
        const { data, error: fetchError } = await supabase
          .from('community_directory')
          .select('*')
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(offset, offset + batchSize - 1);

        if (fetchError) {
          throw new Error(
            fetchError.message ||
              'Unable to retrieve communities.'
          );
        }

        const batch = (data || []) as Community[];

        records.push(...batch);

        if (batch.length < batchSize) break;

        offset += batchSize;
      }

      setCommunities(records);
    } catch (fetchError) {
      console.error(
        'Community directory fetch error:',
        fetchError instanceof Error
          ? fetchError.message
          : fetchError
      );

      setError(
        'We could not load the community directory. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, []);

  // ==========================================
  // AVAILABLE COUNTRIES
  // ==========================================

  const countries = useMemo(
    () =>
      uniqueValues(
        communities.map((community) => community.country)
      ),
    [communities]
  );

  // ==========================================
  // AVAILABLE CITIES
  // ==========================================

  const cities = useMemo(() => {
    return uniqueValues(
      communities
        .filter(
          (community) =>
            !country ||
            normalize(community.country) === normalize(country)
        )
        .map((community) => community.city)
    );
  }, [communities, country]);

  // ==========================================
  // AVAILABLE FOCUS AREAS
  // ==========================================

  const focusAreas = useMemo(
    () =>
      uniqueValues(
        communities.flatMap(
          (community) => community.focus_areas || []
        )
      ),
    [communities]
  );

  // ==========================================
  // GLOBAL DIRECTORY STATISTICS
  // ==========================================

  const statistics = useMemo(
    () => ({
      communities: communities.length,

      countries: countries.length,

      members: communities.reduce(
        (total, community) =>
          total + Number(community.current_members || 0),
        0
      ),
    }),
    [communities, countries]
  );

  // ==========================================
  // SEARCH, FILTER AND SORT
  // ==========================================

  const filteredCommunities = useMemo(() => {
    const query = normalize(search);

    const results = communities.filter((community) => {
      const searchableText = [
        community.community_name,
        community.country,
        community.city,
        community.community_plans,
        ...(community.focus_areas || []),
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesCountry =
        !country ||
        normalize(community.country) === normalize(country);

      const matchesCity =
        !city ||
        normalize(community.city) === normalize(city);

      const matchesFocus =
        !focus ||
        (community.focus_areas || []).some(
          (area) => normalize(area) === normalize(focus)
        );

      return (
        matchesSearch &&
        matchesCountry &&
        matchesCity &&
        matchesFocus
      );
    });

    return results.sort((a, b) => {
      switch (sort) {
        case 'newest':
          return (
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
          );

        case 'members':
          return b.current_members - a.current_members;

        case 'country':
          return (
            a.country.localeCompare(b.country) ||
            a.community_name.localeCompare(b.community_name)
          );

        default:
          return a.community_name.localeCompare(
            b.community_name
          );
      }
    });
  }, [communities, search, country, city, focus, sort]);

  useEffect(() => {
    setPage(1);
  }, [search, country, city, focus, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCommunities.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleCommunities = filteredCommunities.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasFilters = Boolean(
    search || country || city || focus
  );

  const clearFilters = () => {
    setSearch('');
    setCountry('');
    setCity('');
    setFocus('');
    setSort('name');
    setPage(1);
  };

  const formatStatistic = (value: number) => {
    if (loading) return '...';
    if (error) return '—';

    return value.toLocaleString();
  };

  return (
    <main className="min-h-screen py-10 md:py-16 px-4 md:px-8 text-[#0A0A0A]">
      <div className="max-w-7xl mx-auto space-y-10 md:space-y-14">

        {/* ==========================================
            HERO SECTION
        ========================================== */}

        <section className="bg-[#293241] text-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A] p-6 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 bg-[#00897B] border-2 border-[#0A0A0A] px-3 py-2 text-[10px] md:text-xs font-bold uppercase tracking-widest mb-6">
                <Globe className="w-4 h-4" />
                ELI7 Global Communities
              </div>

              <h1
                className={`${headingClass} text-4xl sm:text-5xl lg:text-6xl leading-[1.05]`}
              >
                Find Your People.
                <br />

                <span className="text-[#7DD3B8]">
                  Extend Love Together.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-sm md:text-base leading-relaxed text-white/85">
                Across countries, cities and communities,
                people are coming together to make inclusion
                real, extend love and create meaningful
                change.
              </p>

              <p className="mt-3 max-w-2xl text-sm md:text-base leading-relaxed text-white/85">
                Discover an ELI7 community around you,
                connect with people who share your passion,
                or become the person who starts something
                meaningful where you live.
              </p>

              <div className="flex flex-wrap gap-3 mt-7">
                <a
                  href="#community-directory"
                  className="inline-flex items-center justify-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] px-5 py-3 font-bold text-sm shadow-[3px_3px_0px_#0A0A0A] hover:shadow-none transition-all"
                >
                  Find a Community
                  <Search className="w-4 h-4" />
                </a>

                <Link
                  href="/communities"
                  className="inline-flex items-center justify-center gap-2 bg-[#FFFFFE] text-[#293241] border-2 border-[#0A0A0A] px-5 py-3 font-bold text-sm shadow-[3px_3px_0px_#0A0A0A] hover:shadow-none transition-all"
                >
                  Start a Community
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="hidden lg:flex justify-center items-center">
              <div className="w-56 h-56 border-2 border-white/20 rounded-full flex items-center justify-center">
                <div className="w-44 h-44 border-2 border-white/30 rounded-full flex items-center justify-center">
                  <Globe
                    className="w-28 h-28 text-[#7DD3B8]"
                    strokeWidth={1}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            COMMUNITY STATISTICS
        ========================================== */}

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          {[
            {
              label: 'Listed Communities',
              value: statistics.communities,
              icon: HeartHandshake,
              color: '#00897B',
            },
            {
              label: 'Countries Represented',
              value: statistics.countries,
              icon: Globe,
              color: '#293241',
            },
            {
              label: 'Reported Community Members',
              value: statistics.members,
              icon: Users,
              color: '#C62828',
            },
          ].map((statistic) => {
            const Icon = statistic.icon;

            return (
              <div
                key={statistic.label}
                className={`${cardClass} p-5 md:p-6`}
              >
                <div
                  className="w-11 h-11 border-2 border-[#0A0A0A] flex items-center justify-center text-white mb-4"
                  style={{
                    backgroundColor: statistic.color,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <p
                  className={`${headingClass} text-3xl md:text-4xl text-[#293241]`}
                >
                  {formatStatistic(statistic.value)}
                </p>

                <p className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#293241]/70 mt-2">
                  {statistic.label}
                </p>
              </div>
            );
          })}
        </section>

        {/* ==========================================
            COMMUNITY DIRECTORY
        ========================================== */}

        <section
          id="community-directory"
          className="scroll-mt-28 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#00897B]">
                Discover. Connect. Participate.
              </span>

              <h2
                className={`${headingClass} text-3xl md:text-4xl text-[#293241] mt-2`}
              >
                Community Directory
              </h2>

              <p className="text-sm text-[#293241]/75 mt-3 max-w-2xl">
                Explore publicly listed ELI7 communities
                by country, city or area of interest.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchCommunities}
              disabled={loading}
              className="inline-flex items-center gap-2 bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-2.5 font-bold text-xs hover:bg-[#F4F1EA] disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  loading ? 'animate-spin' : ''
                }`}
              />
              Refresh Directory
            </button>
          </div>

          {/* Search and Filters */}

          <div className={`${cardClass} p-4 md:p-6`}>
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#293241]/60 pointer-events-none" />

              <input
                type="search"
                aria-label="Search communities"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search community, country, city or interest..."
                className={`${inputClass} pl-12`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label
                  htmlFor="community-country"
                  className="block text-xs font-bold uppercase tracking-wider mb-2"
                >
                  Country
                </label>

                <select
                  id="community-country"
                  value={country}
                  onChange={(event) => {
                    setCountry(event.target.value);
                    setCity('');
                  }}
                  className={inputClass}
                >
                  <option value="">All Countries</option>

                  {countries.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="community-city"
                  className="block text-xs font-bold uppercase tracking-wider mb-2"
                >
                  City
                </label>

                <select
                  id="community-city"
                  value={city}
                  onChange={(event) =>
                    setCity(event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">All Cities</option>

                  {cities.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="community-focus"
                  className="block text-xs font-bold uppercase tracking-wider mb-2"
                >
                  Focus Area
                </label>

                <select
                  id="community-focus"
                  value={focus}
                  onChange={(event) =>
                    setFocus(event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">All Focus Areas</option>

                  {focusAreas.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="community-sort"
                  className="block text-xs font-bold uppercase tracking-wider mb-2"
                >
                  Sort By
                </label>

                <select
                  id="community-sort"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="name">Community Name</option>
                  <option value="newest">Newest Communities</option>
                  <option value="members">Most Members</option>
                  <option value="country">Country</option>
                </select>
              </div>
            </div>

            {!loading && !error && (
              <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t border-[#0A0A0A]/15">
                <p
                  aria-live="polite"
                  className="text-sm text-[#293241]/75"
                >
                  Showing{' '}
                  <strong>
                    {filteredCommunities.length}
                  </strong>{' '}
                  of {communities.length} communities
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#C62828] hover:underline"
                  >
                    <X className="w-4 h-4" />
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Loading State */}

          {loading && (
            <div className={`${cardClass} py-20 px-6 text-center`}>
              <Loader2 className="w-9 h-9 animate-spin text-[#00897B] mx-auto mb-4" />

              <p className="font-bold text-[#293241]">
                Discovering communities...
              </p>
            </div>
          )}

          {/* Error State */}

          {!loading && error && (
            <div className={`${cardClass} p-8 text-center`}>
              <AlertCircle className="w-10 h-10 text-[#C62828] mx-auto mb-4" />

              <h3
                className={`${headingClass} text-xl text-[#293241]`}
              >
                Unable to Load Communities
              </h3>

              <p className="text-sm text-[#293241]/75 mt-3">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchCommunities}
                className="inline-flex items-center gap-2 mt-5 bg-[#293241] text-white border-2 border-[#0A0A0A] px-5 py-3 font-bold text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}

          {!loading &&
            !error &&
            filteredCommunities.length === 0 && (
              <div
                className={`${cardClass} p-8 md:p-14 text-center`}
              >
                <div className="w-16 h-16 bg-[#F4F1EA] border-2 border-[#0A0A0A] mx-auto flex items-center justify-center mb-6">
                  <Globe className="w-8 h-8 text-[#00897B]" />
                </div>

                <h3
                  className={`${headingClass} text-2xl md:text-3xl text-[#293241]`}
                >
                  {hasFilters
                    ? 'No Matching Communities'
                    : 'Every Movement Starts Somewhere.'}
                </h3>

                <p className="text-sm md:text-base text-[#293241]/75 leading-relaxed max-w-xl mx-auto mt-4">
                  {hasFilters
                    ? 'We could not find a publicly listed community matching your search. Try another location or clear your filters.'
                    : 'There are no publicly listed communities yet. You can become one of the people bringing the ELI7 movement to life in your location.'}
                </p>

                <div className="flex flex-wrap justify-center gap-3 mt-6">
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="bg-[#F4F1EA] border-2 border-[#0A0A0A] px-5 py-3 text-sm font-bold"
                    >
                      Clear Filters
                    </button>
                  )}

                  <Link
                    href="/communities"
                    className="inline-flex items-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] px-5 py-3 text-sm font-bold shadow-[3px_3px_0px_#0A0A0A]"
                  >
                    <Plus className="w-4 h-4" />
                    Start a Community
                  </Link>
                </div>
              </div>
            )}

          {/* Community Cards */}

          {!loading &&
            !error &&
            visibleCommunities.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6 items-start">
                {visibleCommunities.map((community) => (
                  <CommunityCard
                    key={community.id}
                    community={community}
                  />
                ))}
              </div>
            )}

          {/* Pagination */}

          {!loading && !error && totalPages > 1 && (
            <div className="flex flex-wrap justify-center items-center gap-3 pt-5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setPage(Math.max(1, currentPage - 1))
                }
                className="bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-2.5 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F4F1EA]"
              >
                Previous
              </button>

              <span className="text-sm font-bold">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setPage(
                    Math.min(totalPages, currentPage + 1)
                  )
                }
                className="bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-2.5 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F4F1EA]"
              >
                Next
              </button>
            </div>
          )}
        </section>

        {/* ==========================================
            HOW TO GET INVOLVED
        ========================================== */}

        <section>
          <div className="mb-6">
            <h2
              className={`${headingClass} text-3xl md:text-4xl text-[#293241]`}
            >
              Find Where You Belong.
            </h2>

            <p className="text-sm text-[#293241]/75 mt-3">
              You do not need permission to make a
              difference.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                number: '01',
                title: 'Discover a Community',
                description:
                  'Find people in your country or city who are passionate about extending love, inclusion and meaningful community development.',
                icon: Search,
                color: '#293241',
              },
              {
                number: '02',
                title: 'Connect and Participate',
                description:
                  'Reach out through the community’s published social platforms, learn about their activities and discover how you can contribute.',
                icon: HeartHandshake,
                color: '#00897B',
              },
              {
                number: '03',
                title: 'Create Local Change',
                description:
                  'Share your ideas, contribute your skills and work alongside others to address real needs within your community.',
                icon: Target,
                color: '#C62828',
              },
            ].map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className={`${cardClass} p-6`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="w-12 h-12 border-2 border-[#0A0A0A] text-white flex items-center justify-center"
                      style={{
                        backgroundColor: step.color,
                      }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <span
                      className={`${headingClass} text-3xl text-[#293241]/20`}
                    >
                      {step.number}
                    </span>
                  </div>

                  <h3
                    className={`${headingClass} text-xl text-[#293241] mb-3`}
                  >
                    {step.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#293241]/80">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==========================================
            START A COMMUNITY CTA
        ========================================== */}

        <section className="bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A] p-7 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-4">
                <Heart className="w-4 h-4" />
                Love Has No Borders
              </span>

              <h2
                className={`${headingClass} text-3xl md:text-5xl leading-tight`}
              >
                No Community Around You?
                <br />
                Start One.
              </h2>

              <p className="text-sm md:text-base leading-relaxed text-white/90 max-w-2xl mt-5">
                You do not need to wait for someone else.
                Start with yourself, your friends, your
                school, your workplace or your neighbourhood.
                Every meaningful movement begins with
                someone willing to act.
              </p>

              <p className="text-sm md:text-base leading-relaxed text-white/90 mt-3">
                ELI7 Foundation exists to connect, encourage
                and support people making inclusion real,
                wherever they are.
              </p>

              <Link
                href="/communities"
                className="inline-flex items-center gap-3 bg-[#FFFFFE] text-[#293241] border-2 border-[#0A0A0A] px-6 py-4 mt-6 text-sm font-bold shadow-[4px_4px_0px_#0A0A0A] hover:shadow-none transition-all"
              >
                Start Your Community
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            <div className="hidden md:flex justify-center">
              <HeartHandshake
                className="w-40 h-40 text-white/75"
                strokeWidth={1}
              />
            </div>
          </div>
        </section>

        {/* ==========================================
            EXISTING COMMUNITY UPDATE
        ========================================== */}

        <section
          className={`${cardClass} p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6`}
        >
          <div>
            <h3
              className={`${headingClass} text-xl md:text-2xl text-[#293241]`}
            >
              Already Leading an ELI7 Community?
            </h3>

            <p className="text-sm text-[#293241]/75 mt-3 max-w-xl">
              Keep us connected to your journey. Share your
              activities, membership growth, achievements
              and support needs with ELI7 Foundation.
            </p>
          </div>

          <Link
            href="/communities/update"
            className="inline-flex items-center justify-center gap-2 bg-[#293241] text-white border-2 border-[#0A0A0A] px-5 py-3 text-sm font-bold shrink-0 shadow-[3px_3px_0px_#0A0A0A] hover:shadow-none transition-all"
          >
            Submit Community Update
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </section>

        {/* ==========================================
            COMMUNITY DISCLAIMER
        ========================================== */}

        <div className="border-t border-[#0A0A0A]/20 pt-6 text-center">
          <p className="text-xs text-[#293241]/65 max-w-3xl mx-auto leading-relaxed">
            ELI7 Global Communities are independently
            organized, community-led initiatives. A listing
            in this directory does not constitute formal
            accreditation, legal affiliation, verification
            or a guarantee of funding by ELI7 Foundation.
            Community information and membership figures
            are self-reported.
          </p>

          <p className="text-sm font-bold text-[#00897B] mt-4">
            Together, We Make Inclusion Real.
          </p>
        </div>

      </div>
    </main>
  );
}
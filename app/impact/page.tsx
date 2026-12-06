'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ScrollReveal from '@/components/ScrollReveal';
import { supabase } from '@/lib/supabase/client';

import {
  ArrowUpRight,
  ArrowRight,
  Globe2,
  Users,
  Heart,
  Network,
  School,
  GraduationCap,
  Building2,
  BriefcaseBusiness,
  MapPin,
  ShieldCheck,
  RefreshCw,
  Loader2,
  AlertCircle,
  Target,
  Activity,
  Accessibility,
  BookOpen,
  HandHeart,
  Leaf,
} from 'lucide-react';

/* =========================================
   TYPES
========================================= */

interface ImpactMetric {
  id: string;
  metric_key: string;
  label: string;
  value: number | null;
  target_value: number | null;
  suffix: string;
  description: string | null;
  category: string;
  sort_order: number;
  is_visible: boolean;
  updated_at: string;
  image_url?: string | null;
}

/* =========================================
   EXISTING HOMEPAGE IMAGES
========================================= */

const IMPACT_IMAGES = {
  left:
    'https://res.cloudinary.com/drnrbfltr/image/upload/v1795688034/IMG_2529_hnkwqy.jpg',

  middle:
    'https://res.cloudinary.com/drnrbfltr/image/upload/v1787303925/fe62afc0-901d-42c3-b6ee-f77a48c90108.png',

  right:
    'https://res.cloudinary.com/drnrbfltr/image/upload/v1787237711/622f2063-805e-4e64-891a-bae90ffb9705.png',

  community:
    'https://res.cloudinary.com/drnrbfltr/image/upload/v1787232909/1d6b61c3-2f2a-4ad8-b810-6ba70ea816f8.png',
};

/* =========================================
   DESIGN CONFIGURATION
========================================= */

const headingClass =
  "font-['Bricolage_Grotesque'] font-extrabold tracking-tight text-[#293241]";

const panelClass =
  'bg-[#F4F1EA]/85 backdrop-blur-sm border-2 border-[#0A0A0A] overflow-hidden';

const bodyClass =
  'text-sm leading-relaxed text-[#293241]/90';

const knownKeys = [
  'lives_impacted',
  'people_empowered',
  'community_members',
  'foc_opportunities',
  'children_supported',
  'menstrual_schools',
  'menstrual_first_school_target',
  'menstrual_girls',
  'bdi_reach',
];

const categoryConfig: Record<
  string,
  {
    label: string;
    icon: typeof Target;
    color: string;
    background: string;
  }
> = {
  overview: {
    label: 'General Impact',
    icon: Globe2,
    color: '#293241',
    background: '#DCE5E1',
  },

  humanitarian: {
    label: 'Humanitarian Action',
    icon: HandHeart,
    color: '#C62828',
    background: '#F3DEDA',
  },

  menstrual_health: {
    label: 'Menstrual Health',
    icon: Heart,
    color: '#C62828',
    background: '#F5E2E6',
  },

  digital: {
    label: 'Digital & Economic Empowerment',
    icon: Network,
    color: '#00897B',
    background: '#DCE5E1',
  },

  education: {
    label: 'Education',
    icon: BookOpen,
    color: '#293241',
    background: '#E5E8F0',
  },

  health: {
    label: 'Health & Wellbeing',
    icon: Heart,
    color: '#C62828',
    background: '#F3DEDA',
  },

  disability_inclusion: {
    label: 'Disability Inclusion',
    icon: Accessibility,
    color: '#00897B',
    background: '#DCE5E1',
  },

  economic_empowerment: {
    label: 'Economic Empowerment',
    icon: BriefcaseBusiness,
    color: '#293241',
    background: '#F7F3A5',
  },

  community: {
    label: 'Community Development',
    icon: Users,
    color: '#00897B',
    background: '#DCE5E1',
  },

  protection: {
    label: 'Protection & Advocacy',
    icon: ShieldCheck,
    color: '#293241',
    background: '#E5E8F0',
  },

  environment: {
    label: 'Environment & Sustainability',
    icon: Leaf,
    color: '#00897B',
    background: '#DCE5E1',
  },

  partnerships: {
    label: 'Partnerships',
    icon: Network,
    color: '#293241',
    background: '#F7F3A5',
  },

  other: {
    label: 'Other Impact',
    icon: Target,
    color: '#00897B',
    background: '#DCE5E1',
  },
};

function getCategoryConfig(category: string) {
  return (
    categoryConfig[category] || {
      ...categoryConfig.other,
      label: category
        .replace(/[_-]/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase()),
    }
  );
}

function formatNumber(value: number) {
  return Number(value).toLocaleString('en-NG');
}

function formatValue(metric?: ImpactMetric) {
  if (!metric || metric.value === null) {
    return 'Not yet measured';
  }

  return `${formatNumber(metric.value)}${metric.suffix || ''}`;
}

/* =========================================
   CODED COMMUNITY ILLUSTRATION
========================================= */

function CommunityIllustration() {
  return (
    <svg
      viewBox="0 0 480 240"
      className="w-full h-full"
      aria-hidden="true"
    >
      <rect width="480" height="240" fill="#DCE5E1" />

      <circle
        cx="240"
        cy="120"
        r="108"
        fill="none"
        stroke="#00897B"
        strokeOpacity=".15"
      />

      <circle
        cx="240"
        cy="120"
        r="85"
        fill="none"
        stroke="#00897B"
        strokeOpacity=".2"
        strokeDasharray="5 8"
      />

      <g
        stroke="#00897B"
        strokeWidth="2"
        strokeOpacity=".4"
        strokeDasharray="4 5"
      >
        <path d="M100 85 L240 110 L380 85" />
        <path d="M100 85 L155 180 L240 110" />
        <path d="M380 85 L325 180 L240 110" />
        <path d="M155 180 L325 180" />
      </g>

      {[
        { x: 100, y: 65, skin: '#AE5D29', shirt: '#C62828' },
        { x: 240, y: 78, skin: '#614335', shirt: '#00897B' },
        { x: 380, y: 65, skin: '#D08B5B', shirt: '#293241' },
        { x: 155, y: 155, skin: '#614335', shirt: '#B69A50' },
        { x: 325, y: 155, skin: '#AE5D29', shirt: '#C62828' },
      ].map((person, index) => (
        <g
          key={index}
          transform={`translate(${person.x} ${person.y})`}
        >
          <circle
            cy="12"
            r="43"
            fill="#F4F1EA"
            stroke="#293241"
            strokeWidth="1.5"
          />

          <circle
            cy="-6"
            r="15"
            fill={person.skin}
          />

          <path
            d="M-16 -8 Q-16 -29 0 -25 Q17 -25 16 -8 Q5 -16 -16 -8"
            fill="#293241"
          />

          <path
            d="M-27 37 Q-26 14 0 14 Q26 14 27 37 Q0 52 -27 37"
            fill={person.shirt}
          />

          <circle cx="-5" cy="-5" r="1.4" fill="#293241" />
          <circle cx="5" cy="-5" r="1.4" fill="#293241" />

          <path
            d="M-5 2 Q0 7 5 2"
            fill="none"
            stroke="#293241"
            strokeWidth="1.3"
          />
        </g>
      ))}

      <circle cx="43" cy="190" r="5" fill="#C62828" />
      <circle cx="430" cy="35" r="6" fill="#00897B" />
      <circle cx="55" cy="35" r="3" fill="#B69A50" />
      <circle cx="435" cy="190" r="4" fill="#293241" />
    </svg>
  );
}

/* =========================================
   CODED DIGITAL ILLUSTRATION
========================================= */

function DigitalIllustration({
  variant = 'campus',
}: {
  variant?: 'campus' | 'bdi';
}) {
  const isBDI = variant === 'bdi';

  return (
    <svg
      viewBox="0 0 480 240"
      className="w-full h-full"
      aria-hidden="true"
    >
      <rect
        width="480"
        height="240"
        fill={isBDI ? '#DCE5E1' : '#E5E8F0'}
      />

      {Array.from({ length: 10 }, (_, index) => (
        <line
          key={`v-${index}`}
          x1={index * 52}
          y1="0"
          x2={index * 52}
          y2="240"
          stroke="#293241"
          strokeOpacity=".055"
        />
      ))}

      {Array.from({ length: 6 }, (_, index) => (
        <line
          key={`h-${index}`}
          x1="0"
          y1={index * 48}
          x2="480"
          y2={index * 48}
          stroke="#293241"
          strokeOpacity=".055"
        />
      ))}

      <rect
        x="91"
        y="37"
        width="298"
        height="169"
        fill="#293241"
      />

      <rect
        x="100"
        y="29"
        width="280"
        height="168"
        rx="5"
        fill="#F4F1EA"
        stroke="#293241"
        strokeWidth="2"
      />

      <path
        d="M100 34 Q100 29 105 29 H375 Q380 29 380 34 V55 H100Z"
        fill="#293241"
      />

      <circle cx="113" cy="42" r="3" fill="#C62828" />
      <circle cx="124" cy="42" r="3" fill="#FFD23F" />
      <circle cx="135" cy="42" r="3" fill="#00897B" />

      {isBDI ? (
        <>
          <g fill="#00897B">
            <rect x="125" y="138" width="25" height="39" />
            <rect x="160" y="120" width="25" height="57" />
            <rect x="195" y="97" width="25" height="80" />
            <rect x="230" y="79" width="25" height="98" />
          </g>

          <path
            d="M125 120 L170 100 L210 78 L255 62"
            stroke="#C62828"
            strokeWidth="3"
            fill="none"
          />

          <rect
            x="278"
            y="72"
            width="83"
            height="105"
            fill="#DCE5E1"
          />

          <path
            d="M290 158 L290 112 L309 112 L309 91 L330 91 L330 123 L347 123 L347 158Z"
            fill="#293241"
          />

          <path
            d="M298 124 H304 M298 137 H304 M316 105 H323 M316 119 H323 M337 136 H343"
            stroke="#F4F1EA"
            strokeWidth="4"
          />
        </>
      ) : (
        <>
          {[0, 1, 2].map(index => (
            <g
              key={index}
              transform={`translate(${118 + index * 83} 72)`}
            >
              <rect
                width="75"
                height="103"
                fill="#DCE5E1"
                stroke="#293241"
                strokeOpacity=".3"
              />

              <circle
                cx="37.5"
                cy="26"
                r="13"
                fill={['#AE5D29', '#614335', '#D08B5B'][index]}
              />

              <path
                d="M16 57 Q18 39 37 39 Q57 39 59 57Z"
                fill={['#C62828', '#00897B', '#293241'][index]}
              />

              <rect
                x="12"
                y="67"
                width="51"
                height="4"
                fill="#293241"
                opacity=".6"
              />

              <rect
                x="19"
                y="76"
                width="37"
                height="3"
                fill="#293241"
                opacity=".25"
              />

              <rect
                x="12"
                y="86"
                width="51"
                height="9"
                fill="#00897B"
              />
            </g>
          ))}
        </>
      )}

      <circle
        cx="403"
        cy="171"
        r="27"
        fill="#00897B"
        stroke="#293241"
        strokeWidth="2"
      />

      <path
        d="M391 171 L400 180 L416 161"
        fill="none"
        stroke="#F4F1EA"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =========================================
   GENERIC CATEGORY ILLUSTRATION
========================================= */

function CategoryIllustration({
  category,
}: {
  category: string;
}) {
  const config = getCategoryConfig(category);
  const Icon = config.icon;

  if (category === 'community') {
    return <CommunityIllustration />;
  }

  if (
    category === 'digital' ||
    category === 'economic_empowerment'
  ) {
    return <DigitalIllustration />;
  }

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: config.background }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 480 240"
        className="absolute inset-0 w-full h-full"
      >
        <g
          fill="none"
          stroke={config.color}
          strokeOpacity=".17"
        >
          <circle cx="240" cy="120" r="110" />
          <circle cx="240" cy="120" r="85" />
          <circle
            cx="240"
            cy="120"
            r="65"
            strokeDasharray="5 7"
          />

          <path d="M0 120 H480 M240 0 V240" />
          <path d="M0 0 L480 240 M480 0 L0 240" />
        </g>

        <g fill={config.color} opacity=".5">
          <circle cx="130" cy="120" r="5" />
          <circle cx="350" cy="120" r="5" />
          <circle cx="240" cy="35" r="4" />
          <circle cx="240" cy="205" r="4" />
        </g>
      </svg>

      <div
        className="relative w-20 h-20 md:w-24 md:h-24 flex items-center justify-center border-2 border-[#293241] shadow-[5px_5px_0px_#293241] bg-[#F4F1EA]"
      >
        <Icon
          className="w-10 h-10 md:w-12 md:h-12"
          style={{ color: config.color }}
          strokeWidth={1.5}
        />
      </div>
    </div>
  );
}

/* =========================================
   REUSABLE IMAGE COMPONENT

   Admin image takes priority.
   Broken or missing images use illustrations.
========================================= */

function ImpactVisual({
  image,
  category = 'other',
  alt = '',
  className = 'h-40',
  variant,
  grayscale = false,
}: {
  image?: string | null;
  category?: string;
  alt?: string;
  className?: string;
  variant?: 'campus' | 'bdi';
  grayscale?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  return (
    <div
      className={`relative overflow-hidden bg-[#DCE5E1] group ${className}`}
    >
      {image && !failed ? (
        <img
          src={image}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.035] ${
            grayscale ? 'grayscale' : ''
          }`}
        />
      ) : variant ? (
        <DigitalIllustration variant={variant} />
      ) : (
        <CategoryIllustration category={category} />
      )}
    </div>
  );
}

/* =========================================
   SECTION HEADING
========================================= */

function SectionHeading({
  number,
  label,
  title,
  description,
}: {
  number: string;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-2 mb-5">
      <div className="flex items-center gap-3">
        <span className="text-xs font-black text-[#00897B]">
          {number}
        </span>

        <span className="h-px w-7 bg-[#00897B]" />

        <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#00897B]">
          {label}
        </span>
      </div>

      <h2 className={`${headingClass} text-xl md:text-2xl`}>
        {title}
      </h2>

      {description && (
        <p className={`${bodyClass} max-w-3xl`}>
          {description}
        </p>
      )}
    </div>
  );
}

/* =========================================
   PROGRESS INDICATOR
========================================= */

function ProgressIndicator({
  metric,
}: {
  metric: ImpactMetric;
}) {
  const target = Number(metric.target_value);

  if (!metric.target_value || target <= 0) {
    return null;
  }

  const current =
    metric.value === null
      ? null
      : Number(metric.value);

  const progress =
    current === null
      ? null
      : (current / target) * 100;

  const boundedProgress =
    progress === null
      ? 0
      : Math.min(100, Math.max(0, progress));

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#293241]">
            {metric.label}
          </p>

          <p className="text-lg font-extrabold text-[#293241] mt-1">
            {current === null
              ? 'Pending'
              : formatValue(metric)}

            <span className="text-xs font-medium text-[#293241]/70">
              {' / '}
              {formatNumber(target)}
            </span>
          </p>
        </div>

        {progress !== null && (
          <span className="text-xs font-bold text-[#00897B]">
            {metric.suffix === '+' ? '≥ ' : ''}
            {progress.toFixed(1)}%
          </span>
        )}
      </div>

      <div
        className="h-2 bg-[#293241]/10 border border-[#293241]/20 overflow-hidden"
        role={progress === null ? undefined : 'progressbar'}
        aria-label={metric.label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={
          progress === null ? undefined : boundedProgress
        }
      >
        <div
          className="h-full bg-[#00897B] transition-all duration-700"
          style={{ width: `${boundedProgress}%` }}
        />
      </div>

      {current === null && (
        <p className="text-[11px] text-[#293241]/75">
          Confirmed cumulative reach is being documented.
        </p>
      )}
    </div>
  );
}

/* =========================================
   DYNAMIC IMPACT CARD
========================================= */

function ImpactCard({
  metric,
}: {
  metric: ImpactMetric;
}) {
  const config = getCategoryConfig(metric.category);
  const Icon = config.icon;

  return (
    <article className={`${panelClass} h-full flex flex-col`}>
      <ImpactVisual
        image={metric.image_url}
        category={metric.category}
        alt={metric.label}
        className="h-36 md:h-40 border-b-2 border-[#0A0A0A]"
      />

      <div className="p-4 md:p-5 space-y-3 flex-1">
        <div className="flex items-center gap-2">
          <Icon
            className="w-4 h-4 shrink-0"
            style={{ color: config.color }}
          />

          <span
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: config.color }}
          >
            {config.label}
          </span>
        </div>

        {metric.target_value !== null &&
        metric.target_value > 0 ? (
          <ProgressIndicator metric={metric} />
        ) : (
          <div>
            <p
              className={`${headingClass} ${
                metric.value === null
                  ? 'text-base'
                  : 'text-2xl md:text-3xl'
              }`}
              style={{ color: config.color }}
            >
              {metric.value === null
                ? 'Impact Assessment Ongoing'
                : formatValue(metric)}
            </p>

            <h3 className="text-sm font-bold text-[#293241] mt-1">
              {metric.label}
            </h3>
          </div>
        )}

        {metric.description && (
          <p className="text-xs leading-relaxed text-[#293241]/90">
            {metric.description}
          </p>
        )}
      </div>
    </article>
  );
}

/* =========================================
   MAIN IMPACT PAGE
========================================= */

export default function ImpactPage() {
  const [metrics, setMetrics] = useState<ImpactMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMetrics = async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('impact_metrics')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true })
        .order('label', { ascending: true });

      if (error) throw error;

      setMetrics(data || []);
    } catch (err) {
      console.error('Impact metrics error:', err);

      setError(
        'Unable to load impact statistics at the moment.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const getMetric = (key: string) =>
    metrics.find(metric => metric.metric_key === key);

  const lives = getMetric('lives_impacted');
  const empowered = getMetric('people_empowered');
  const community = getMetric('community_members');
  const foc = getMetric('foc_opportunities');

  const schools = getMetric('menstrual_schools');
  const girls = getMetric('menstrual_girls');

  const firstSchool = getMetric(
    'menstrual_first_school_target'
  );

  const children = getMetric('children_supported');
  const bdi = getMetric('bdi_reach');

  const showOverview = Boolean(
    lives || empowered || community || foc
  );

  const showMenstrual = Boolean(
    schools || girls || firstSchool
  );

  const showHumanitarian = Boolean(
    showMenstrual || children
  );

  const showDigital = Boolean(foc || bdi);

  const additionalMetrics = metrics.filter(
    metric => !knownKeys.includes(metric.metric_key)
  );

  const groupedImpacts = new Map<string, ImpactMetric[]>();

  additionalMetrics.forEach(metric => {
    const category = metric.category || 'other';

    groupedImpacts.set(category, [
      ...(groupedImpacts.get(category) || []),
      metric,
    ]);
  });

  const latestUpdate = metrics.reduce((latest, metric) => {
    const date = new Date(metric.updated_at).getTime();

    return Number.isFinite(date)
      ? Math.max(latest, date)
      : latest;
  }, 0);

  const lastUpdated = latestUpdate
    ? new Date(latestUpdate).toLocaleDateString('en-NG', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const humanitarianNumber = showOverview ? 2 : 1;

  const digitalNumber =
    humanitarianNumber + (showHumanitarian ? 1 : 0);

  const additionalNumber =
    digitalNumber + (showDigital ? 1 : 0);

  const sectionNumber = (value: number) =>
    String(value).padStart(2, '0');

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 md:pt-12 pb-16 space-y-10 md:space-y-12">

      {/* =====================================
          PAGE INTRODUCTION
      ===================================== */}

      <ScrollReveal variant="fade-up">
        <section className="space-y-5">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293241]/30 pb-3">

            <div className="flex items-center gap-2 text-[#00897B]">
              <Activity className="w-4 h-4" />

              <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">
                Our Impact
              </span>
            </div>

            {lastUpdated && (
              <span className="text-[11px] text-[#293241]/75">
                Updated {lastUpdated}
              </span>
            )}

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end">

            <div className="lg:col-span-7 space-y-3">

              <h1 className={`${headingClass} text-3xl md:text-4xl leading-[1.15]`}>
                Extending Love.

                <span className="block text-[#00897B]">
                  Creating Lasting Impact.
                </span>
              </h1>

              <div className="flex items-center gap-2 text-xs font-semibold text-[#293241]">
                <MapPin className="w-3.5 h-3.5 text-[#C62828]" />

                Rooted in Bauchi. Reaching across Nigeria.
              </div>

            </div>

            <div className="lg:col-span-5">

              <p className={`${bodyClass} md:text-[15px]`}>
                As a women-led humanitarian foundation,
                we work to reduce vulnerability, advance
                disability inclusion and create sustainable
                opportunities for underserved communities
                through humanitarian action, education,
                healthcare, protection and economic
                empowerment.
              </p>

            </div>

          </div>

          <div className="flex flex-wrap items-center gap-3">

            <Link
              href="/projects"
              className="inline-flex items-center gap-2 bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-4 py-2.5 text-xs font-bold hover:bg-[#293241] transition-colors"
            >
              Explore Our Work
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <Link
              href="/stories"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#293241] hover:text-[#00897B] px-2 py-2"
            >
              Read Impact Stories
              <ArrowRight className="w-4 h-4" />
            </Link>

          </div>

        </section>
      </ScrollReveal>

      {/* LOADING */}

      {loading && (
        <div className={`${panelClass} p-6 flex items-center justify-center gap-2 text-sm text-[#00897B]`}>
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading impact statistics...
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div
          role="alert"
          className="bg-[#F4F1EA]/90 border-2 border-[#C62828] p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm text-[#C62828]">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>

          <button
            type="button"
            onClick={fetchMetrics}
            className="inline-flex items-center gap-2 border border-[#0A0A0A] px-3 py-2 text-xs font-bold"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && metrics.length === 0 && (
        <div className={`${panelClass} p-5 text-sm text-[#293241]`}>
          Impact records are currently being updated.
        </div>
      )}

      {/* =====================================
          01. VISUAL IMPACT OVERVIEW
      ===================================== */}

      {!loading && !error && showOverview && (
        <section>

          <ScrollReveal variant="fade-up">
            <SectionHeading
              number="01"
              label="Our Collective Reach"
              title="Impact at a Glance"
              description="Reported outcomes across our humanitarian, community and digital initiatives."
            />
          </ScrollReveal>

          {/* HOMEPAGE-INSPIRED PHOTOGRAPHIC GRID */}

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 md:gap-4">

            {/* LEFT OUTREACH PHOTOGRAPH */}

            <div className="col-span-1 lg:col-span-3">
              <ScrollReveal
                variant="slide-left"
                className="h-full"
              >
                <ImpactVisual
                  image={IMPACT_IMAGES.left}
                  category="humanitarian"
                  alt="A child taking part in a community outreach activity"
                  className="h-52 sm:h-64 lg:h-[320px] rounded-[16px]"
                  grayscale
                />
              </ScrollReveal>
            </div>

            {/* CENTRAL STATISTICS */}

            <div className="col-span-1 lg:col-span-4 grid grid-rows-2 gap-3 md:gap-4">

              {empowered && (
                <ScrollReveal
                  variant="drop-down"
                  className="h-full"
                >
                  <div className="relative h-full min-h-[100px] lg:min-h-[152px] overflow-hidden rounded-[16px] bg-[#F7F3A5]">

                    <div className="absolute inset-0">
                      <ImpactVisual
                        image={
                          empowered.image_url ||
                          IMPACT_IMAGES.middle
                        }
                        category="economic_empowerment"
                        className="h-full"
                      />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-r from-[#F7F3A5] via-[#F7F3A5]/95 to-[#F7F3A5]/10" />

                    <div className="relative z-10 p-3 md:p-5 h-full flex flex-col justify-center">

                      <p className={`${headingClass} text-2xl sm:text-3xl md:text-4xl text-[#0A0A0A]`}>
                        {formatValue(empowered)}
                      </p>

                      <h3 className="text-xs md:text-sm font-bold text-[#293241] mt-1">
                        {empowered.label}
                      </h3>

                      {empowered.description && (
                        <p className="hidden sm:block max-w-[75%] text-[11px] leading-relaxed text-[#293241]/80 mt-2">
                          {empowered.description}
                        </p>
                      )}

                    </div>
                  </div>
                </ScrollReveal>
              )}

              {lives && (
                <ScrollReveal
                  variant="fade-up"
                  className="h-full"
                >
                  <div className="relative h-full min-h-[100px] lg:min-h-[152px] rounded-[16px] bg-[#DCE5E1] overflow-hidden p-3 md:p-5 flex flex-col justify-center">

                    {lives.image_url ? (
                      <>
                        <div className="absolute inset-0">
                          <ImpactVisual
                            image={lives.image_url}
                            category="overview"
                            className="h-full"
                          />
                        </div>

                        <div className="absolute inset-0 bg-[#DCE5E1]/85" />
                      </>
                    ) : (
                      <Globe2
                        className="absolute -right-4 -bottom-8 w-32 h-32 text-[#00897B]/10"
                        strokeWidth={1}
                      />
                    )}

                    <div className="relative">

                      <p className={`${headingClass} text-3xl sm:text-4xl md:text-5xl text-[#0A0A0A]`}>
                        {formatValue(lives)}
                      </p>

                      <h3 className="text-xs md:text-sm font-bold text-[#293241] mt-1">
                        {lives.label}
                      </h3>

                      {lives.description && (
                        <p className="hidden sm:block text-[11px] leading-relaxed text-[#293241]/80 mt-2">
                          {lives.description}
                        </p>
                      )}

                    </div>

                  </div>
                </ScrollReveal>
              )}

              {!lives && !empowered && (
                <CategoryIllustration category="overview" />
              )}

            </div>

            {/* RIGHT OUTREACH PHOTOGRAPH */}

            <div className="col-span-2 lg:col-span-5">
              <ScrollReveal
                variant="slide-right"
                className="h-full"
              >
                <ImpactVisual
                  image={IMPACT_IMAGES.right}
                  category="humanitarian"
                  alt="Children together during a community activity"
                  className="h-44 sm:h-56 lg:h-[320px] rounded-[16px]"
                  grayscale
                />
              </ScrollReveal>
            </div>

          </div>

          {/* COMMUNITY AND ECONOMIC REACH */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mt-4">

            {community && (
              <ScrollReveal variant="fade-up">
                <article className={`${panelClass} grid grid-cols-[40%_60%] min-h-[155px] h-full`}>

                  <ImpactVisual
                    image={community.image_url}
                    category="community"
                    alt="Community members"
                    className="h-full min-h-[155px] border-r border-[#0A0A0A]"
                  />

                  <div className="p-3 md:p-5 flex flex-col justify-center">

                    <Users className="w-4 h-4 text-[#00897B] mb-2" />

                    <p className={`${headingClass} text-2xl md:text-3xl text-[#00897B]`}>
                      {formatValue(community)}
                    </p>

                    <h3 className="text-xs md:text-sm font-bold text-[#293241]">
                      {community.label}
                    </h3>

                    {community.description && (
                      <p className="text-[11px] leading-relaxed text-[#293241]/85 mt-2">
                        {community.description}
                      </p>
                    )}

                  </div>

                </article>
              </ScrollReveal>
            )}

            {foc && (
              <ScrollReveal variant="fade-up" delay={100}>
                <article className={`${panelClass} grid grid-cols-[40%_60%] min-h-[155px] h-full`}>

                  <ImpactVisual
                    image={foc.image_url}
                    category="digital"
                    variant="campus"
                    alt="Find One Campus"
                    className="h-full min-h-[155px] border-r border-[#0A0A0A]"
                  />

                  <div className="p-3 md:p-5 flex flex-col justify-center">

                    <BriefcaseBusiness className="w-4 h-4 text-[#00897B] mb-2" />

                    <p className={`${headingClass} text-2xl md:text-3xl text-[#00897B]`}>
                      {formatValue(foc)}
                    </p>

                    <h3 className="text-xs md:text-sm font-bold text-[#293241]">
                      {foc.label}
                    </h3>

                    {foc.description && (
                      <p className="text-[11px] leading-relaxed text-[#293241]/85 mt-2">
                        {foc.description}
                      </p>
                    )}

                  </div>

                </article>
              </ScrollReveal>
            )}

          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#293241]/75">
            Impact indicators may overlap and should not
            be added together as separate beneficiary totals.
          </p>

        </section>
      )}

      {/* =====================================
          HUMANITARIAN ACTION
      ===================================== */}

      {!loading && !error && showHumanitarian && (
        <section>

          <ScrollReveal variant="fade-up">
            <SectionHeading
              number={sectionNumber(humanitarianNumber)}
              label="Humanitarian Action"
              title="Health, Dignity & Community Welfare"
              description="Addressing immediate needs while building pathways towards healthier, more inclusive and self-reliant communities."
            />
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">

            {/* MENSTRUAL HEALTH */}

            {showMenstrual && (
              <div className={children ? 'lg:col-span-7' : 'lg:col-span-12'}>

                <ScrollReveal
                  variant="fade-up"
                  className="h-full"
                >
                  <article className={`${panelClass} h-full flex flex-col`}>

                    <ImpactVisual
                      image={
                        schools?.image_url ||
                        girls?.image_url ||
                        firstSchool?.image_url
                      }
                      category="menstrual_health"
                      alt="Menstrual health education programme"
                      className="h-40 md:h-48 border-b-2 border-[#0A0A0A]"
                    />

                    <div className="p-4 md:p-5 space-y-4 flex-1">

                      <div className="flex items-center justify-between gap-3">

                        <div className="flex items-center gap-2 text-[#00897B]">
                          <School className="w-4 h-4" />

                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            Health & Education
                          </span>
                        </div>

                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#00897B]">

                          <span className="w-1.5 h-1.5 rounded-full bg-[#00897B]" />

                          {schools?.value != null &&
                          schools.target_value &&
                          schools.value >= schools.target_value &&
                          girls?.value != null &&
                          girls.target_value &&
                          girls.value >= girls.target_value
                            ? 'Targets Reached'
                            : 'Ongoing'}

                        </span>

                      </div>

                      <h3 className={`${headingClass} text-lg md:text-xl`}>
                        Menstrual Health Education & Support
                      </h3>

                      <p className={bodyClass}>
                        Our inclusive menstrual health education
                        and support programme

                        {girls?.target_value && schools?.target_value
                          ? ` targets ${formatNumber(girls.target_value)} girls across ${formatNumber(schools.target_value)} schools`
                          : ' supports schoolgirls'}

                        {' '}in Bauchi State, including girls
                        with disabilities and special
                        educational needs.
                      </p>

                      <p className={bodyClass}>
                        Through menstrual hygiene education,
                        sanitary materials and educational
                        resources, we promote dignity,
                        confidence and equal participation
                        in education.
                      </p>

                      {/* PROGRAMME NUMBERS */}

                      <div className="grid grid-cols-2 gap-4 border-y border-[#293241]/20 py-4">

                        {girls && (
                          <div>
                            <p className={`${headingClass} ${
                              girls.value === null
                                ? 'text-base'
                                : 'text-2xl md:text-3xl'
                            } text-[#00897B]`}>
                              {formatValue(girls)}
                            </p>

                            <p className="text-xs font-semibold text-[#293241] mt-1">
                              {girls.label}
                            </p>
                          </div>
                        )}

                        {girls?.target_value && (
                          <div className="border-l border-[#293241]/20 pl-4">

                            <p className={`${headingClass} text-2xl md:text-3xl`}>
                              {formatNumber(girls.target_value)}
                            </p>

                            <p className="text-xs font-semibold text-[#293241] mt-1">
                              Overall Girls Target
                            </p>

                          </div>
                        )}

                      </div>

                      <div className="space-y-4">
                        {schools && (
                          <ProgressIndicator metric={schools} />
                        )}

                        {girls && (
                          <ProgressIndicator metric={girls} />
                        )}
                      </div>

                      {/* FIRST SCHOOL */}

                      {firstSchool && (
                        <div className="flex items-start gap-3 border-t border-[#293241]/20 pt-4">

                          <ShieldCheck className="w-5 h-5 text-[#00897B] shrink-0" />

                          <div className="space-y-1">

                            <h4 className="text-xs font-bold text-[#293241]">
                              First School Milestone
                            </h4>

                            <p className="text-lg font-extrabold text-[#00897B]">
                              {formatValue(firstSchool)}
                            </p>

                            <p className="text-xs leading-relaxed text-[#293241]/85">
                              {firstSchool.description ||
                                firstSchool.label}
                            </p>

                          </div>

                        </div>
                      )}

                      {/* DISABILITY INCLUSION */}

                      <div className="flex items-start gap-3 border-l-2 border-[#00897B] bg-[#00897B]/5 p-3">

                        <Accessibility className="w-5 h-5 text-[#00897B] shrink-0" />

                        <div className="space-y-1">

                          <h4 className="text-xs font-bold text-[#293241]">
                            Inclusive by Design
                          </h4>

                          <p className="text-xs leading-relaxed text-[#293241]">
                            Girls with disabilities are an
                            integral part of our programme.
                            We aim to ensure that menstrual
                            health education, sanitary resources
                            and support are inclusive and accessible.
                          </p>

                        </div>

                      </div>

                    </div>

                    <div className="border-t border-[#0A0A0A] px-4 md:px-5 py-3 flex flex-wrap items-center justify-between gap-2">

                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#293241]">
                        <MapPin className="w-3.5 h-3.5 text-[#00897B]" />
                        Bauchi State, Nigeria
                      </span>

                      <Link
                        href="/projects"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#00897B] hover:underline"
                      >
                        Explore Programme
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                    </div>

                  </article>
                </ScrollReveal>

              </div>
            )}

            {/* CHILDREN'S DAY OUTREACH */}

            {children && (
              <div className={showMenstrual ? 'lg:col-span-5' : 'lg:col-span-12'}>

                <ScrollReveal
                  variant="fade-up"
                  delay={100}
                  className="h-full"
                >
                  <article className={`${panelClass} h-full flex flex-col`}>

                    <ImpactVisual
                      image={children.image_url}
                      category="humanitarian"
                      alt="Children's Day Community Outreach"
                      className="h-40 md:h-48 border-b-2 border-[#0A0A0A]"
                    />

                    <div className="p-4 md:p-5 space-y-4 flex-1">

                      <div className="flex items-center justify-between gap-2">

                        <div className="flex items-center gap-2 text-[#C62828]">
                          <Heart className="w-4 h-4" />

                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            Community Welfare
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#00897B]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Completed
                        </span>

                      </div>

                      <h3 className={`${headingClass} text-lg md:text-xl`}>
                        Children&apos;s Day Community Outreach
                      </h3>

                      <p className={bodyClass}>
                        Providing vulnerable children in
                        Gwalameji with clean clothing through
                        our Clothes Bank, wholesome meals
                        and fresh homemade Zobo drinks.
                      </p>

                      <div className="border-y border-[#293241]/20 py-4">

                        {children.target_value ? (
                          <ProgressIndicator metric={children} />
                        ) : (
                          <>
                            <p className={`${headingClass} ${
                              children.value === null
                                ? 'text-base'
                                : 'text-3xl'
                            } text-[#C62828]`}>
                              {formatValue(children)}
                            </p>

                            <h4 className="text-xs font-bold text-[#293241] mt-1">
                              {children.label}
                            </h4>
                          </>
                        )}

                        {children.description && (
                          <p className="text-xs leading-relaxed text-[#293241]/80 mt-2">
                            {children.description}
                          </p>
                        )}

                      </div>

                      <div className="grid grid-cols-2 gap-3">

                        {[
                          'Clothing Support',
                          'Nutritious Meals',
                          'Community Welfare',
                          'Dignity & Inclusion',
                        ].map(item => (
                          <div
                            key={item}
                            className="flex items-center gap-2"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#00897B] shrink-0" />

                            <span className="text-[11px] font-semibold text-[#293241]">
                              {item}
                            </span>
                          </div>
                        ))}

                      </div>

                    </div>

                    <div className="border-t border-[#0A0A0A] px-4 md:px-5 py-3 flex flex-wrap items-center justify-between gap-2">

                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#293241]">
                        <MapPin className="w-3.5 h-3.5 text-[#C62828]" />
                        Gwalameji, Bauchi
                      </span>

                      <Link
                        href="/stories"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#00897B] hover:underline"
                      >
                        Impact Stories
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                    </div>

                  </article>
                </ScrollReveal>

              </div>
            )}

          </div>

        </section>
      )}

      {/* =====================================
          DIGITAL & ECONOMIC EMPOWERMENT
      ===================================== */}

      {!loading && !error && showDigital && (
        <section>

          <ScrollReveal variant="fade-up">
            <SectionHeading
              number={sectionNumber(digitalNumber)}
              label="Sustainable Opportunities"
              title="Digital & Economic Empowerment"
              description="Leveraging digital infrastructure, strategic collaborations and access to opportunities to support long-term economic participation."
            />
          </ScrollReveal>

          <div className="space-y-4">

            {/* FIND ONE CAMPUS */}

            {foc && (
              <ScrollReveal variant="fade-up">

                <article className={`${panelClass} grid grid-cols-1 md:grid-cols-12`}>

                  <div className="md:col-span-3">

                    <ImpactVisual
                      image={foc.image_url}
                      category="digital"
                      variant="campus"
                      alt="Find One Campus"
                      className="h-36 md:h-full md:min-h-[190px] border-b-2 md:border-b-0 md:border-r-2 border-[#0A0A0A]"
                    />

                  </div>

                  <div className="md:col-span-6 p-4 md:p-5 space-y-3">

                    <div className="flex items-center gap-2">

                      <GraduationCap className="w-5 h-5 text-[#00897B]" />

                      <h3 className={`${headingClass} text-lg`}>
                        Find One Campus
                      </h3>

                    </div>

                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#00897B]">
                      The World Is One Big Campus
                    </p>

                    <p className={bodyClass}>
                      Connecting professionals, skilled
                      individuals and service providers
                      with prospective clients, improving
                      professional visibility and creating
                      pathways for people to earn through
                      their talents, skills and professions.
                    </p>

                    <a
                      href="https://findoncampus.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00897B] hover:underline"
                    >
                      Explore Find One Campus
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>

                  </div>

                  <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-[#293241]/25 p-4 md:p-5 flex flex-col justify-center">

                    {foc.target_value ? (
                      <ProgressIndicator metric={foc} />
                    ) : (
                      <>
                        <p className={`${headingClass} ${
                          foc.value === null
                            ? 'text-base'
                            : 'text-3xl'
                        } text-[#00897B]`}>
                          {formatValue(foc)}
                        </p>

                        <h4 className="text-xs font-bold text-[#293241] mt-1">
                          {foc.label}
                        </h4>
                      </>
                    )}

                    {foc.description && (
                      <p className="text-[11px] leading-relaxed text-[#293241]/80 mt-2">
                        {foc.description}
                      </p>
                    )}

                  </div>

                </article>

              </ScrollReveal>
            )}

            {/* BDI */}

            {bdi && (
              <ScrollReveal variant="fade-up" delay={100}>

                <article className={`${panelClass} grid grid-cols-1 md:grid-cols-12`}>

                  <div className="md:col-span-3">

                    <ImpactVisual
                      image={bdi.image_url}
                      category="digital"
                      variant="bdi"
                      alt="Bauchi State Development Initiative"
                      className="h-36 md:h-full md:min-h-[190px] border-b-2 md:border-b-0 md:border-r-2 border-[#0A0A0A]"
                    />

                  </div>

                  <div className="md:col-span-6 p-4 md:p-5 space-y-3">

                    <div className="flex items-center gap-2">

                      <Building2 className="w-5 h-5 text-[#00897B] shrink-0" />

                      <h3 className={`${headingClass} text-lg`}>
                        Bauchi State Development Initiative
                      </h3>

                    </div>

                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#00897B]">
                      Investment & Regional Development
                    </p>

                    <p className={bodyClass}>
                      A private-sector-led investment
                      promotion initiative developed
                      through MX2, facilitating access to
                      regional investment opportunities,
                      strategic partnerships and economic
                      development through digital
                      infrastructure and investment information.
                    </p>

                    <a
                      href="https://mx2bdi.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00897B] hover:underline"
                    >
                      Explore BDI
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>

                  </div>

                  <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-[#293241]/25 p-4 md:p-5 flex flex-col justify-center space-y-2">

                    <Activity className="w-5 h-5 text-[#00897B]" />

                    {bdi.target_value ? (
                      <ProgressIndicator metric={bdi} />
                    ) : (
                      <>
                        <p className={`${headingClass} ${
                          bdi.value === null
                            ? 'text-base'
                            : 'text-3xl'
                        } text-[#00897B]`}>
                          {bdi.value === null
                            ? 'Impact Assessment Ongoing'
                            : formatValue(bdi)}
                        </p>

                        <h4 className="text-xs font-bold text-[#293241]">
                          {bdi.label}
                        </h4>
                      </>
                    )}

                    {bdi.description && (
                      <p className="text-[11px] leading-relaxed text-[#293241]/80">
                        {bdi.description}
                      </p>
                    )}

                  </div>

                </article>

              </ScrollReveal>
            )}

          </div>

        </section>
      )}

      {/* =====================================
          AUTOMATIC NEW IMPACT RECORDS
      ===================================== */}

      {!loading && !error && additionalMetrics.length > 0 && (
        <section className="space-y-6">

          <ScrollReveal variant="fade-up">

            <SectionHeading
              number={sectionNumber(additionalNumber)}
              label="Expanding Our Reach"
              title="More Ways We Are Making a Difference"
              description="Explore the growing impact of our programmes, projects and community development initiatives."
            />

          </ScrollReveal>

          {Array.from(groupedImpacts.entries()).map(
            ([category, records]) => {
              const config = getCategoryConfig(category);
              const Icon = config.icon;

              return (
                <div key={category} className="space-y-3">

                  <div className="flex items-center gap-3">

                    <Icon className="w-4 h-4 text-[#00897B] shrink-0" />

                    <h3 className={`${headingClass} text-base md:text-lg`}>
                      {config.label}
                    </h3>

                    <div className="flex-1 h-px bg-[#293241]/20" />

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">

                    {records.map((metric, index) => (
                      <ScrollReveal
                        key={metric.id}
                        variant="fade-up"
                        delay={Math.min(index * 60, 240)}
                        className="h-full"
                      >
                        <ImpactCard metric={metric} />
                      </ScrollReveal>
                    ))}

                  </div>

                </div>
              );
            }
          )}

        </section>
      )}

      {/* =====================================
          ACCOUNTABILITY
      ===================================== */}

      <ScrollReveal variant="fade-up">

        <section className="border-y border-[#293241]/30 py-5">

          <div className="flex items-start gap-3 md:gap-4">

            <ShieldCheck className="w-6 h-6 text-[#00897B] shrink-0 mt-0.5" />

            <div className="space-y-2">

              <h3 className={`${headingClass} text-base`}>
                Measuring Impact Responsibly
              </h3>

              <p className={`${bodyClass} max-w-4xl`}>
                We recognise that meaningful impact extends
                beyond numbers. Our reported indicators reflect
                documented activities, reported reach and access
                to opportunities. Programme targets are
                distinguished from confirmed outcomes, while
                initiatives without quantified results remain
                subject to ongoing assessment.
              </p>

              {lastUpdated && (
                <p className="text-[11px] font-semibold text-[#00897B]">
                  Impact records last updated: {lastUpdated}
                </p>
              )}

            </div>

          </div>

        </section>

      </ScrollReveal>

      {/* =====================================
          CALL TO ACTION
      ===================================== */}

      <ScrollReveal variant="fade-up">

        <section className="relative isolate overflow-hidden bg-[#293241] text-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A]">

          <img
            src={IMPACT_IMAGES.community}
            alt=""
            loading="lazy"
            className="absolute inset-0 -z-20 w-full h-full object-cover object-center"
          />

          <div className="absolute inset-0 -z-10 bg-[#293241]/90" />

          <div className="p-5 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">

            <div className="space-y-2 max-w-xl">

              <div className="flex items-center gap-2 text-[#FFFFFE]/80">

                <Heart className="w-4 h-4" />

                <span className="text-[10px] font-bold uppercase tracking-widest">
                  Be Part of the Impact
                </span>

              </div>

              <h2 className="font-['Bricolage_Grotesque'] font-extrabold text-xl md:text-2xl tracking-tight">
                Together, We Can Extend Our Reach.
              </h2>

              <p className="text-xs md:text-sm leading-relaxed text-[#FFFFFE]/90">
                Help us build more inclusive communities
                and sustainable opportunities for people
                across Nigeria.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">

              <Link
                href="/donate"
                className="inline-flex items-center justify-center gap-2 bg-[#C62828] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-4 py-3 text-xs font-bold hover:bg-[#00897B] transition-colors"
              >
                Support Our Work
                <Heart className="w-4 h-4" />
              </Link>

              <Link
                href="/partner"
                className="inline-flex items-center justify-center gap-2 bg-[#F4F1EA] text-[#293241] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-4 py-3 text-xs font-bold hover:bg-white transition-colors"
              >
                Partner With Us
                <ArrowUpRight className="w-4 h-4" />
              </Link>

            </div>

          </div>

        </section>

      </ScrollReveal>

    </main>
  );
}
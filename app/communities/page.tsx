'use client';

import { useState, useRef } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

import {
  Globe2,
  Users,
  Heart,
  HeartHandshake,
  MapPin,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Check,
  Copy,
  Loader2,
  AlertCircle,
  TrendingUp,
  Share2,
  Lightbulb,
  Sprout,
  Megaphone,
  Building2,
} from 'lucide-react';

// ==================================================
// CONFIGURATION
// ==================================================

const FOCUS_AREAS = [
  'Education and digital literacy',
  'Women and girls empowerment',
  'Disability inclusion and accessibility',
  'Community health and wellbeing',
  'Economic empowerment',
  'Humanitarian welfare and protection',
  'Supporting good ideas and innovation',
  'Make Love Contagious',
  'Other community initiatives',
];

const STEPS = [
  {
    title: 'Your Community',
    icon: Globe2,
    color: '#00897B',
  },
  {
    title: 'Your People',
    icon: Users,
    color: '#C62828',
  },
  {
    title: 'Your Vision',
    icon: Lightbulb,
    color: '#7C3AED',
  },
  {
    title: 'Stay Connected',
    icon: HeartHandshake,
    color: '#0284C7',
  },
];

const SOCIAL_FIELDS = [
  { key: 'instagram_url', label: 'Instagram' },
  { key: 'facebook_url', label: 'Facebook' },
  { key: 'linkedin_url', label: 'LinkedIn' },
  { key: 'tiktok_url', label: 'TikTok' },
  { key: 'website_url', label: 'Website' },
  { key: 'other_social_url', label: 'Other social link' },
] as const;

const INITIAL_FORM = {
  community_name: '',
  country: '',
  city: '',
  community_stage: 'planning',
  coordinator_name: '',
  email: '',
  phone: '',
  current_members: '1',
  target_members: '',
  start_date: '',
  focus_areas: [] as string[],
  community_plans: '',
  community_structure: '',
  instagram_url: '',
  facebook_url: '',
  linkedin_url: '',
  tiktok_url: '',
  website_url: '',
  other_social_url: '',
  support_needed: '',
  public_email: '',
  public_phone: '',
  public_whatsapp: '',
  how_to_join: '',
  public_listing: false,
  consent: false,
};

type CommunityForm = typeof INITIAL_FORM;

const INPUT_CLASS =
  'w-full bg-[#FFFFFE] border-2 border-[#0A0A0A] px-4 py-3 text-sm text-[#293241] outline-none focus:border-[#00897B] focus:shadow-[3px_3px_0px_#00897B] transition-all placeholder:text-[#293241]/40';

const LABEL_CLASS =
  'block text-sm font-bold text-[#293241] mb-2';

const HEADING_CLASS =
  "font-extrabold text-[#293241] font-['Bricolage_Grotesque']";

const CARD_CLASS =
  'border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A]';

const BUTTON_CLASS =
  'inline-flex items-center justify-center gap-2 px-5 py-3.5 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] font-bold text-sm transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0';

// ==================================================
// HELPERS
// ==================================================

function optionalText(value: string) {
  return value.trim() || null;
}

function validUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value.trim());

    return (
      url.protocol === 'https:' ||
      url.protocol === 'http:'
    );
  } catch {
    return false;
  }
}

function validMemberCount(value: string) {
  const number = Number(value);

  return (
    value.trim() !== '' &&
    Number.isSafeInteger(number) &&
    number >= 1 &&
    number <= 2147483647
  );
}

function generateCommunityReference() {
  return `ELI7-${crypto.randomUUID().toUpperCase()}`;
}

// ==================================================
// PAGE
// ==================================================

export default function CommunitiesPage() {
  const [form, setForm] =
    useState<CommunityForm>(INITIAL_FORM);

  const [step, setStep] = useState(0);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');

  const [reference, setReference] = useState('');

  const [copied, setCopied] = useState(false);

  const formRef = useRef<HTMLElement>(null);

  const updateField = <K extends keyof CommunityForm,>(
    key: K,
    value: CommunityForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError('');
  };

  const toggleFocusArea = (area: string) => {
    setForm((previous) => ({
      ...previous,
      focus_areas: previous.focus_areas.includes(area)
        ? previous.focus_areas.filter(
            (item) => item !== area
          )
        : [...previous.focus_areas, area],
    }));

    setError('');
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // ==================================================
  // VALIDATION
  // ==================================================

  const validateStep = (currentStep: number) => {
    if (currentStep === 0) {
      if (
        !form.community_name.trim() ||
        !form.country.trim() ||
        !form.city.trim()
      ) {
        return 'Please provide your community name, country and city or region.';
      }
    }

    if (currentStep === 1) {
      if (!form.coordinator_name.trim()) {
        return 'Please provide the name of your community contact.';
      }

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          form.email.trim()
        )
      ) {
        return 'Please provide a valid email address.';
      }

      if (!validMemberCount(form.current_members)) {
        return 'Please enter a valid current membership number.';
      }

      if (
        form.target_members &&
        !validMemberCount(form.target_members)
      ) {
        return 'Please enter a valid membership goal.';
      }
    }

    if (currentStep === 2) {
      if (form.focus_areas.length === 0) {
        return 'Please select at least one community focus area.';
      }

      if (!form.community_plans.trim()) {
        return 'Please tell us briefly about your community plans.';
      }
    }

    if (currentStep === 3) {
      for (const field of SOCIAL_FIELDS) {
        if (!validUrl(form[field.key])) {
          return `Please enter a valid ${field.label} link beginning with https://.`;
        }
      }

    if (form.public_listing) {
      if (true && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.public_email.trim())) return 'Please enter a valid public community email.';
      if (!form.how_to_join.trim()) return 'Please explain how people can join your community.';
      for (const number of [form.public_phone, form.public_whatsapp]) {
        if (number.trim() && !/^\+[1-9]\d{6,14}$/.test(number.trim())) return 'Use international phone format, such as +234 followed by the number.';
      }
    }
      if (!form.consent) {
        return 'Please confirm your commitment to our shared community values.';
      }
    }

    return '';
  };

  const nextStep = () => {
    const validationError = validateStep(step);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');

    setStep((previous) =>
      Math.min(previous + 1, STEPS.length - 1)
    );

    scrollToForm();
  };

  const previousStep = () => {
    setError('');

    setStep((previous) =>
      Math.max(previous - 1, 0)
    );

    scrollToForm();
  };

  // ==================================================
  // SUBMIT COMMUNITY
  // ==================================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) return;

    if (step < STEPS.length - 1) {
      nextStep();
      return;
    }

    for (let index = 0; index < STEPS.length; index++) {
      const validationError = validateStep(index);

      if (validationError) {
        setStep(index);
        setError(validationError);
        scrollToForm();
        return;
      }
    }

    setSubmitting(true);
    setError('');

    try {
      const communityReference =
        generateCommunityReference();

      const { error: submissionError } =
        await supabase
          .from('global_communities')
          .insert({
            community_reference: communityReference,

            community_name:
              form.community_name.trim(),

            country: form.country.trim(),

            city: form.city.trim(),

            community_stage:
              form.community_stage,

            coordinator_name:
              form.coordinator_name.trim(),

            email:
              form.email.trim().toLowerCase(),

            phone: optionalText(form.phone),

            current_members:
              Number(form.current_members),

            target_members:
              form.target_members
                ? Number(form.target_members)
                : null,

            start_date:
              form.start_date || null,

            focus_areas:
              form.focus_areas,

            community_plans:
              form.community_plans.trim(),

            community_structure:
              optionalText(form.community_structure),

            instagram_url:
              optionalText(form.instagram_url),

            facebook_url:
              optionalText(form.facebook_url),

            linkedin_url:
              optionalText(form.linkedin_url),

            tiktok_url:
              optionalText(form.tiktok_url),

            website_url:
              optionalText(form.website_url),

            other_social_url:
              optionalText(form.other_social_url),

            support_needed:
              optionalText(form.support_needed),
            public_email: form.public_listing ? optionalText(form.public_email) : null,
            public_phone: form.public_listing ? optionalText(form.public_phone) : null,
            public_whatsapp: form.public_listing ? optionalText(form.public_whatsapp) : null,
            how_to_join: form.public_listing ? optionalText(form.how_to_join) : null,
            public_listing: form.public_listing,

            consent: form.consent,
          });

      if (submissionError) {
        throw submissionError;
      }

      setReference(communityReference);

      // Convenience only: remember the reference
      // on this device without creating an account.

      try {
        localStorage.setItem(
          'eli7_community_reference',
          communityReference
        );
      } catch {
        // Submission remains successful even if
        // browser storage is unavailable.
      }

      scrollToForm();

    } catch (submissionError) {
      console.error(
        'Community submission error:',
        submissionError
      );

      setError(
        'We could not save your community information. Please check your connection and try again.'
      );

    } finally {
      setSubmitting(false);
    }
  };

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(reference);

      setCopied(true);

      setTimeout(() => setCopied(false), 2000);

    } catch {
      setError(
        'Please select and copy your community reference manually.'
      );
    }
  };

  const downloadReference = () => {
    const content = [
      'ELI7 FOUNDATION',
      'ELI7 GLOBAL COMMUNITIES',
      '',
      `Community: ${form.community_name}`,
      `Country: ${form.country}`,
      `City / Region: ${form.city}`,
      `Community Reference: ${reference}`,
      '',
      'Use this reference whenever you submit a community progress update.',
      '',
      'https://eli7foundation.org/communities/update',
      '',
      'This is a community notification reference, not a certificate of legal registration or official branch authorization.',
      '',
      'Nobody needs permission to extend love.',
      'Together, We Make Inclusion Real.',
    ].join('\n');

    const blob = new Blob([content], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `${reference}.txt`;

    document.body.appendChild(anchor);

    anchor.click();
    anchor.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const CurrentIcon = STEPS[step].icon;

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">

      {/* BACK NAVIGATION */}

      <Link
        href="/get-involved"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#293241] hover:text-[#C62828] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Get Involved
      </Link>

      {/* ============================================
          HERO
      ============================================ */}

      <section className={`${CARD_CLASS} bg-[#293241] text-white mb-12 md:mb-16`}>

        <div className="p-6 sm:p-10 md:p-14 grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-8 items-center">

          <div>

            <span className="inline-flex items-center gap-2 bg-[#00897B] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] px-3 py-2 text-xs font-bold uppercase tracking-wider mb-6">
              <Globe2 className="w-4 h-4" />
              ELI7 Global Communities
            </span>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-['Bricolage_Grotesque'] leading-[1.08]">
              Start Where You Are.

              <span className="block text-[#F4F1EA]">
                Extend Love Wherever You Go.
              </span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-white/85 leading-relaxed max-w-3xl mt-6">
              Born in Nigeria. Built for humanity.
              Wherever you live, whatever resources
              you have and however small your
              beginning may be, you can build a
              community that makes love, dignity
              and inclusion a reality.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-4 mt-8">

              <button
                type="button"
                onClick={scrollToForm}
                className={`${BUTTON_CLASS} bg-[#00897B] text-white hover:bg-[#00796B]`}
              >
                Start a Community
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/communities/update"
                className={`${BUTTON_CLASS} bg-[#FFFFFE] text-[#293241] hover:bg-[#F4F1EA]`}
              >
                Share a Community Update
                <TrendingUp className="w-4 h-4" />
              </Link>

            </div>

          </div>

          <div className="hidden lg:flex justify-center">

            <div className="relative w-52 h-52 border-2 border-white/25 flex items-center justify-center">

              <Globe2
                className="w-40 h-40 text-[#F4F1EA]"
                strokeWidth={1}
              />

              <div className="absolute -bottom-3 -right-3 w-16 h-16 bg-[#C62828] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] flex items-center justify-center">

                <Heart className="w-8 h-8 fill-current" />

              </div>

            </div>

          </div>

        </div>

        <div className="border-t-2 border-[#0A0A0A] bg-[#00897B] px-5 py-4 text-center">

          <p className="text-sm md:text-base font-bold">
            One Foundation. One Vision.
            A World of Communities.
          </p>

        </div>

      </section>

      {/* ============================================
          COMMUNITY PHILOSOPHY
      ============================================ */}

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-14">

        <div className={`${CARD_CLASS} bg-[#FFFFFE] p-6 md:p-8`}>

          <div className="w-12 h-12 bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center mb-5">

            <HeartHandshake className="w-6 h-6" />

          </div>

          <h2 className={`${HEADING_CLASS} text-2xl md:text-3xl mb-4`}>
            Nobody Needs Permission to Extend Love.
          </h2>

          <div className="space-y-4 text-sm text-[#0A0A0A]/80 leading-relaxed">

            <p>
              ELI7 Foundation is registered in Nigeria,
              but our vision belongs to humanity.
              We welcome people everywhere to build
              locally led communities inspired by
              our objectives.
            </p>

            <p>
              You do not need to wait for us to establish
              an office in your country. Bring people
              together, identify local needs and begin
              making a difference with what you have.
            </p>

            <p>
              This form is not an application for
              permission. It is simply a way for us
              to know you, understand your vision
              and stay connected to your journey.
            </p>

          </div>

        </div>

        <div className={`${CARD_CLASS} bg-[#F4F1EA] p-6 md:p-8`}>

          <div className="w-12 h-12 bg-[#C62828] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center mb-5">

            <Sprout className="w-6 h-6" />

          </div>

          <h2 className={`${HEADING_CLASS} text-2xl md:text-3xl mb-4`}>
            Your Community. Our Shared Vision.
          </h2>

          <p className="text-sm text-[#0A0A0A]/80 leading-relaxed mb-5">
            You can create a local community identity,
            open social media pages, organize activities
            and encourage others to become part of
            the movement.
          </p>

          <div className="flex flex-wrap gap-2 mb-5">

            {[
              'ELI7 United Kingdom Community',
              'ELI7 Ghana Community',
              'ELI7 United States Community',
              'ELI7 Campus Community',
              'ELI7 Lagos Community',
            ].map((name) => (

              <span
                key={name}
                className="text-xs font-bold bg-[#FFFFFE] border border-[#0A0A0A] px-3 py-2 text-[#293241]"
              >
                {name}
              </span>

            ))}

          </div>

          <p className="text-xs text-[#293241]/80 leading-relaxed">
            These are examples of community identities.
            Local communities should be transparent
            about their independent community-led
            status and must not misrepresent themselves
            as legally registered Foundation branches.
          </p>

        </div>

      </section>

      {/* ============================================
          COMMUNITY FORM
      ============================================ */}

      <section
        ref={formRef}
        id="community-form"
        className="scroll-mt-8 mb-16"
      >

        {reference ? (

          /* SUCCESS STATE */

          <div className={`${CARD_CLASS} bg-[#FFFFFE] max-w-3xl mx-auto p-6 sm:p-10 text-center`}>

            <div className="w-20 h-20 mx-auto bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] flex items-center justify-center mb-6">

              <CheckCircle2 className="w-10 h-10" />

            </div>

            <span className="text-xs font-bold uppercase tracking-widest text-[#00897B]">
              Welcome to the Movement
            </span>

            <h2 className={`${HEADING_CLASS} text-3xl md:text-4xl mt-3 mb-4`}>
              Your Journey Begins Here.
            </h2>

            <p className="text-sm md:text-base text-[#293241]/80 leading-relaxed">
              Thank you, {form.coordinator_name}.
              We have received the information about
              your community in {form.city}, {form.country}.
              We look forward to following your journey
              as you extend love and create meaningful
              change.
            </p>

            <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] p-5 mt-8">

              <p className="text-xs font-bold uppercase tracking-wider text-[#293241] mb-3">
                Your Community Reference
              </p>

              <p className="font-mono font-extrabold text-sm sm:text-lg text-[#00897B] break-all select-all">
                {reference}
              </p>

              <p className="text-xs text-[#293241]/70 mt-3">
                Save this reference. You will need it
                whenever you submit a community update.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-3 mt-5">

                <button
                  type="button"
                  onClick={copyReference}
                  className={`${BUTTON_CLASS} bg-[#FFFFFE] text-[#293241]`}
                >

                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}

                  {copied ? 'Copied!' : 'Copy Reference'}

                </button>

                <button
                  type="button"
                  onClick={downloadReference}
                  className={`${BUTTON_CLASS} bg-[#293241] text-white`}
                >
                  Save Reference
                </button>

              </div>

            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-[#C62828] mt-4"
              >
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">

              <Link
                href={`/communities/update?ref=${encodeURIComponent(reference)}`}
                className={`${BUTTON_CLASS} bg-[#00897B] text-white`}
              >
                Share a Progress Update
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href="/"
                className={`${BUTTON_CLASS} bg-[#FFFFFE] text-[#293241]`}
              >
                Return Home
              </Link>

            </div>

            <p className="text-xs text-[#293241]/65 leading-relaxed mt-6">
              Your community notification is not a
              certificate of legal registration or
              official branch authorization.
            </p>

          </div>

        ) : (

          <div className={`${CARD_CLASS} bg-[#FFFFFE] max-w-4xl mx-auto`}>

            {/* FORM HEADER */}

            <div className="bg-[#293241] text-white p-6 md:p-8 border-b-2 border-[#0A0A0A]">

              <span className="text-xs uppercase tracking-widest font-bold text-[#F4F1EA]">
                Let Us Know You
              </span>

              <h2 className="text-2xl md:text-4xl font-extrabold font-['Bricolage_Grotesque'] mt-2">
                Tell Us About Your Community.
              </h2>

              <p className="text-sm text-white/80 leading-relaxed mt-3">
                No accounts. No fees. No approval
                process. Just a shared commitment
                to extending love.
              </p>

            </div>

            {/* STEP INDICATORS */}

            <div className="grid grid-cols-4 border-b-2 border-[#0A0A0A]">

              {STEPS.map((item, index) => {
                const Icon = item.icon;

                return (

                  <div
                    key={item.title}
                    aria-current={
                      step === index
                        ? 'step'
                        : undefined
                    }
                    className={`p-3 sm:p-4 text-center ${
                      index < STEPS.length - 1
                        ? 'border-r border-[#0A0A0A]'
                        : ''
                    } ${
                      step === index
                        ? 'bg-[#F4F1EA]'
                        : 'bg-[#FFFFFE]'
                    }`}
                  >

                    <div
                      style={{
                        backgroundColor:
                          index <= step
                            ? item.color
                            : '#E5E7EB',
                      }}
                      className={`w-8 h-8 sm:w-10 sm:h-10 mx-auto border-2 border-[#0A0A0A] flex items-center justify-center ${
                        index <= step
                          ? 'text-white'
                          : 'text-[#293241]'
                      }`}
                    >

                      {index < step ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}

                    </div>

                    <p className="text-[10px] sm:text-xs font-bold text-[#293241] mt-2">
                      {item.title}
                    </p>

                  </div>

                );
              })}

            </div>

            {/* PROGRESS BAR */}

            <div className="h-2 bg-[#F4F1EA] border-b border-[#0A0A0A]">

              <div
                className="h-full bg-[#00897B] transition-all duration-300"
                style={{
                  width: `${((step + 1) / STEPS.length) * 100}%`,
                }}
              />

            </div>

            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-8 md:p-10"
            >

              <div className="flex items-center gap-3 mb-7">

                <div
                  style={{
                    backgroundColor: STEPS[step].color,
                  }}
                  className="w-11 h-11 text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center shrink-0"
                >

                  <CurrentIcon className="w-5 h-5" />

                </div>

                <div>

                  <p className="text-xs font-bold text-[#293241]/60 uppercase">
                    Step {step + 1} of {STEPS.length}
                  </p>

                  <h3 className={`${HEADING_CLASS} text-xl md:text-2xl`}>
                    {STEPS[step].title}
                  </h3>

                </div>

              </div>

              {/* STEP 1: COMMUNITY */}

              {step === 0 && (

                <div className="space-y-6">

                  <fieldset>

                    <legend className={LABEL_CLASS}>
                      Where are you in your journey?
                    </legend>

                    <div className="space-y-3">

                      {[
                        {
                          value: 'planning',
                          label: 'I am planning to start a community',
                        },
                        {
                          value: 'started',
                          label: 'We have already started',
                        },
                        {
                          value: 'existing',
                          label: 'We are an existing community sharing ELI7’s objectives',
                        },
                      ].map((option) => (

                        <label
                          key={option.value}
                          className={`flex items-center gap-3 border-2 border-[#0A0A0A] p-4 cursor-pointer transition-colors ${
                            form.community_stage === option.value
                              ? 'bg-[#00897B]/10'
                              : 'bg-[#FFFFFE]'
                          }`}
                        >

                          <input
                            type="radio"
                            name="community_stage"
                            value={option.value}
                            checked={
                              form.community_stage === option.value
                            }
                            onChange={() =>
                              updateField(
                                'community_stage',
                                option.value
                              )
                            }
                            className="accent-[#00897B] w-4 h-4 shrink-0"
                          />

                          <span className="text-sm font-medium text-[#293241]">
                            {option.label}
                          </span>

                        </label>

                      ))}

                    </div>

                  </fieldset>

                  <div>

                    <label
                      htmlFor="community_name"
                      className={LABEL_CLASS}
                    >
                      Community Name *
                    </label>

                    <input
                      id="community_name"
                      required
                      maxLength={150}
                      value={form.community_name}
                      onChange={(event) =>
                        updateField(
                          'community_name',
                          event.target.value
                        )
                      }
                      placeholder="e.g. ELI7 Manchester Community"
                      className={INPUT_CLASS}
                    />

                    <p className="text-xs text-[#293241]/65 mt-2">
                      You can use a proposed name if
                      your community is still being formed.
                    </p>

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div>

                      <label
                        htmlFor="country"
                        className={LABEL_CLASS}
                      >
                        Country *
                      </label>

                      <input
                        id="country"
                        required
                        maxLength={100}
                        value={form.country}
                        onChange={(event) =>
                          updateField(
                            'country',
                            event.target.value
                          )
                        }
                        placeholder="e.g. United Kingdom"
                        className={INPUT_CLASS}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="city"
                        className={LABEL_CLASS}
                      >
                        City / State / Region *
                      </label>

                      <input
                        id="city"
                        required
                        maxLength={150}
                        value={form.city}
                        onChange={(event) =>
                          updateField(
                            'city',
                            event.target.value
                          )
                        }
                        placeholder="e.g. Manchester"
                        className={INPUT_CLASS}
                      />

                    </div>

                  </div>

                  <div>

                    <label
                      htmlFor="start_date"
                      className={LABEL_CLASS}
                    >
                      {form.community_stage === 'planning'
                        ? 'Expected Starting Date'
                        : 'When Did Your Community Start?'}
                    </label>

                    <input
                      id="start_date"
                      type="date"
                      value={form.start_date}
                      onChange={(event) =>
                        updateField(
                          'start_date',
                          event.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />

                    <p className="text-xs text-[#293241]/65 mt-2">
                      Optional. Leave blank if you
                      have not decided on a date.
                    </p>

                  </div>

                </div>

              )}

              {/* STEP 2: PEOPLE */}

              {step === 1 && (

                <div className="space-y-6">

                  <div>

                    <label
                      htmlFor="coordinator_name"
                      className={LABEL_CLASS}
                    >
                      Your Full Name *
                    </label>

                    <input
                      id="coordinator_name"
                      required
                      maxLength={150}
                      autoComplete="name"
                      value={form.coordinator_name}
                      onChange={(event) =>
                        updateField(
                          'coordinator_name',
                          event.target.value
                        )
                      }
                      placeholder="Community contact or coordinator"
                      className={INPUT_CLASS}
                    />

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div>

                      <label
                        htmlFor="email"
                        className={LABEL_CLASS}
                      >
                        Email Address *
                      </label>

                      <input
                        id="email"
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        value={form.email}
                        onChange={(event) =>
                          updateField(
                            'email',
                            event.target.value
                          )
                        }
                        placeholder="you@example.com"
                        className={INPUT_CLASS}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="phone"
                        className={LABEL_CLASS}
                      >
                        Phone / WhatsApp
                      </label>

                      <input
                        id="phone"
                        type="tel"
                        maxLength={50}
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(event) =>
                          updateField(
                            'phone',
                            event.target.value
                          )
                        }
                        placeholder="Include country code"
                        className={INPUT_CLASS}
                      />

                    </div>

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div>

                      <label
                        htmlFor="current_members"
                        className={LABEL_CLASS}
                      >
                        Current Number of Members *
                      </label>

                      <input
                        id="current_members"
                        type="number"
                        min="1"
                        max="2147483647"
                        step="1"
                        required
                        value={form.current_members}
                        onChange={(event) =>
                          updateField(
                            'current_members',
                            event.target.value
                          )
                        }
                        className={INPUT_CLASS}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="target_members"
                        className={LABEL_CLASS}
                      >
                        12-Month Membership Goal
                      </label>

                      <input
                        id="target_members"
                        type="number"
                        min="1"
                        max="2147483647"
                        step="1"
                        value={form.target_members}
                        onChange={(event) =>
                          updateField(
                            'target_members',
                            event.target.value
                          )
                        }
                        placeholder="e.g. 100"
                        className={INPUT_CLASS}
                      />

                    </div>

                  </div>

                  <div className="bg-[#F4F1EA] border-l-4 border-[#00897B] p-4">

                    <p className="text-sm text-[#293241] leading-relaxed">
                      <strong>Starting alone is perfectly fine.</strong>{' '}
                      You do not need a minimum number
                      of members to become part of
                      the movement.
                    </p>

                  </div>

                </div>

              )}

              {/* STEP 3: VISION */}

              {step === 2 && (

                <div className="space-y-6">

                  <fieldset>

                    <legend className={LABEL_CLASS}>
                      Community Focus Areas *
                    </legend>

                    <p className="text-xs text-[#293241]/65 mb-4">
                      Select the areas your community
                      is passionate about.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                      {FOCUS_AREAS.map((area) => {

                        const selected =
                          form.focus_areas.includes(area);

                        return (

                          <label
                            key={area}
                            className={`flex items-center gap-3 p-3 border-2 border-[#0A0A0A] cursor-pointer ${
                              selected
                                ? 'bg-[#00897B]/10'
                                : 'bg-[#FFFFFE]'
                            }`}
                          >

                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() =>
                                toggleFocusArea(area)
                              }
                              className="w-4 h-4 accent-[#00897B] shrink-0"
                            />

                            <span className="text-xs sm:text-sm font-medium text-[#293241]">
                              {area}
                            </span>

                          </label>

                        );
                      })}

                    </div>

                  </fieldset>

                  <div>

                    <label
                      htmlFor="community_plans"
                      className={LABEL_CLASS}
                    >
                      Tell Us About Your Plans *
                    </label>

                    <textarea
                      id="community_plans"
                      required
                      rows={5}
                      maxLength={5000}
                      value={form.community_plans}
                      onChange={(event) =>
                        updateField(
                          'community_plans',
                          event.target.value
                        )
                      }
                      placeholder="What would you like to achieve? What activities are you planning? What needs have you identified?"
                      className={`${INPUT_CLASS} resize-y`}
                    />

                  </div>

                  <div>

                    <label
                      htmlFor="community_structure"
                      className={LABEL_CLASS}
                    >
                      Community Structure
                    </label>

                    <textarea
                      id="community_structure"
                      rows={3}
                      maxLength={3000}
                      value={form.community_structure}
                      onChange={(event) =>
                        updateField(
                          'community_structure',
                          event.target.value
                        )
                      }
                      placeholder="Tell us how your community is organized, if you already have a structure."
                      className={`${INPUT_CLASS} resize-y`}
                    />

                    <p className="text-xs text-[#293241]/65 mt-2">
                      Optional. A formal leadership
                      structure is not required.
                    </p>

                  </div>

                </div>

              )}

              {/* STEP 4: CONNECTION */}

              {step === 3 && (

                <div className="space-y-6">

                  <div>

                    <h4 className="font-bold text-[#293241] mb-2">
                      Community Social Media
                    </h4>

                    <p className="text-sm text-[#293241]/70 leading-relaxed mb-5">
                      If you have created social media
                      pages or a website for your community,
                      share them with us. You can always
                      provide these links later through
                      a community update.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                      {SOCIAL_FIELDS.map((field) => (

                        <div key={field.key}>

                          <label
                            htmlFor={field.key}
                            className={LABEL_CLASS}
                          >
                            {field.label}
                          </label>

                          <input
                            id={field.key}
                            type="url"
                            maxLength={1000}
                            value={form[field.key]}
                            onChange={(event) =>
                              updateField(
                                field.key,
                                event.target.value
                              )
                            }
                            placeholder="https://"
                            className={INPUT_CLASS}
                          />

                        </div>

                      ))}

                    </div>

                  </div>

                  <div>

                    <label
                      htmlFor="support_needed"
                      className={LABEL_CLASS}
                    >
                      How Can We Support Your Journey?
                    </label>

                    <textarea
                      id="support_needed"
                      rows={4}
                      maxLength={3000}
                      value={form.support_needed}
                      onChange={(event) =>
                        updateField(
                          'support_needed',
                          event.target.value
                        )
                      }
                      placeholder="Mentorship, publicity, guidance, funding opportunities, partnerships, encouragement or other support..."
                      className={`${INPUT_CLASS} resize-y`}
                    />

                  </div>

<div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 space-y-4">
  <h3 className={`${HEADING_CLASS} text-xl`}>Public Community Directory</h3>
  <label className="flex items-start gap-3 text-sm font-bold">
    <input type="checkbox" className="w-5 h-5 accent-[#00897B] shrink-0" checked={form.public_listing} onChange={e => updateField('public_listing', e.target.checked)} />
    <span>List our community publicly. I consent to publishing our name, location, stage, establishment date, membership, focus areas, plans, joining instructions, public contacts and social links, including future reported membership and social links.</span>
  </label>
  {form.public_listing && <div className="space-y-4">
    <p className="text-xs">Use contact details intended for public use. Email and joining instructions are required for listing.</p>
    <label className="block"><span className={LABEL_CLASS}>Public community email</span>
      <input type="email" value={form.public_email} onChange={e => updateField('public_email', e.target.value)} className={INPUT_CLASS} required />
    </label>
    <label className="block"><span className={LABEL_CLASS}>Public phone (international format)</span>
      <input type="tel" value={form.public_phone} onChange={e => updateField('public_phone', e.target.value)} className={INPUT_CLASS}  />
    </label>
    <label className="block"><span className={LABEL_CLASS}>Public WhatsApp (international format)</span>
      <input type="tel" value={form.public_whatsapp} onChange={e => updateField('public_whatsapp', e.target.value)} className={INPUT_CLASS}  />
    </label>
    <label className="block"><span className={LABEL_CLASS}>How to join the community</span>
      <textarea rows={4} value={form.how_to_join} onChange={e => updateField('how_to_join', e.target.value)} className={INPUT_CLASS} required />
    </label>
  </div>}
</div>

                  <label className="flex items-start gap-3 bg-[#F4F1EA] border-2 border-[#0A0A0A] p-4 cursor-pointer">

                    <input
                      type="checkbox"
                      required
                      checked={form.consent}
                      onChange={(event) =>
                        updateField(
                          'consent',
                          event.target.checked
                        )
                      }
                      className="w-5 h-5 accent-[#00897B] shrink-0 mt-0.5"
                    />

                    <span className="text-sm text-[#293241] leading-relaxed">

                      I confirm that our community
                      shares ELI7 Foundation&apos;s
                      commitment to love, dignity,
                      inclusion, transparency and
                      respect for others. I consent
                      to ELI7 Foundation storing
                      this information and contacting
                      me about our community.

                    </span>

                  </label>

                  <p className="text-xs text-[#293241]/65 leading-relaxed">
                    Your contact details are collected
                    for community coordination and
                    communication. They are not
                    displayed in a public community
                    directory.
                  </p>

                </div>

              )}

              {/* ERROR MESSAGE */}

              {error && (

                <div
                  role="alert"
                  className="flex items-start gap-3 bg-[#C62828]/5 border-2 border-[#C62828] p-4 mt-6"
                >

                  <AlertCircle className="w-5 h-5 text-[#C62828] shrink-0" />

                  <p className="text-sm text-[#C62828]">
                    {error}
                  </p>

                </div>

              )}

              {/* FORM NAVIGATION */}

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 border-t-2 border-[#0A0A0A] pt-6 mt-8">

                {step > 0 ? (

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={previousStep}
                    className={`${BUTTON_CLASS} bg-[#FFFFFE] text-[#293241]`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </button>

                ) : (

                  <span className="text-xs text-[#293241]/60 self-center">
                    Fields marked * are required.
                  </span>

                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={`${BUTTON_CLASS} bg-[#00897B] text-white hover:bg-[#293241]`}
                >

                  {submitting ? (

                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>

                  ) : step < STEPS.length - 1 ? (

                    <>
                      Continue
                      <ArrowRight className="w-4 h-4" />
                    </>

                  ) : (

                    <>
                      Tell Us About Your Community
                      <ArrowUpRight className="w-4 h-4" />
                    </>

                  )}

                </button>

              </div>

            </form>

          </div>

        )}

      </section>

      {/* ============================================
          OUR SUPPORT
      ============================================ */}

      <section className="mb-16">

        <div className="text-center mb-8">

          <span className="text-xs text-[#C62828] font-bold uppercase tracking-widest">
            Growing Together
          </span>

          <h2 className={`${HEADING_CLASS} text-3xl md:text-4xl mt-2`}>
            We Want to Support Your Journey.
          </h2>

          <p className="text-sm md:text-base text-[#293241]/80 max-w-3xl mx-auto mt-4 leading-relaxed">
            Wherever possible, ELI7 Foundation will
            endeavour to support locally led communities
            through our experience, resources, networks
            and shared commitment to humanity.
          </p>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {[
            {
              icon: Megaphone,
              title: 'Publicity & Visibility',
              color: '#7C3AED',
              description:
                'Amplifying your activities through our website and communication platforms wherever possible.',
            },
            {
              icon: Lightbulb,
              title: 'Mentorship & Guidance',
              color: '#D97706',
              description:
                'Sharing knowledge, practical advice and experience to help your community grow.',
            },
            {
              icon: Building2,
              title: 'Funding Opportunities',
              color: '#0284C7',
              description:
                'Exploring funding connections and material support where resources and opportunities permit.',
            },
            {
              icon: HeartHandshake,
              title: 'Partnerships',
              color: '#00897B',
              description:
                'Connecting communities with people and organizations that share their objectives.',
            },
            {
              icon: Heart,
              title: 'Encouragement',
              color: '#C62828',
              description:
                'Standing with people who choose to make meaningful differences in their communities.',
            },
            {
              icon: Share2,
              title: 'Shared Learning',
              color: '#293241',
              description:
                'Creating opportunities for communities to exchange ideas, experiences and lessons.',
            },
          ].map((item) => {

            const Icon = item.icon;

            return (

              <div
                key={item.title}
                className={`${CARD_CLASS} bg-[#FFFFFE] p-6`}
              >

                <div
                  style={{
                    backgroundColor: item.color,
                  }}
                  className="w-11 h-11 text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center mb-5"
                >

                  <Icon className="w-5 h-5" />

                </div>

                <h3 className={`${HEADING_CLASS} text-xl mb-3`}>
                  {item.title}
                </h3>

                <p className="text-sm text-[#293241]/80 leading-relaxed">
                  {item.description}
                </p>

              </div>

            );
          })}

        </div>

        <p className="text-xs text-center text-[#293241]/65 mt-6">
          Support is subject to available resources
          and capacity. Financial assistance is
          not guaranteed.
        </p>

      </section>

      {/* FINAL CTA */}

      <section className={`${CARD_CLASS} bg-[#00897B] text-white p-7 md:p-12 text-center`}>

        <Heart className="w-9 h-9 fill-current mx-auto mb-5" />

        <h2 className="text-3xl md:text-4xl font-extrabold font-['Bricolage_Grotesque']">
          Together, We Make Inclusion Real.
        </h2>

        <p className="text-sm md:text-base text-white/90 max-w-2xl mx-auto mt-4 leading-relaxed">
          One person can become a community.
          One community can inspire a nation.
          Together, communities can transform
          the world.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-7">

          <Link
            href="/make-love-contagious"
            className={`${BUTTON_CLASS} bg-[#C62828] text-white`}
          >
            Make Love Contagious
            <Heart className="w-4 h-4" />
          </Link>

          <Link
            href="/contact"
            className={`${BUTTON_CLASS} bg-[#FFFFFE] text-[#293241]`}
          >
            Connect With Us
            <ArrowUpRight className="w-4 h-4" />
          </Link>

        </div>

      </section>

    </main>
  );
}
'use client';

import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

import {
  Globe2,
  Users,
  Heart,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Share2,
  CalendarDays,
  HeartHandshake,
} from 'lucide-react';

// ==================================================
// CONFIGURATION
// ==================================================

const INITIAL_FORM = {
  community_reference: '',
  submitted_by: '',
  email: '',
  current_members: '',
  target_members: '',
  people_reached: '0',
  activities_completed: '',
  achievements: '',
  challenges: '',
  upcoming_activities: '',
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
  public_contact_consent: false,
};

type UpdateForm = typeof INITIAL_FORM;

const SOCIAL_FIELDS = [
  { key: 'instagram_url', label: 'Instagram' },
  { key: 'facebook_url', label: 'Facebook' },
  { key: 'linkedin_url', label: 'LinkedIn' },
  { key: 'tiktok_url', label: 'TikTok' },
  { key: 'website_url', label: 'Website' },
  { key: 'other_social_url', label: 'Other social link' },
] as const;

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

function optionalText(value: string) {
  return value.trim() || null;
}

function validNumber(
  value: string,
  minimum: number
) {
  const number = Number(value);

  return (
    value.trim() !== '' &&
    Number.isSafeInteger(number) &&
    number >= minimum &&
    number <= 2147483647
  );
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

// ==================================================
// PAGE
// ==================================================

export default function CommunityUpdatePage() {
  const [form, setForm] =
    useState<UpdateForm>(INITIAL_FORM);

  const [submitting, setSubmitting] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [error, setError] =
    useState('');

  // Automatically fill the reference when the
  // visitor arrives from the notification page
  // or has previously saved it on this device.

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const queryReference = params.get('ref');

    let savedReference = '';

    try {
      savedReference =
        localStorage.getItem(
          'eli7_community_reference'
        ) || '';
    } catch {
      // Browser storage is optional.
    }

    const reference =
      queryReference || savedReference;

    if (reference) {
      setForm((previous) => ({
        ...previous,
        community_reference:
          reference.trim().toUpperCase(),
      }));
    }
  }, []);

  const updateField = <K extends keyof UpdateForm,>(
    key: K,
    value: UpdateForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError('');
  };

  const validateForm = () => {
    const reference =
      form.community_reference.trim().toUpperCase();

    if (
      !/^ELI7-[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/.test(
        reference
      )
    ) {
      return 'Please enter your complete ELI7 community reference.';
    }

    if (!form.submitted_by.trim()) {
      return 'Please provide your full name.';
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim()
      )
    ) {
      return 'Please provide a valid email address.';
    }

    if (!validNumber(form.current_members, 1)) {
      return 'Please enter a valid current membership number.';
    }

    if (
      form.target_members &&
      !validNumber(form.target_members, 1)
    ) {
      return 'Please enter a valid membership goal.';
    }

    if (!validNumber(form.people_reached, 0)) {
      return 'Please enter a valid number of people reached.';
    }

    if (!form.activities_completed.trim()) {
      return 'Please tell us briefly about your community activities or current progress.';
    }

    for (const field of SOCIAL_FIELDS) {
      if (!validUrl(form[field.key])) {
        return `Please enter a valid ${field.label} link.`;
      }
    }

    if (form.public_contact_consent) {
      if (form.public_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.public_email.trim())) return 'Please enter a valid public community email.';
      if (false) return 'Please explain how people can join your community.';
      for (const number of [form.public_phone, form.public_whatsapp]) {
        if (number.trim() && !/^\+[1-9]\d{6,14}$/.test(number.trim())) return 'Use international phone format, such as +234 followed by the number.';
      }
    }
    return '';
  };

  // ==================================================
  // SUBMIT PROGRESS REPORT
  // ==================================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const communityReference =
        form.community_reference
          .trim()
          .toUpperCase();

      const { error: submissionError } =
        await supabase
          .from('community_updates')
          .insert({
            community_reference:
              communityReference,

            submitted_by:
              form.submitted_by.trim(),

            email:
              form.email.trim().toLowerCase(),

            current_members:
              Number(form.current_members),

            target_members:
              form.target_members
                ? Number(form.target_members)
                : null,

            people_reached:
              Number(form.people_reached),

            activities_completed:
              form.activities_completed.trim(),

            achievements:
              optionalText(form.achievements),

            challenges:
              optionalText(form.challenges),

            upcoming_activities:
              optionalText(form.upcoming_activities),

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
            public_email: form.public_contact_consent ? optionalText(form.public_email) : null,
            public_phone: form.public_contact_consent ? optionalText(form.public_phone) : null,
            public_whatsapp: form.public_contact_consent ? optionalText(form.public_whatsapp) : null,
            how_to_join: form.public_contact_consent ? optionalText(form.how_to_join) : null,
            public_contact_consent: form.public_contact_consent,
          });

      if (submissionError) {
        if (submissionError.code === '23503') {
          setError(
            'We could not find a community with that reference. Please check your saved reference and try again.'
          );

          return;
        }

        throw submissionError;
      }

      try {
        localStorage.setItem(
          'eli7_community_reference',
          communityReference
        );
      } catch {
        // Browser storage is optional.
      }

      setSuccess(true);

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });

    } catch (submissionError) {
      console.error(
        'Community update error:',
        submissionError
      );

      setError(
        'We could not save your update. Please check your connection and try again.'
      );

    } finally {
      setSubmitting(false);
    }
  };

  const startAnotherUpdate = () => {
    setForm((previous) => ({
      ...INITIAL_FORM,
      community_reference:
        previous.community_reference,
      submitted_by:
        previous.submitted_by,
      email:
        previous.email,
      current_members:
        previous.current_members,
      target_members:
        previous.target_members,
    }));

    setSuccess(false);
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">

      <Link
        href="/communities"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#293241] hover:text-[#C62828] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Global Communities
      </Link>

      {/* ============================================
          SUCCESS STATE
      ============================================ */}

      {success ? (

        <section className={`${CARD_CLASS} bg-[#FFFFFE] max-w-3xl mx-auto p-7 md:p-12 text-center`}>

          <div className="w-20 h-20 bg-[#00897B] text-white border-2 border-[#0A0A0A] shadow-[5px_5px_0px_#0A0A0A] flex items-center justify-center mx-auto mb-6">

            <CheckCircle2 className="w-10 h-10" />

          </div>

          <span className="text-xs text-[#00897B] font-bold uppercase tracking-widest">
            Progress Update Received
          </span>

          <h1 className={`${HEADING_CLASS} text-3xl md:text-5xl mt-3 mb-5`}>
            Thank You for Growing With Us.
          </h1>

          <p className="text-sm md:text-base text-[#293241]/80 leading-relaxed">
            Every new member, every act of kindness
            and every meaningful activity is part of
            a much bigger vision. Your community
            update has been received and recorded.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">

            <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] p-5">

              <Users className="w-6 h-6 text-[#00897B] mx-auto mb-3" />

              <p className="text-3xl font-extrabold text-[#00897B]">
                {Number(
                  form.current_members
                ).toLocaleString()}
              </p>

              <p className="text-xs font-bold text-[#293241] mt-2">
                Reported Community Members
              </p>

            </div>

            <div className="bg-[#F4F1EA] border-2 border-[#0A0A0A] p-5">

              <Heart className="w-6 h-6 text-[#C62828] mx-auto mb-3" />

              <p className="text-3xl font-extrabold text-[#C62828]">
                {Number(
                  form.people_reached
                ).toLocaleString()}
              </p>

              <p className="text-xs font-bold text-[#293241] mt-2">
                Reported People Reached
              </p>

            </div>

          </div>

          <p className="text-sm text-[#293241]/80 mt-7 leading-relaxed">
            Keep extending love. We look forward
            to hearing about your next milestone.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">

            <button
              type="button"
              onClick={startAnotherUpdate}
              className={`${BUTTON_CLASS} bg-[#00897B] text-white`}
            >
              Submit Another Update
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              href="/communities"
              className={`${BUTTON_CLASS} bg-[#FFFFFE] text-[#293241]`}
            >
              Global Communities
              <Globe2 className="w-4 h-4" />
            </Link>

          </div>

          <p className="mt-8 pt-6 border-t-2 border-[#0A0A0A] font-bold text-sm text-[#293241]">
            Together, We Make Inclusion Real.
          </p>

        </section>

      ) : (

        <>

          {/* ========================================
              HERO
          ======================================== */}

          <section className={`${CARD_CLASS} bg-[#00897B] text-white p-6 sm:p-10 md:p-12 mb-12`}>

            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest mb-5">

              <TrendingUp className="w-5 h-5" />

              ELI7 Global Communities

            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold font-['Bricolage_Grotesque'] leading-tight">
              We Want to Grow With You.
            </h1>

            <p className="text-sm md:text-lg text-white/90 leading-relaxed max-w-3xl mt-5">
              Whether you have welcomed new members,
              completed a project, reached more people
              or encountered challenges along the way,
              we want to hear about your journey.
            </p>

            <p className="text-sm text-white/90 mt-4">
              No accounts. No sign-in. Simply tell us
              how your community is progressing.
            </p>

          </section>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 items-start">

            {/* ======================================
                UPDATE FORM
            ====================================== */}

            <section className={`${CARD_CLASS} bg-[#FFFFFE] min-w-0`}>

              <div className="bg-[#293241] text-white p-6 md:p-8 border-b-2 border-[#0A0A0A]">

                <h2 className="text-2xl md:text-3xl font-extrabold font-['Bricolage_Grotesque']">
                  Share a Community Update
                </h2>

                <p className="text-sm text-white/80 mt-3 leading-relaxed">
                  Your updates help us understand
                  your growth, celebrate your
                  achievements and identify ways
                  we may be able to support you.
                </p>

              </div>

              <form
                onSubmit={handleSubmit}
                className="p-5 sm:p-8 space-y-8"
              >

                {/* COMMUNITY DETAILS */}

                <div>

                  <div className="flex items-center gap-3 mb-5">

                    <div className="w-10 h-10 bg-[#00897B] text-white border-2 border-[#0A0A0A] flex items-center justify-center">

                      <Globe2 className="w-5 h-5" />

                    </div>

                    <h3 className={`${HEADING_CLASS} text-xl`}>
                      Your Community
                    </h3>

                  </div>

                  <div className="space-y-5">

                    <div>

                      <label
                        htmlFor="community_reference"
                        className={LABEL_CLASS}
                      >
                        Community Reference *
                      </label>

                      <input
                        id="community_reference"
                        required
                        maxLength={41}
                        value={form.community_reference}
                        onChange={(event) =>
                          updateField(
                            'community_reference',
                            event.target.value.toUpperCase()
                          )
                        }
                        placeholder="ELI7-..."
                        className={`${INPUT_CLASS} font-mono`}
                      />

                      <p className="text-xs text-[#293241]/65 mt-2">
                        Enter the reference you received
                        when you first told us about
                        your community.
                      </p>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                      <div>

                        <label
                          htmlFor="submitted_by"
                          className={LABEL_CLASS}
                        >
                          Your Full Name *
                        </label>

                        <input
                          id="submitted_by"
                          required
                          maxLength={150}
                          value={form.submitted_by}
                          onChange={(event) =>
                            updateField(
                              'submitted_by',
                              event.target.value
                            )
                          }
                          placeholder="Name of person submitting"
                          className={INPUT_CLASS}
                        />

                      </div>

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

                    </div>

                  </div>

                </div>

                {/* MEMBERSHIP GROWTH */}

                <div className="border-t-2 border-[#0A0A0A] pt-7">

                  <div className="flex items-center gap-3 mb-5">

                    <div className="w-10 h-10 bg-[#C62828] text-white border-2 border-[#0A0A0A] flex items-center justify-center">

                      <Users className="w-5 h-5" />

                    </div>

                    <h3 className={`${HEADING_CLASS} text-xl`}>
                      Community Growth
                    </h3>

                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <div>

                      <label
                        htmlFor="current_members"
                        className={LABEL_CLASS}
                      >
                        Current Total Members *
                      </label>

                      <input
                        id="current_members"
                        type="number"
                        required
                        min="1"
                        max="2147483647"
                        step="1"
                        value={form.current_members}
                        onChange={(event) =>
                          updateField(
                            'current_members',
                            event.target.value
                          )
                        }
                        placeholder="e.g. 45"
                        className={INPUT_CLASS}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="target_members"
                        className={LABEL_CLASS}
                      >
                        Updated Membership Goal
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

                    <div className="sm:col-span-2">

                      <label
                        htmlFor="people_reached"
                        className={LABEL_CLASS}
                      >
                        People Reached Since Your Last Update
                      </label>

                      <input
                        id="people_reached"
                        type="number"
                        required
                        min="0"
                        max="2147483647"
                        step="1"
                        value={form.people_reached}
                        onChange={(event) =>
                          updateField(
                            'people_reached',
                            event.target.value
                          )
                        }
                        className={INPUT_CLASS}
                      />

                      <p className="text-xs text-[#293241]/65 mt-2">
                        For your first update, report
                        the people reached since your
                        community started. Avoid
                        counting previous reporting
                        periods again.
                      </p>

                    </div>

                  </div>

                </div>

                {/* ACTIVITIES AND PROGRESS */}

                <div className="border-t-2 border-[#0A0A0A] pt-7">

                  <div className="flex items-center gap-3 mb-5">

                    <div className="w-10 h-10 bg-[#7C3AED] text-white border-2 border-[#0A0A0A] flex items-center justify-center">

                      <CalendarDays className="w-5 h-5" />

                    </div>

                    <h3 className={`${HEADING_CLASS} text-xl`}>
                      Activities & Progress
                    </h3>

                  </div>

                  <div className="space-y-5">

                    <div>

                      <label
                        htmlFor="activities_completed"
                        className={LABEL_CLASS}
                      >
                        Recent Activities or Progress *
                      </label>

                      <textarea
                        id="activities_completed"
                        required
                        rows={5}
                        maxLength={5000}
                        value={form.activities_completed}
                        onChange={(event) =>
                          updateField(
                            'activities_completed',
                            event.target.value
                          )
                        }
                        placeholder="Tell us about your recent activities, meetings, projects, outreach or community-building efforts."
                        className={`${INPUT_CLASS} resize-y`}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="achievements"
                        className={LABEL_CLASS}
                      >
                        Achievements & Milestones
                      </label>

                      <textarea
                        id="achievements"
                        rows={3}
                        maxLength={3000}
                        value={form.achievements}
                        onChange={(event) =>
                          updateField(
                            'achievements',
                            event.target.value
                          )
                        }
                        placeholder="What are you particularly proud of?"
                        className={`${INPUT_CLASS} resize-y`}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="challenges"
                        className={LABEL_CLASS}
                      >
                        Challenges Encountered
                      </label>

                      <textarea
                        id="challenges"
                        rows={3}
                        maxLength={3000}
                        value={form.challenges}
                        onChange={(event) =>
                          updateField(
                            'challenges',
                            event.target.value
                          )
                        }
                        placeholder="Tell us about any difficulties your community is experiencing."
                        className={`${INPUT_CLASS} resize-y`}
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="upcoming_activities"
                        className={LABEL_CLASS}
                      >
                        Upcoming Activities
                      </label>

                      <textarea
                        id="upcoming_activities"
                        rows={3}
                        maxLength={3000}
                        value={form.upcoming_activities}
                        onChange={(event) =>
                          updateField(
                            'upcoming_activities',
                            event.target.value
                          )
                        }
                        placeholder="What are you planning to do next?"
                        className={`${INPUT_CLASS} resize-y`}
                      />

                    </div>

                  </div>

                </div>

                {/* SOCIAL MEDIA */}

                <div className="border-t-2 border-[#0A0A0A] pt-7">

                  <div className="flex items-center gap-3 mb-5">

                    <div className="w-10 h-10 bg-[#0284C7] text-white border-2 border-[#0A0A0A] flex items-center justify-center">

                      <Share2 className="w-5 h-5" />

                    </div>

                    <h3 className={`${HEADING_CLASS} text-xl`}>
                      Community Social Media
                    </h3>

                  </div>

                  <p className="text-sm text-[#293241]/70 leading-relaxed mb-5">
                    Share any new or updated social
                    media accounts. Leave unchanged
                    links blank.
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

<div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 space-y-4">
  <h3 className={`${HEADING_CLASS} text-xl`}>Public Community Directory</h3>
  <label className="flex items-start gap-3 text-sm font-bold">
    <input type="checkbox" className="w-5 h-5 accent-[#00897B] shrink-0" checked={form.public_contact_consent} onChange={e => updateField('public_contact_consent', e.target.checked)} />
    <span>I consent to publishing the contact details and joining instructions supplied below for our publicly listed community.</span>
  </label>
  {form.public_contact_consent && <div className="space-y-4">
    <p className="text-xs">Leave unchanged fields blank. This does not enable listing for an unlisted community or remove existing contacts.</p>
    <label className="block"><span className={LABEL_CLASS}>Public community email</span>
      <input type="email" value={form.public_email} onChange={e => updateField('public_email', e.target.value)} className={INPUT_CLASS}  />
    </label>
    <label className="block"><span className={LABEL_CLASS}>Public phone (international format)</span>
      <input type="tel" value={form.public_phone} onChange={e => updateField('public_phone', e.target.value)} className={INPUT_CLASS}  />
    </label>
    <label className="block"><span className={LABEL_CLASS}>Public WhatsApp (international format)</span>
      <input type="tel" value={form.public_whatsapp} onChange={e => updateField('public_whatsapp', e.target.value)} className={INPUT_CLASS}  />
    </label>
    <label className="block"><span className={LABEL_CLASS}>How to join the community</span>
      <textarea rows={4} value={form.how_to_join} onChange={e => updateField('how_to_join', e.target.value)} className={INPUT_CLASS}  />
    </label>
  </div>}
</div>

                {/* SUPPORT */}

                <div className="border-t-2 border-[#0A0A0A] pt-7">

                  <div className="flex items-center gap-3 mb-5">

                    <div className="w-10 h-10 bg-[#D97706] text-white border-2 border-[#0A0A0A] flex items-center justify-center">

                      <HeartHandshake className="w-5 h-5" />

                    </div>

                    <h3 className={`${HEADING_CLASS} text-xl`}>
                      How Can We Support You?
                    </h3>

                  </div>

                  <textarea
                    aria-label="Support needed"
                    rows={4}
                    maxLength={3000}
                    value={form.support_needed}
                    onChange={(event) =>
                      updateField(
                        'support_needed',
                        event.target.value
                      )
                    }
                    placeholder="Publicity, mentorship, funding opportunities, guidance, partnerships, encouragement or other support..."
                    className={`${INPUT_CLASS} resize-y`}
                  />

                  <p className="text-xs text-[#293241]/65 mt-3 leading-relaxed">
                    We will endeavour to support your
                    journey wherever our resources
                    and capacity allow.
                  </p>

                </div>

                {/* ERROR */}

                {error && (

                  <div
                    role="alert"
                    className="flex items-start gap-3 bg-[#C62828]/5 border-2 border-[#C62828] p-4"
                  >

                    <AlertCircle className="w-5 h-5 text-[#C62828] shrink-0" />

                    <p className="text-sm text-[#C62828]">
                      {error}
                    </p>

                  </div>

                )}

                {/* SUBMIT */}

                <div className="border-t-2 border-[#0A0A0A] pt-6">

                  <p className="text-xs text-[#293241]/70 leading-relaxed mb-5">
                    By submitting this update, you
                    confirm that the information
                    provided is accurate to the
                    best of your knowledge and
                    that ELI7 Foundation may retain
                    it for community coordination.
                    Please do not include private
                    beneficiary information.
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`${BUTTON_CLASS} w-full bg-[#00897B] text-white hover:bg-[#293241]`}
                  >

                    {submitting ? (

                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Submitting Update...
                      </>

                    ) : (

                      <>
                        Share Community Update
                        <ArrowUpRight className="w-5 h-5" />
                      </>

                    )}

                  </button>

                </div>

              </form>

            </section>

            {/* ======================================
                SIDEBAR
            ====================================== */}

            <aside className="space-y-6">

              <div className={`${CARD_CLASS} bg-[#F4F1EA] p-6`}>

                <Globe2 className="w-8 h-8 text-[#00897B] mb-4" />

                <h3 className={`${HEADING_CLASS} text-xl mb-3`}>
                  Your Community Reference
                </h3>

                <p className="text-sm text-[#293241]/80 leading-relaxed mb-5">
                  Your reference connects your progress
                  reports to your original community
                  notification. Keep it somewhere
                  accessible.
                </p>

                <p className="text-sm font-bold text-[#293241] mb-3">
                  Lost your reference?
                </p>

                <Link
                  href="/contact?subject=Community%20Reference"
                  className={`${BUTTON_CLASS} w-full bg-[#293241] text-white`}
                >
                  Contact Us
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

              </div>

              <div className={`${CARD_CLASS} bg-[#FFFFFE] p-6`}>

                <Users className="w-8 h-8 text-[#C62828] mb-4" />

                <h3 className={`${HEADING_CLASS} text-xl mb-3`}>
                  New Community?
                </h3>

                <p className="text-sm text-[#293241]/80 leading-relaxed mb-5">
                  If you have not yet told us about
                  your community, you can do so
                  at any time.
                </p>

                <Link
                  href="/communities#community-form"
                  className={`${BUTTON_CLASS} w-full bg-[#C62828] text-white`}
                >
                  Start a Community
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

              </div>

              <div className={`${CARD_CLASS} bg-[#293241] text-white p-6`}>

                <Heart className="w-8 h-8 fill-current mb-4" />

                <h3 className="text-xl font-extrabold font-['Bricolage_Grotesque'] mb-3">
                  Every Action Matters.
                </h3>

                <p className="text-sm text-white/85 leading-relaxed">
                  Never underestimate the value
                  of a small act of kindness.
                  Every meaningful contribution
                  is part of the world we are
                  building together.
                </p>

                <p className="text-sm font-bold mt-5">
                  Make Love Contagious.
                </p>

                <Link
                  href="/make-love-contagious"
                  className="inline-flex items-center gap-2 text-sm font-bold mt-4 hover:underline"
                >
                  Explore the Movement
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

              </div>

            </aside>

          </div>

        </>

      )}

    </main>
  );
}
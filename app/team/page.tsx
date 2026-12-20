'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

import {
  ArrowRight,
  Users,
  ShieldCheck,
  UserRound,
  X,
  ExternalLink,
  MapPin,
  Eye,
} from 'lucide-react';

import ScrollReveal from '@/components/ScrollReveal';

const OFFICIAL_LINKEDIN =
  'https://www.linkedin.com/company/eli7-foundation/';

interface BoardMember {
  id: string;
  category: 'board' | 'team';
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

interface TeamMember extends BoardMember {
  area: string;
  location?: string;
}

function getLinkedInUrl(member: { linkedin?: string }) {
  return member.linkedin?.trim() || OFFICIAL_LINKEDIN;
}

// =============================================
// LINKEDIN ICON
// =============================================

function LinkedInIcon({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

// =============================================
// PROFILE CARD
// =============================================

function ProfileCard({
  name,
  role,
  bio,
  image,
  linkedin,
  area,
  location,
  isBoardMember = false,
}: {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
  area?: string;
  location?: string;
  isBoardMember?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article
      className={`group relative w-full overflow-hidden border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[5px_5px_0px_#0A0A0A] transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#00897B] ${
        isExpanded ? 'z-20' : 'z-0'
      }`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#E8ECEF]">

        <img
          src={image || undefined}
          alt={`Profile photograph of ${name}`}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ${
            isExpanded
              ? 'scale-105'
              : 'group-hover:scale-105'
          }`}
          loading="lazy"
        />

        <div
          className={`absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/10 to-transparent transition-opacity duration-300 ${
            isExpanded ? 'opacity-100' : 'opacity-90'
          }`}
        />

        <div className="absolute left-3 top-3 z-10">
          <span
            className={`inline-flex items-center border-2 border-[#0A0A0A] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0px_#0A0A0A] ${
              isBoardMember
                ? 'bg-[#293241]'
                : 'bg-[#00897B]'
            }`}
          >
            {role}
          </span>
        </div>

        <div
          className={`absolute inset-x-0 bottom-0 z-10 p-4 transition-all duration-300 ${
            isExpanded
              ? 'translate-y-2 opacity-0 pointer-events-none'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <h3 className="text-xl font-extrabold leading-tight text-white font-['Bricolage_Grotesque'] drop-shadow-md">
            {name}
          </h3>

          {area && (
            <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/80">
              {area}
            </p>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            aria-expanded={isExpanded}
            aria-label={`View details about ${name}`}
            className="mt-4 inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_#0A0A0A] transition-all duration-300 hover:bg-[#293241] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#0A0A0A]"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* EXPANDED DETAILS */}

      <div
        aria-hidden={!isExpanded}
        className={`absolute inset-0 z-20 flex flex-col overflow-y-auto bg-[#293241]/[0.97] p-5 text-white transition-all duration-300 md:p-6 ${
          isExpanded
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/20 pb-4">

          <div className="min-w-0">
            <span
              className={`inline-flex border border-white/30 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider ${
                isBoardMember
                  ? 'bg-[#C62828] text-white'
                  : 'bg-[#00897B] text-white'
              }`}
            >
              {role}
            </span>

            <h3 className="mt-3 text-xl font-extrabold leading-tight font-['Bricolage_Grotesque']">
              {name}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            aria-label={`Close ${name} details`}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/40 bg-white/10 transition-colors hover:bg-white hover:text-[#293241]"
          >
            <X className="h-4 w-4" />
          </button>

        </div>

        <div className="flex-grow py-5">

          {area && (
            <div className="mb-4">
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#8EDBD0]">
                Area of Responsibility
              </p>

              <p className="text-sm font-semibold leading-relaxed">
                {area}
              </p>
            </div>
          )}

          <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#8EDBD0]">
            About
          </p>

          <p className="text-sm leading-[1.8] text-white/85">
            {bio}
          </p>

          {location && (
            <div className="mt-5 flex items-center gap-2 text-xs text-white/70">
              <MapPin className="h-3.5 w-3.5 text-[#8EDBD0]" />

              {location}
            </div>
          )}

        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/20 pt-4">
          <span className="text-[9px] font-bold uppercase tracking-wider text-white/50">
            {isBoardMember
              ? 'Board of Directors'
              : 'ELI7 Foundation'}
          </span>

          <a
            href={getLinkedInUrl({ linkedin })}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit LinkedIn profile for ${name}`}
            className="inline-flex items-center gap-2 border border-white/30 bg-white/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#00897B]"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            LinkedIn
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

      </div>
    </article>
  );
}

// =============================================
// TEAM PAGE
// =============================================

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let alive = true;

    setLoading(true);
    setError('');

    supabase.rpc('get_public_team_members').then(
      ({ data, error }) => {
        if (!alive) return;

        if (error) {
          setError('We could not load our team. Please try again.');
        } else {
          setMembers((data ?? []) as TeamMember[]);
        }

        setLoading(false);
      },
      () => {
        if (alive) {
          setError('We could not load our team. Please try again.');
          setLoading(false);
        }
      }
    );

    return () => {
      alive = false;
    };
  }, [refresh]);

  const boardMembers = members.filter(
    member => member.category === 'board'
  );

  const teamMembers = members.filter(
    member => member.category === 'team'
  );

  return (
    <main className="min-h-screen bg-transparent text-[#293241]">

      <div className="mx-auto max-w-7xl space-y-20 px-5 pb-20 pt-16 sm:px-6 md:pt-20 lg:pt-24">

        {/* PAGE INTRODUCTION */}

        <ScrollReveal variant="fade-up">
          <section className="mb-14 md:mb-16">

            <span className="inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#0A0A0A]">
              <Users size={17} />
              The People Behind the Mission
            </span>

            <h1 className="mt-7 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight font-['Bricolage_Grotesque'] sm:text-5xl md:text-6xl lg:text-[68px]">
              Meet Our <span className="text-[#C62828]">Team.</span>
            </h1>

            <p className="mt-6 max-w-3xl text-base leading-relaxed text-[#414141] sm:text-lg md:text-xl">
              Behind every initiative, every community reached and every life
              impacted is a team of people committed to making inclusion real.
              Meet the people helping us extend love, create opportunities and
              build a more inclusive future.
            </p>

            <div className="mt-8 flex gap-4">
              <div className="h-[5px] w-20 bg-[#C62828]" />
              <div className="h-[5px] w-10 bg-[#00897B]" />
              <div className="h-[5px] w-5 bg-[#FFD23F]" />
            </div>

            <p className="mt-6 text-xs font-medium text-[#293241]/55">
              Select a profile to learn more about the people behind our work.
            </p>

          </section>
        </ScrollReveal>

        {/* BOARD OF DIRECTORS */}

        <section
          className="space-y-8 md:space-y-10"
          id="board-of-directors"
        >
          <ScrollReveal variant="fade-up">
            <div className="flex flex-col justify-between gap-5 border-b-2 border-[#0A0A0A] pb-6 md:flex-row md:items-end">

              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                  <ShieldCheck className="h-4 w-4" />
                  Leadership & Governance
                </span>

                <h2 className="text-3xl font-extrabold font-['Bricolage_Grotesque'] md:text-4xl">
                  Board of Directors
                </h2>

                <p className="max-w-2xl text-sm text-[#293241]/70 md:text-base">
                  Meet the individuals providing leadership, strategic
                  direction and governance for ELI7 Foundation.
                </p>
              </div>

              <span className="self-start whitespace-nowrap border-2 border-[#0A0A0A] bg-[#293241] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white md:self-auto">
                {loading
                  ? 'Loading…'
                  : error
                    ? 'Unavailable'
                    : boardMembers.length + ' Board Members'}
              </span>

            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 items-stretch gap-6 min-[420px]:grid-cols-2 lg:grid-cols-4">

            {loading && (
              <p role="status" className="col-span-full text-sm text-[#293241]/70">
                Loading profiles…
              </p>
            )}

            {!loading && error && (
              <div role="alert" className="col-span-full border-2 border-[#C62828] p-4">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => setRefresh(n => n + 1)}
                  className="mt-2 font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && boardMembers.length === 0 && (
              <p className="col-span-full text-sm">
                No published board members yet.
              </p>
            )}

            {!loading && !error && boardMembers.map(member => (
              <ScrollReveal key={member.id} variant="fade-up">
                <ProfileCard
                  name={member.name}
                  role={member.role}
                  bio={member.bio}
                  image={member.image}
                  linkedin={member.linkedin}
                  isBoardMember
                />
              </ScrollReveal>
            ))}

          </div>
        </section>

        {/* TEAM MEMBERS */}

        <section className="space-y-8 md:space-y-10" id="team-members">

          <ScrollReveal variant="fade-up">
            <div className="flex flex-col justify-between gap-5 border-b-2 border-[#0A0A0A] pb-6 md:flex-row md:items-end">

              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00897B]">
                  <UserRound className="h-4 w-4" />
                  The People Making It Happen
                </span>

                <h2 className="text-3xl font-extrabold font-['Bricolage_Grotesque'] md:text-4xl">
                  Our Team Members
                </h2>

                <p className="max-w-2xl text-sm text-[#293241]/70 md:text-base">
                  Meet the people working across our programs, operations,
                  advocacy and community initiatives.
                </p>
              </div>

              <span className="self-start whitespace-nowrap border-2 border-[#0A0A0A] bg-[#00897B] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white md:self-auto">
                {loading
                  ? 'Loading…'
                  : error
                    ? 'Unavailable'
                    : teamMembers.length + ' Team Members'}
              </span>

            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 items-stretch gap-6 min-[420px]:grid-cols-2 lg:grid-cols-4">

            {loading && (
              <p role="status" className="col-span-full text-sm text-[#293241]/70">
                Loading profiles…
              </p>
            )}

            {!loading && error && (
              <div role="alert" className="col-span-full border-2 border-[#C62828] p-4">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => setRefresh(n => n + 1)}
                  className="mt-2 font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && teamMembers.length === 0 && (
              <p className="col-span-full text-sm">
                No published team members yet.
              </p>
            )}

            {!loading && !error && teamMembers.map(member => (
              <ScrollReveal key={member.id} variant="fade-up">
                <ProfileCard
                  name={member.name}
                  role={member.role}
                  area={member.area}
                  bio={member.bio}
                  image={member.image}
                  location={member.location}
                  linkedin={member.linkedin}
                />
              </ScrollReveal>
            ))}

          </div>
        </section>

        {/* WIDER TEAM & VOLUNTEER NETWORK */}

        <ScrollReveal variant="fade-up">
          <section
            id="our-wider-network"
            className="relative overflow-hidden border-2 border-[#0A0A0A] bg-[#F4F5F2] p-7 shadow-[6px_6px_0px_#0A0A0A] md:p-10"
          >
            <div className="max-w-4xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00897B]">
                <Users className="h-4 w-4" />
                Beyond the Profiles
              </span>

              <h2 className="mt-4 max-w-2xl text-2xl font-extrabold leading-tight font-['Bricolage_Grotesque'] md:text-3xl">
                A Much Bigger Community, Working Towards One Mission.
              </h2>

              <p className="mt-5 text-sm leading-[1.9] text-[#414141] md:text-base">
                The individuals featured on this page represent selected members
                of our leadership and team whose profiles and responsibilities
                have been published on our website. They do not constitute the
                entirety of the people who contribute to or work alongside ELI7
                Foundation.
              </p>

              <p className="mt-4 text-sm leading-[1.9] text-[#414141] md:text-base">
                Beyond our published team profiles, we have a wider community
                of over 1,000 people, alongside volunteers registered on our
                platform and individuals who support our programmes, outreach
                activities and other initiatives. Our volunteer network and
                working community extend far beyond the names currently featured
                here.
              </p>

              <p className="mt-4 text-sm leading-[1.9] text-[#414141] md:text-base">
                Our website profiles are updated progressively as we document
                the people serving in various capacities across the Foundation.
                Consequently, this page should not be regarded as a complete
                listing of our personnel, volunteers or wider support network.
              </p>

              <div className="mt-7 border-l-4 border-[#00897B] bg-white p-5">
                <p className="text-sm font-bold text-[#293241]">
                  Interested in learning more about our wider team?
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#414141]">
                  Organisations, institutional partners and other interested
                  stakeholders may contact us to request further information
                  about our team structure, volunteer community and wider
                  implementation network.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* CLOSING CTA */}

        <ScrollReveal variant="fade-up">
          <section className="border-2 border-[#0A0A0A] bg-[#293241] p-8 text-white shadow-[8px_8px_0px_#0A0A0A] md:p-12">

            <div className="mx-auto max-w-3xl space-y-5 text-center">

              <h2 className="text-2xl font-extrabold font-['Bricolage_Grotesque'] md:text-4xl">
                Together, We Make Inclusion Real.
              </h2>

              <p className="leading-relaxed text-white/80">
                Our work is made possible by people who believe that everyone
                deserves the opportunity to participate, contribute and thrive.
                There is room for you to be part of this mission too.
              </p>

              <div className="flex flex-wrap justify-center gap-4 pt-3">

                <Link
                  href="/get-involved"
                  className="inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-6 py-3 font-bold text-white shadow-[4px_4px_0px_#0A0A0A] transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                >
                  Get Involved
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-white px-6 py-3 font-bold text-[#293241] transition-colors hover:bg-[#00897B] hover:text-white"
                >
                  About ELI7
                </Link>

              </div>
            </div>
          </section>
        </ScrollReveal>

      </div>
    </main>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  MapPinned,
  Network,
  Accessibility,
  Users,
  Compass,
  Eye,
  CheckCircle2,
  Gift,
  CreditCard,
  Package,
  ArrowRight,
  X,
  ExternalLink,
  UserRound,
} from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

const OFFICIAL_LINKEDIN =
  'https://www.linkedin.com/company/eli7foundation/';

interface BoardMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

function getLinkedInUrl(member: { linkedin?: string }) {
  return member.linkedin?.trim() || OFFICIAL_LINKEDIN;
}

/* =========================================================
   CUSTOM LINKEDIN ICON
========================================================= */

function LinkedInIcon({ className }: { className?: string }) {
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

/* =========================================================
   BOARD OF DIRECTORS
========================================================= */

const boardMembers: BoardMember[] = [
  {
    name: 'Amarachi Sunday',
    role: 'Executive Director',
    bio: 'President of ALN and a Hospitality Management professional specializing in strategic program management and operational execution. Acts as the primary anchor for organizational workflows, leveraging extensive management expertise to scale grassroots impact and drive strategic initiatives forward.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787737369/d2ab0c13-fa51-4d64-b2a3-765caa32c239.png',
    linkedin: 'https://www.linkedin.com/in/amarachi-sunday-8b30891a6/',
  },
  {
    name: 'Deborah Birdling Bubwa',
    role: 'Chairperson',
    bio: 'Founder and Executive Director of the Debbie Kauna Foundation, bringing over 8 years of dedicated service to advancing total inclusion for persons with disabilities, with a primary focus on empowering women and girls. A veteran advocate for accessible social growth, she provides strategic board governance and inclusive policy direction.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787384464/67b681d8-8c2b-4457-848e-25f523ac1df9.png',
    linkedin: 'https://www.linkedin.com/in/debbiekaunafoundation/',
  },
  {
    name: 'Mr. John Asowata',
    role: 'Member',
    bio: 'Experienced business owner and esteemed pastor in Christ Embassy, combining entrepreneurial acumen with values-driven leadership. Offers seasoned governance oversight, ethical guidance, and strategic counsel to help shape the core direction of the ELI7 Foundation.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787385239/8c41a6b5-cf22-4c08-9eb2-8603853b9789.png',
    linkedin: 'https://www.linkedin.com/company/eli7-foundation/',
  },
  {
    name: 'Dr. Mohammed Ladan',
    role: 'Member',
    bio: 'Ex-Director of Planning in Bauchi State, bringing extensive expertise in public policy, regional development, and strategic administration. Offers specialized insights into local governmental frameworks and sustainable community planning to strengthen the governance and outreach capacity of the ELI7 Foundation.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787384970/90a0c337-4893-442e-8c08-5d792ad7e970.png',
    linkedin: 'https://www.linkedin.com/company/eli7-foundation/',
  },
  {
    name: 'Laura Chappell',
    role: 'Member',
    bio: 'Founder of Youthority and Kon-X, author, and safety tech advocate dedicated to building secure digital environments that protect privacy and youth wellbeing. Brings innovative perspectives on safety-by-design and empowering advocacy to help shape the governance and community strategies of the ELI7 Foundation.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787385989/d770d6d5-a000-4729-9d9c-95e836b9712e.png',
    linkedin: 'https://www.linkedin.com/in/laura-chappell/',
  },
  {
    name: 'Munachi Nwauzor',
    role: 'Vice Chairperson',
    bio: "Co-Founder of FindOneCampus with over 5+ years of experience in emerging technologies, AI systems, and digital development. Passionate about innovation, He actively leads and shapes tech-driven initiatives, bringing practical expertise and strategic direction to advance the foundation's mission.",
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1793938039/ef78ed95-8c36-4045-9bf0-9f8ce1a4b4fe.png',
    linkedin: 'https://www.linkedin.com/in/kingmunachi/',
  },
  {
    name: 'Ngozichukwu (Mary) Okorie',
    role: 'Treasurer',
    bio: 'CEO of Ions Tech Limited with extensive leadership experience in operational efficiency and strategic management. Ensures transparency, accountability, and organizational oversight to support ELI7 Foundation programs.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787385116/46790015-a9ed-4716-9833-4f91614ce243.png',
    linkedin: 'https://www.linkedin.com/in/okorie-mary-ngozi/',
  },
  {
    name: 'Abdulkareem Taiye',
    role: 'Secretary',
    bio: 'Taxation background with focused expertise in administrative structure, record management, and compliance. Ensures financial accountability and operational transparency to drive organizational programs.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1793937392/5dab76e3-c460-4409-818e-3b5d9c83ea34.png',
    linkedin: 'https://www.linkedin.com/in/abdulkareem-taiye-174760422/',
  },
];

/* =========================================================
   INTERACTIVE BOARD PROFILE CARD

   Same pattern as the Team page:
   - Photo-first default view.
   - View Details prompt on hover/tap.
   - Full-card dark overlay when clicked.
   - Close button returns to the photo.
========================================================= */

function BoardMemberCard({ member }: { member: BoardMember }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article
      className={`group relative w-full overflow-hidden border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[5px_5px_0px_#0A0A0A] transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#00897B] ${
        isExpanded ? 'z-20' : 'z-0'
      }`}
    >
      {/* PHOTO AND DEFAULT VIEW */}

      <div className="relative aspect-[4/5] overflow-hidden bg-[#E8ECEF]">
        <img
          src={member.image}
          alt={`Profile photograph of ${member.name}`}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ${
            isExpanded ? 'scale-105' : 'group-hover:scale-105'
          }`}
          loading="lazy"
        />

        {/* PHOTO GRADIENT */}

        <div
          className={`absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/10 to-transparent transition-opacity duration-300 ${
            isExpanded ? 'opacity-100' : 'opacity-90'
          }`}
        />

        {/* ROLE BADGE */}

        <div className="absolute left-3 top-3 z-10">
          <span className="inline-flex items-center border-2 border-[#0A0A0A] bg-[#293241]/90 px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0px_#0A0A0A]">
            {member.role}
          </span>
        </div>

        {/* NAME AND VIEW DETAILS PROMPT */}

        <div
          className={`absolute inset-x-0 bottom-0 z-10 p-4 transition-all duration-300 ${
            isExpanded
              ? 'translate-y-2 pointer-events-none opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <h3 className="font-['Bricolage_Grotesque'] text-xl font-extrabold leading-tight text-white drop-shadow-md">
            {member.name}
          </h3>

          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            aria-expanded={isExpanded}
            aria-label={`View details about ${member.name}`}
            className="mt-3 inline-flex items-center gap-2 border border-white/50 bg-[#293241]/90 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_#0A0A0A] transition-all duration-300 hover:bg-[#293241] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#0A0A0A]"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* EXPANDED DETAILS OVERLAY */}

      <div
        aria-hidden={!isExpanded}
        className={`absolute inset-0 z-20 flex flex-col overflow-y-auto bg-[#293241]/[0.97] p-5 text-white transition-all duration-300 md:p-6 ${
          isExpanded
            ? 'visible translate-y-0 opacity-100'
            : 'invisible pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        {/* CLOSE BUTTON AND MEMBER NAME */}

        <div className="flex items-start justify-between gap-3 border-b border-white/20 pb-4">
          <div className="min-w-0">
            <span className="inline-flex border border-white/30 bg-[#C62828] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-white">
              {member.role}
            </span>

            <h3 className="mt-3 font-['Bricolage_Grotesque'] text-xl font-extrabold leading-tight">
              {member.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            aria-label={`Close ${member.name} details`}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/40 bg-white/10 transition-colors hover:bg-white hover:text-[#293241]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* PROFILE INFORMATION */}

        <div className="flex-grow py-5">
          <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#8EDBD0]">
            About
          </p>

          <p className="text-sm leading-[1.8] text-white/85">
            {member.bio}
          </p>
        </div>

        {/* SOCIAL LINK */}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/20 pt-4">
          <span className="text-[9px] font-bold uppercase tracking-wider text-white/50">
            Board of Directors
          </span>

          <a
            href={getLinkedInUrl(member)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit LinkedIn profile for ${member.name}`}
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

/* =========================================================
   ABOUT PAGE
========================================================= */

export default function AboutPage() {
  const videoSectionRef = useRef<HTMLDivElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Start playback only after the video section has remained in view
  // and the visitor has stopped scrolling for two full seconds.
  useEffect(() => {
    const section = videoSectionRef.current;
    if (!section || isVideoPlaying) return;

    let isInView = false;
    let startTimer: ReturnType<typeof setTimeout> | undefined;

    const clearStartTimer = () => {
      if (startTimer) {
        clearTimeout(startTimer);
        startTimer = undefined;
      }
    };

    const schedulePlayback = () => {
      clearStartTimer();
      if (!isInView) return;

      startTimer = setTimeout(() => {
        setIsVideoPlaying(true);
      }, 2000);
    };

    const handleScroll = () => {
      // Every new scroll movement restarts the two-second waiting period.
      if (isInView) schedulePlayback();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting && entry.intersectionRatio >= 0.5;

        if (isInView) {
          schedulePlayback();
        } else {
          clearStartTimer();
        }
      },
      { threshold: [0, 0.5] }
    );

    observer.observe(section);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      clearStartTimer();
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isVideoPlaying]);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 pb-20 pt-12 sm:px-6 md:space-y-24 md:pt-20">

      {/* 1. ABOUT US HERO SECTION */}

      <section className="space-y-8">
        <ScrollReveal variant="drop-down">
          <div className="max-w-5xl space-y-5 text-left">
            <div className="inline-flex flex-wrap items-center gap-3">
              <span className="shadow-[3px_3px_0px_#0A0A0A] border-2 border-[#0A0A0A] bg-[#C62828] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                About ELI7 Foundation
              </span>
              <span className="shadow-[3px_3px_0px_#0A0A0A] border-2 border-[#0A0A0A] bg-[#00897B] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                Systemic Change & Nationwide Impact
              </span>
            </div>

            <h1 className="font-['Bricolage_Grotesque'] text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-[#293241] sm:text-5xl lg:text-7xl">
              Together, We Make Inclusion Real: Extending Love, Dismantling Poverty, and Building Independent Futures
            </h1>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="fade-up">
          <div className="grid grid-cols-1 items-center gap-8 border-y border-[#293241]/20 py-8 lg:gap-12 lg:py-12 lg:grid-cols-12">

            <div className="space-y-5 text-base font-normal leading-[1.85] md:text-lg text-[#0A0A0A]/80 lg:col-span-7">
              <p>
                The <strong className="text-[#293241]">Extend Love Initiative Foundation (ELI7 Foundation)</strong> is a dynamic, <strong className="text-[#293241]">women-led organization</strong> operating nationwide across Nigeria, with deep foundational roots across Bauchi State and Northern Nigeria. We exist because temporary relief is never enough; true transformation requires building sustainable, self-reliant structures that permanently eradicate poverty and alter the heavy circumstances life has forced upon vulnerable populations.
              </p>
              <p>
                While we maintain a fierce, deliberate dedication to <strong className="text-[#293241]">empowering young girls and women</strong> who carry the heartbeat of our homes, our scope and mandate are broad and inclusive. We build independent community systems, functional support networks, and structural frameworks that operate beyond traditional limitations—ensuring that every vulnerable individual, family, and person living with a disability is equipped to stand independently and thrive on their own terms.
              </p>
            </div>

            <div className="grid grid-cols-2 items-center gap-4 lg:col-span-5">
              <div className="space-y-4">
                <div className="h-40 sm:h-52 overflow-hidden border-2 border-[#0A0A0A] bg-[#00897B] shadow-[4px_4px_0px_#0A0A0A] transition-transform">
                  <img
                    src="https://res.cloudinary.com/drnrbfltr/image/upload/v1782108458/WhatsApp_Image_2026-05-27_at_1.57.49_PM_jzvkae.jpg"
                    alt="Community Outreach"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="h-32 sm:h-44 overflow-hidden border-2 border-[#0A0A0A] bg-[#C62828] shadow-[4px_4px_0px_#0A0A0A] transition-transform">
                  <img
                    src="https://res.cloudinary.com/drnrbfltr/image/upload/v1787303925/fe62afc0-901d-42c3-b6ee-f77a48c90108.png"
                    alt="Empowering Young Girls"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="pt-6">
                <div className="h-56 sm:h-80 overflow-hidden border-2 border-[#0A0A0A] bg-[#293241] shadow-[4px_4px_0px_#0A0A0A] transition-transform">
                  <img
                    src="https://res.cloudinary.com/drnrbfltr/image/upload/v1787237711/622f2063-805e-4e64-891a-bae90ffb9705.png"
                    alt="Sustainable Structures"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t-2 border-[#0A0A0A]/10 pt-6 md:grid-cols-3 lg:col-span-12">
              <div className="space-y-2 border-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 shadow-[4px_4px_0px_#0A0A0A]">
                <MapPinned className="h-7 w-7 text-[#C62828]" />
                <h3 className="font-['Bricolage_Grotesque'] font-extrabold text-[#293241]">
                  Nationwide Reach
                </h3>
                <p className="text-sm">
                  Reaching out with structured support to underserved families and communities across Nigeria.
                </p>
              </div>

              <div className="space-y-2 border-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 shadow-[4px_4px_0px_#0A0A0A]">
                <Network className="h-7 w-7 text-[#00897B]" />
                <h3 className="font-['Bricolage_Grotesque'] font-extrabold text-[#293241]">
                  Systemic & Independent
                </h3>
                <p className="text-sm">
                  Building reliable frameworks and autonomous community systems that permanently outlast poverty.
                </p>
              </div>

              <div className="space-y-2 border-2 border-[#0A0A0A] bg-[#F4F1EA] p-5 shadow-[4px_4px_0px_#0A0A0A]">
                <Accessibility className="h-7 w-7 text-[#C62828]" />
                <h3 className="font-['Bricolage_Grotesque'] font-extrabold text-[#293241]">
                  Total Inclusion
                </h3>
                <p className="text-sm">
                  Championing women, young girls, and persons with disabilities as foundational pillars of society.
                </p>
              </div>
            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* 2. MISSION & VISION */}

      <section className="space-y-8">
        <ScrollReveal variant="fade-up">
          <div className="border-b border-[#293241]/25 pb-5">
            <span className="mb-2 inline-block border-2 border-[#0A0A0A] bg-[#C62828] px-3 py-1 text-xs font-bold uppercase text-white">
              Our Core Blueprint
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold text-[#293241] md:text-4xl">
              Mission & Vision
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">

          <ScrollReveal variant="slide-left">
            <div className="flex h-full flex-col justify-between space-y-6 border-2 border-[#0A0A0A] bg-[#F9F6F0] p-8 shadow-[8px_8px_0px_#0A0A0A]">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center border-2 border-[#0A0A0A] bg-[#00897B] text-white shadow-[3px_3px_0px_#0A0A0A]">
                    <Compass className="h-6 w-6" />
                  </div>
                  <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                    Our Mission
                  </h3>
                </div>

                <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80 md:text-lg">
                  To establish robust, independent systems that permanently tackle poverty and vulnerability, executing a well-structured roadmap of empowerment across Nigeria through:
                </p>

                <ul className="space-y-3.5 text-base font-medium text-[#0A0A0A]/80">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00897B]" />
                    <span><strong>Permanent Poverty Eradication:</strong> Building long-term economic structures rather than temporary stopgaps.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00897B]" />
                    <span><strong>Targeted Advancement:</strong> Prioritizing young girls and women to secure generational progress.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00897B]" />
                    <span><strong>Universal Inclusion:</strong> Empowering persons with disabilities and marginalized groups to lead self-reliant lives.</span>
                  </li>
                </ul>
              </div>

              <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                <span className="border border-[#0A0A0A] bg-[#00897B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#00897B]">
                  Action-Driven Purpose
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right">
            <div className="flex h-full flex-col justify-between space-y-6 border-2 border-[#0A0A0A] bg-[#FFF8F6] p-8 shadow-[8px_8px_0px_#0A0A0A]">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center border-2 border-[#0A0A0A] bg-[#C62828] text-white shadow-[3px_3px_0px_#0A0A0A]">
                    <Eye className="h-6 w-6" />
                  </div>
                  <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                    Our Vision
                  </h3>
                </div>

                <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80 md:text-lg">
                  To pioneer a self-sustaining, equitable Nigerian society built upon robust community systems where:
                </p>

                <ul className="space-y-3.5 text-base font-medium text-[#0A0A0A]/80">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C62828]" />
                    <span><strong>Structural Independence:</strong> Communities possess autonomous frameworks that function seamlessly regardless of external limitations.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C62828]" />
                    <span><strong>Equal Opportunity:</strong> Every vulnerable individual, woman, and child has unhindered access to dignity, growth, and security.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C62828]" />
                    <span><strong>Circumstance Transcended:</strong> The harsh barriers of life's hardships are permanently dismantled through structured empowerment.</span>
                  </li>
                </ul>
              </div>

              <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                <span className="border border-[#0A0A0A] bg-[#C62828]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                  The Future We Build
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. DIRECTOR OF OPERATIONS NOTE */}

      <section className="space-y-6">
        <ScrollReveal variant="fade-up">
          <div className="border-b border-[#293241]/25 pb-5">
            <span className="mb-2 inline-block border-2 border-[#0A0A0A] bg-[#C62828] px-3 py-1 text-xs font-bold uppercase text-white">
              Executive Leadership
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold text-[#293241] md:text-4xl">
              Director's Message
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="slide-left">
          <div className="grid grid-cols-1 items-center gap-8 border-2 border-[#0A0A0A] bg-transparent p-6 shadow-[12px_12px_0px_#0A0A0A] md:p-10 lg:grid-cols-3">
            <div className="min-h-[300px] h-80 overflow-hidden border-2 border-[#0A0A0A] bg-[#00897B] shadow-[6px_6px_0px_#0A0A0A] lg:h-full">
              <img
                src="https://res.cloudinary.com/drnrbfltr/image/upload/v1793938132/8bdc80dd-5550-4a23-a53d-48f45087ce7d.png"
                alt="Amarachi Sunday"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="relative isolate overflow-hidden space-y-5 lg:col-span-2">
              <img
                src="https://res.cloudinary.com/drnrbfltr/image/upload/v1797611628/Make_Love_Contagious_Hand-Lettered_Graphic_lywsqj.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-contain opacity-[0.075] select-none"
              />
              <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241] md:text-3xl">
                Lifting Communities Beyond Tomorrow
              </h3>

              <div className="space-y-4 text-base font-normal leading-[1.8] text-[#0A0A0A]/80 md:text-lg">
                <p>
                  &ldquo;Walking the ground across Bauchi State and communities throughout Northern Nigeria teaches you something profound: our people possess immense resilience, spirit, and dignity. While immediate comfort and relief bring warmth to a home in moments of hardship, true, lasting change requires us to look far beyond today. We are actively engineering self-sustaining structures that permanently take apart poverty and break the cycles of circumstance.
                </p>
                <p>
                  Though we place an intentional focus on uplifting young girls and women who anchor our homes, our mission spans every vulnerable soul—building reliable systems that operate independently to permanently elevate families toward self-reliance. To our cherished partners: thank you for believing in this vision. Together, we are not just meeting needs; we are building a structural future where every individual thrives on their own terms.&rdquo;
                </p>
              </div>

              <div className="pt-2">
                <span className="inline-block border-2 border-[#0A0A0A] bg-[#293241] px-3.5 py-1.5 text-xs font-bold uppercase text-white shadow-[3px_3px_0px_#0A0A0A]">
                  — Amarachi Sunday
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 4. BOARD OF DIRECTORS */}

      <section className="space-y-10 pt-6">
        <ScrollReveal variant="fade-up">
          <div className="border-b border-[#293241]/25 pb-5">
            <span className="mb-2 inline-block border-2 border-[#0A0A0A] bg-[#00897B] px-3 py-1 text-xs font-bold uppercase text-white">
              Governance & Oversight
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold text-[#293241] md:text-4xl">
              Board of Directors
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[#293241]/70 md:text-base">
              Meet the individuals providing leadership, strategic direction and governance for ELI7 Foundation. Select a profile to learn more about each member.
            </p>
          </div>
        </ScrollReveal>

        {/* Same responsive arrangement as the Team page */}

        <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-6 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {boardMembers.map((member, index) => (
            <ScrollReveal
              key={member.name}
              variant="fade-up"
              delay={index * 70}
            >
              <BoardMemberCard member={member} />
            </ScrollReveal>
          ))}
        </div>

        {/* MEET OUR FULL TEAM CTA */}

        <ScrollReveal variant="fade-up">
          <div className="flex flex-col items-center justify-between gap-6 border-2 border-[#0A0A0A] bg-[#293241] p-8 shadow-[8px_8px_0px_#0A0A0A] md:flex-row md:p-10">
            <div className="space-y-3 text-center md:text-left">
              <span className="inline-block border-2 border-[#0A0A0A] bg-[#00897B] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                The People Behind Our Impact
              </span>

              <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-white md:text-3xl">
                Meet Our Full Team
              </h3>

              <p className="max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
                Beyond our Board of Directors, meet the dedicated people,
                professionals, and team members working across different
                communities and areas of expertise to advance our mission.
              </p>
            </div>

            <Link
              href="/team"
              className="inline-flex shrink-0 items-center justify-center gap-3 border-2 border-[#0A0A0A] bg-[#C62828] px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0px_#0A0A0A] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#0A0A0A]"
            >
              <Users className="h-5 w-5" />
              <span>Meet the Team</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* 5. HOW ELI7 FOUNDATION CAME TO LIFE */}

      <section className="space-y-10 pt-6">
        <ScrollReveal variant="fade-up">
          <div className="mx-auto max-w-3xl space-y-3 text-center">
            <span className="inline-block border-2 border-[#0A0A0A] bg-[#C62828] px-3.5 py-1.5 text-xs font-bold uppercase text-white shadow-[3px_3px_0px_#0A0A0A]">
              Our Origin Story
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold text-[#293241] md:text-5xl">
              How ELI7 Foundation Came to Life
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2">
          <ScrollReveal variant="slide-left">
            <div className="flex h-full flex-col overflow-hidden border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[8px_8px_0px_#0A0A0A]">
              <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-[#0A0A0A] bg-[#00897B]">
                <img
                  src="https://res.cloudinary.com/drnrbfltr/image/upload/v1782108619/WhatsApp_Image_2026-05-27_at_1.57.51_PM_as7i9h.jpg"
                  alt="Children's Day Outreach"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 border-2 border-[#0A0A0A] bg-[#293241] px-3 py-1 text-lg font-extrabold text-white shadow-[3px_3px_0px_#0A0A0A]">
                  2026 START
                </span>
              </div>

              <div className="flex flex-grow flex-col justify-between space-y-4 p-8">
                <div className="space-y-3">
                  <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                    A Simple Act of Care
                  </h3>
                  <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80">
                    ELI7 Foundation sparked into life around Children’s Day this year. What began as a simple, heartfelt desire to share clothes with children quickly evolved. Through connecting with friends and compassionate peers, we mobilized community resources, raising funds from our own pockets to surpass our initial goal—delivering food, drinks, and clothing directly to children and families who needed them most.
                  </p>
                </div>
                <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                  <span className="inline-block border border-[#0A0A0A] bg-[#00897B]/10 px-3 py-1 text-xs font-bold uppercase text-[#00897B]">
                    Food, Clothing & Community Relief
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right">
            <div className="flex h-full flex-col overflow-hidden border-2 border-[#0A0A0A] bg-[#FFFFFE] shadow-[8px_8px_0px_#0A0A0A]">
              <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-[#0A0A0A] bg-[#C62828]">
                <img
                  src="https://res.cloudinary.com/drnrbfltr/image/upload/v1785749341/d91e64b3-cdd2-42a1-86fe-3b6aec7c090f.png"
                  alt="Menstrual Health Campaign"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 border-2 border-[#0A0A0A] bg-[#C62828] px-3 py-1 text-lg font-extrabold text-white shadow-[3px_3px_0px_#0A0A0A]">
                  CURRENT CAMPAIGN
                </span>
              </div>

              <div className="flex flex-grow flex-col justify-between space-y-4 p-8">
                <div className="space-y-3">
                  <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                    Menstrual Hygiene & Digital Education
                  </h3>
                  <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80">
                    Building on our momentum, we are actively fundraising for our upcoming menstrual hygiene campaign. We aim to educate young girls in underserved areas on proper self-care during menstruation, supplying them with sanitary pads and essential hygiene kits. Additionally, we are developing an educational web application equipped with foundational knowledge and English/Hausa/Arabic translations to ensure wide accessibility.
                  </p>
                </div>
                <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                  <span className="inline-block border border-[#0A0A0A] bg-[#C62828]/10 px-3 py-1 text-xs font-bold uppercase text-[#C62828]">
                    Pads, Kits & English/Hausa/Arabic App
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. TRANSFORMING LIVES THROUGH ACTION */}

      <section className="space-y-8 pt-6">
        <ScrollReveal variant="fade-up">
          <div className="mx-auto max-w-3xl space-y-4 text-center">
            <span className="inline-block border-2 border-[#0A0A0A] bg-[#00897B] px-3.5 py-1.5 text-xs font-bold uppercase text-white shadow-[3px_3px_0px_#0A0A0A]">
              Impact in Motion
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold tracking-tight text-[#293241] md:text-5xl">
              Transforming Lives Through Action
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="fade-up">
          <div className="shadow-[12px_12px_0px_#0A0A0A] border-2 border-[#0A0A0A] bg-transparent p-2 md:p-3">
            <div
              ref={videoSectionRef}
              className="relative aspect-video w-full overflow-hidden border-2 border-[#0A0A0A] bg-[#293241] shadow-[6px_6px_0px_#0A0A0A]"
            >
              {isVideoPlaying ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src="https://www.youtube-nocookie.com/embed/e_gyVhEeLIk?autoplay=1&playsinline=1&rel=0"
                  title="ELI7 Foundation — A Commitment to SDG 3"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsVideoPlaying(true)}
                  aria-label="Play the ELI7 Foundation impact video"
                  className="group absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden text-left focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-8px] focus-visible:outline-[#F4F1EA]"
                >
                  <img
                    src="https://res.cloudinary.com/drnrbfltr/image/upload/v1795833725/c5f0e467-25e1-4f8f-b87a-5aee45850481.png"
                    alt="Preview of the ELI7 Foundation SDG 3 commitment video"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <span className="absolute inset-0 bg-[#0A0A0A]/30 transition-colors duration-300 group-hover:bg-[#0A0A0A]/45" />
                  <span className="relative z-10 flex h-16 w-16 items-center justify-center border-2 border-[#0A0A0A] bg-[#00897B] text-white shadow-[5px_5px_0px_#0A0A0A] transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-[#C62828] group-hover:shadow-[7px_7px_0px_#0A0A0A] sm:h-20 sm:w-20">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className="ml-1 h-7 w-7 sm:h-9 sm:w-9"
                    >
                      <path d="M8 5.14v13.72c0 .78.85 1.26 1.52.86l11.1-6.86a1 1 0 0 0 0-1.72L9.52 4.28A1 1 0 0 0 8 5.14Z" />
                    </svg>
                  </span>
                  <span className="absolute bottom-4 left-4 z-10 border-2 border-[#0A0A0A] bg-[#F4F1EA] px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#293241] shadow-[3px_3px_0px_#0A0A0A] sm:bottom-6 sm:left-6 sm:text-xs">
                    Watch Our Impact Story
                  </span>
                </button>
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. WAYS TO GIVE */}

      <section className="space-y-10 pt-6">
        <ScrollReveal variant="fade-up">
          <div className="mx-auto max-w-3xl space-y-3 text-center">
            <span className="inline-block border-2 border-[#0A0A0A] bg-[#C62828] px-3.5 py-1.5 text-xs font-bold uppercase text-white shadow-[3px_3px_0px_#0A0A0A]">
              Support Our Mission
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold text-[#293241] md:text-5xl">
              Ways to Give
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">

          {/* Online Donation */}

          <ScrollReveal variant="fade-up" delay={100}>
            <div className="flex h-full flex-col justify-between space-y-6 border-2 border-[#0A0A0A] bg-[#E0F2F1] p-8 shadow-[8px_8px_0px_#0A0A0A]">
              <div className="space-y-4">
                <div className="flex h-14 w-14 items-center justify-center border-2 border-[#0A0A0A] bg-[#00897B] text-white shadow-[3px_3px_0px_#0A0A0A]">
                  <CreditCard className="h-7 w-7" />
                </div>
                <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                  Online Donation
                </h3>
                <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80">
                  Use our secure online payment systems to make a one-time or recurring gift that instantly fuels our community campaigns and structural projects.
                </p>
              </div>
              <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                <Link
                  href="/donate"
                  className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#293241] transition-colors hover:text-[#00897B]"
                >
                  <span>Donate Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

          {/* Bank Transfer */}

          <ScrollReveal variant="fade-up" delay={200}>
            <div className="flex h-full flex-col justify-between space-y-6 border-2 border-[#0A0A0A] bg-[#F4F1EA] p-8 shadow-[8px_8px_0px_#0A0A0A]">
              <div className="space-y-4">
                <div className="flex h-14 w-14 items-center justify-center border-2 border-[#0A0A0A] bg-[#293241] text-white shadow-[3px_3px_0px_#0A0A0A]">
                  <Gift className="h-7 w-7" />
                </div>
                <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                  Bank Transfer
                </h3>
                <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80">
                  Directly support our accounts. Send funds safely via Zenith Bank (Dollar Account) or First Bank (Naira Account) to sustain our ongoing outreach.
                </p>
              </div>
              <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                <Link
                  href="/donate"
                  className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#293241] transition-colors hover:text-[#00897B]"
                >
                  <span>View Accounts</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

          {/* Volunteer */}

          <ScrollReveal variant="fade-up" delay={300}>
            <div className="flex h-full flex-col justify-between space-y-6 border-2 border-[#0A0A0A] bg-[#FFF8F6] p-8 shadow-[8px_8px_0px_#0A0A0A]">
              <div className="space-y-4">
                <div className="flex h-14 w-14 items-center justify-center border-2 border-[#0A0A0A] bg-[#C62828] text-white shadow-[3px_3px_0px_#0A0A0A]">
                  <Package className="h-7 w-7" />
                </div>
                <h3 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#293241]">
                  Volunteer & In-Kind
                </h3>
                <p className="text-base font-normal leading-[1.8] text-[#0A0A0A]/80">
                  Partner with us by offering your time, skills, or contributing physical items such as sanitary kits, learning materials, and food supplies.
                </p>
              </div>
              <div className="border-t-2 border-[#0A0A0A]/10 pt-4">
                <Link
                  href="/volunteer"
                  className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#293241] transition-colors hover:text-[#C62828]"
                >
                  <span>Join as Volunteer</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

        </div>
      </section>

    </div>
  );
}

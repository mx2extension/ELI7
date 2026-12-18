
'use client';

import React, { useState } from 'react';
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
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

interface TeamMember {
  name: string;
  role: string;
  area: string;
  bio: string;
  image: string;
  location?: string;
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
   TEAM MEMBERS
========================================================= */

const teamMembers: TeamMember[] = [
  {
    name: 'Aisha Shaibu - Salami',
    role: 'Team Member',
    area: 'Programs & Community Engagement',
    bio: 'Data analyst, growth marketer, and community manager supporting programs, community engagement, and mission delivery at the ELI7 Foundation. As Founder of DWB- Doctors Wives Bauchi, a women and girl-child advocate, and an AIM-MNCH Advocacy Champion, she brings experience in maternal and child health advocacy, humanitarian outreach, and emerging AI automation to advance community development.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1795787331/1de7c158-4da1-4047-98cf-61e5f77c2f24.png',
    location: 'Nigeria',
    linkedin:
      'https://www.linkedin.com/in/aisha-shaibu-salami-9ba9aa24b/',
  },
  {
    name: 'Adiyyatullah Ashiru Abdulkarim',
    role: 'Team Member',
    area: 'Community Outreach',
    bio: 'Bauchi-based nurse, midwife, health educator, and Master Trainer at MSI Reproductive Choices joining the ELI7 Foundation team to support programs, community engagement, and mission delivery. Combining clinical nursing and midwifery expertise with community health education and local outreach across Bauchi State, she helps deliver practical, people-centered initiatives that strengthen community well-being.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1795790192/447911b8-3224-44d3-95e6-ad37ea26a1c4.png',
    location: 'Nigeria',
    linkedin:
      'https://www.linkedin.com/in/adiyyatullah-ashiru-abdulkarim-858499452/',
  },
  {
    name: 'Zainab Aliyu Ahmad',
    role: 'Team Member',
    area: 'Communications & Advocacy',
    bio: "Bauchi-based nurse and midwife passionate about maternal health, women's wellbeing, and community health education. Through her involvement with the Doctors' Wives Association, Bauchi, she brings clinical expertise and community outreach experience to ELI7 Foundation's programmes and mission.",
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1795789773/2a4dd34f-4f88-4d93-a83a-be94ef06a8f3.png',
    location: 'Nigeria',
    linkedin:
      'https://www.linkedin.com/company/eli7-foundation/',
  },
  {
    name: 'Nathaniel Allahmagani',
    role: 'Team Member',
    area: 'Director of Media & Communications',
    bio: 'Director of Media at the ELI7 Foundation, leading the media and creative team responsible for photography, videography, and visual storytelling across all programs and outreach initiatives. Bringing professional media production experience, he oversees how the foundation documents community impact and communicates its mission across digital platforms.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1795791900/a4660564-5901-4629-884f-ac66f8ee1873.png',
    location: 'Nigeria',
    linkedin:
      'https://www.linkedin.com/in/nathaniel-allahmagani-27a297443/',
  },
    {
    name: 'Evans Light',
    role: 'Team Member',
    area: 'Community Engagement & Strategic Partnerships Lead',
    bio: "Community leads local language facilitation, community outreach, and strategic partnerships at the ELI7 Foundation, ensuring clear, accessible communication across communities in Bauchi State. He also plays a key role in the foundation's partnership with the Bauchi State Development Initiative (BDI), supporting structured, long-term strategies aimed at advancing economic standards and sustainable opportunity across the state.",
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1795793610/3fd61c7f-d852-453a-8e58-c41809f31732.png',
    location: 'Nigeria',
    linkedin:
      'https://www.linkedin.com/in/king-evans-assist-you-222881428/',
  },
    {
    name: 'Dr. Teresa Umanah, DBH, MSHP',
    role: 'Member',
    area: 'Health Equity & Disability Inclusion',
    bio: 'Executive leader at Vista Del Mar Child and Family Services and Doctor of Behavioral Health specializing in integrated care, health equity, and developmental disabilities advocacy. Leverages extensive global healthcare research and high-impact advocacy experience to provide strategic governance and advance ELI7 Foundation programs.',
    image:
      'https://res.cloudinary.com/drnrbfltr/image/upload/v1787385089/75a74f4b-4268-4edd-aab2-cc0245ef49c3.png',
    linkedin: 'https://www.linkedin.com/in/dr-teresa-u-bb6751b7/',
  },
];

/* =========================================================
   INTERACTIVE PROFILE CARD

   - Desktop: hover reveals View Details.
   - Mobile: View Details is visible over the image.
   - Click/tap: reveals full profile information.
========================================================= */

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
      {/* PHOTO AND DEFAULT VIEW */}

      <div className="relative aspect-[4/5] overflow-hidden bg-[#E8ECEF]">

        <img
          src={image}
          alt={`Profile photograph of ${name}`}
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
          <span
            className={`inline-flex items-center border-2 border-[#0A0A0A] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0px_#0A0A0A] ${
              isBoardMember ? 'bg-[#293241]' : 'bg-[#00897B]'
            }`}
          >
            {role}
          </span>
        </div>

        {/* NAME AND VIEW DETAILS PROMPT */}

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

      {/* EXPANDED DETAILS OVERLAY */}

      <div
        aria-hidden={!isExpanded}
        className={`absolute inset-0 z-20 flex flex-col overflow-y-auto bg-[#293241]/[0.97] p-5 text-white transition-all duration-300 md:p-6 ${
          isExpanded
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-3 opacity-0 pointer-events-none'
        }`}
      >

        {/* CLOSE BUTTON */}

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

        {/* PROFILE INFORMATION */}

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

        {/* SOCIAL LINK */}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/20 pt-4">

          <span className="text-[9px] font-bold uppercase tracking-wider text-white/50">
            {isBoardMember ? 'Board of Directors' : 'ELI7 Foundation'}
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

/* =========================================================
   TEAM PAGE
========================================================= */

export default function TeamPage() {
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
                {boardMembers.length} Board Members
              </span>

            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 items-stretch gap-6 min-[420px]:grid-cols-2 lg:grid-cols-4">

            {boardMembers.map((member) => (
              <ScrollReveal key={member.name} variant="fade-up">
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
                {teamMembers.length} Team Members
              </span>

            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 items-stretch gap-6 min-[420px]:grid-cols-2 lg:grid-cols-4">

            {teamMembers.map((member) => (
              <ScrollReveal key={member.name} variant="fade-up">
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

        {/* OUR WIDER TEAM & VOLUNTEER NETWORK */}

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

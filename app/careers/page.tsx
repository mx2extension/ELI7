'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  HeartHandshake,
  Lightbulb,
  MessageCircle,
  GraduationCap,
  Users,
  HandHeart,
  Sparkles,
  Compass,
} from 'lucide-react';

/**
 * CAREERS PAGE
 *
 * This page is intentionally frontend-only for now.
 * When ELI7 Foundation is ready to publish paid vacancies, connect
 * the jobOpenings data below to Supabase and render the returned records.
 */

type JobOpening = {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  description: string;
};

// Keep this empty until paid vacancies are officially available.
// Later, replace this array with records fetched from Supabase.
const jobOpenings: JobOpening[] = [];

const contributionAreas = [
  {
    icon: HeartHandshake,
    title: 'Community Outreach',
    description:
      'Support community engagement, outreach activities, programme delivery, and initiatives that respond to local needs.',
    color: 'bg-[#C62828]',
  },
  {
    icon: GraduationCap,
    title: 'Education & Mentorship',
    description:
      'Share knowledge, encourage learning, mentor young people, and help others build confidence and practical skills.',
    color: 'bg-[#00897B]',
  },
  {
    icon: Lightbulb,
    title: 'Professional & Creative Skills',
    description:
      'Contribute in areas such as technology, design, writing, research, media, communications, administration, fundraising, and more.',
    color: 'bg-[#293241]',
  },
  {
    icon: Users,
    title: 'Inclusion & Advocacy',
    description:
      'Help advance dignity, access, participation, and opportunities for women, girls, persons with disabilities, and underserved communities.',
    color: 'bg-[#C62828]',
  },
];

export default function CareersPage() {
  return (
    <main className="min-h-screen bg-transparent text-[#293241]">
      <div className="mx-auto max-w-7xl space-y-16 px-5 pb-20 pt-16 sm:px-6 md:space-y-20 md:pt-20 lg:pt-24">

        {/* PAGE INTRODUCTION */}
        <section className="max-w-4xl">
          <span className="inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#0A0A0A]">
            <BriefcaseBusiness size={17} />
            Careers & Opportunities
          </span>

          <h1 className="mt-7 max-w-4xl font-['Bricolage_Grotesque'] text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl lg:text-[68px]">
            Be Part of the <span className="text-[#C62828]">Change.</span>
          </h1>

          <p className="mt-6 max-w-3xl text-base leading-relaxed text-[#414141] sm:text-lg md:text-xl">
            At ELI7 Foundation, we believe meaningful change is built by people
            who are willing to contribute, learn, and work together. We are
            growing our organisation and welcoming people who want to use what
            they know — or discover what they can learn — to make a positive
            difference in the lives of others.
          </p>

          <div className="mt-8 flex gap-4">
            <div className="h-[5px] w-20 bg-[#C62828]" />
            <div className="h-[5px] w-10 bg-[#00897B]" />
            <div className="h-[5px] w-5 bg-[#FFD23F]" />
          </div>
        </section>

        {/* CURRENT PAID OPPORTUNITIES */}
        <section className="space-y-7" id="current-opportunities">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#0A0A0A] pb-6 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                <BriefcaseBusiness className="h-4 w-4" />
                Employment Opportunities
              </span>
              <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold md:text-4xl">
                Current Job Openings
              </h2>
              <p className="max-w-2xl text-sm text-[#293241]/70 md:text-base">
                This section is where paid roles will be announced when
                recruitment opportunities become available.
              </p>
            </div>

            <span className="self-start whitespace-nowrap border-2 border-[#0A0A0A] bg-[#293241] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white sm:self-auto">
              {jobOpenings.length} Open Positions
            </span>
          </div>

          {jobOpenings.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {jobOpenings.map((job) => (
                <article
                  key={job.id}
                  className="border-2 border-[#0A0A0A] bg-[#FFFFFE] p-6 shadow-[5px_5px_0px_#0A0A0A] transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#00897B]"
                >
                  <span className="inline-flex border-2 border-[#0A0A0A] bg-[#00897B] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    {job.department}
                  </span>
                  <h3 className="mt-4 font-['Bricolage_Grotesque'] text-2xl font-extrabold">
                    {job.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#414141]">
                    {job.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#293241]/75">
                    <span className="border border-[#293241]/25 px-3 py-2">{job.location}</span>
                    <span className="border border-[#293241]/25 px-3 py-2">{job.employmentType}</span>
                  </div>
                  <Link
                    href="/contact"
                    className="mt-6 inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_#0A0A0A] transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:bg-[#293241] hover:shadow-[4px_4px_0px_#0A0A0A]"
                  >
                    Enquire About This Role
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-7 shadow-[6px_6px_0px_#0A0A0A] sm:p-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center border-2 border-[#0A0A0A] bg-[#293241] text-white shadow-[4px_4px_0px_#0A0A0A]">
                  <BriefcaseBusiness className="h-7 w-7" />
                </div>
                <div className="max-w-3xl">
                  <span className="inline-flex border-2 border-[#0A0A0A] bg-[#FFD23F] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#293241]">
                    No paid vacancies at the moment
                  </span>
                  <h3 className="mt-4 font-['Bricolage_Grotesque'] text-2xl font-extrabold sm:text-3xl">
                    We are building, and we are growing.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#414141] sm:text-base">
                    ELI7 Foundation is at an early stage of its growth. We do
                    not currently have paid employment positions available.
                    As the organisation develops and the necessary funding and
                    resources become available, we hope to create opportunities
                    to engage and remunerate qualified professionals where
                    there is an organisational need.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#414141] sm:text-base">
                    When paid vacancies become available, we will publish the
                    details here and through our official communication
                    channels. In the meantime, we invite you to be part of the
                    work through volunteering.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* VOLUNTEERING */}
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16" id="volunteering">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00897B]">
              <HandHeart className="h-4 w-4" />
              Make a Difference Today
            </span>

            <h2 className="font-['Bricolage_Grotesque'] text-3xl font-extrabold leading-tight md:text-4xl">
              You Do Not Have to Wait for a Job to Make an Impact.
            </h2>

            <p className="text-base leading-relaxed text-[#414141]">
              While we are not currently recruiting for paid positions, we are
              welcoming volunteers who believe in our mission and want to
              contribute to meaningful work. You do not have to belong to one
              particular profession. Whatever your skill, experience, talent,
              knowledge, or area of interest, there may be a way for you to
              contribute.
            </p>

            <p className="text-base leading-relaxed text-[#414141]">
              Whether you are a professional, a student, a creative, a
              community-minded individual, or someone who simply wants to help,
              we encourage you to take that first step. Your contribution does
              not have to be big to matter.
            </p>

            <div className="border-l-[5px] border-[#C62828] py-2 pl-6">
              <h3 className="font-['Bricolage_Grotesque'] text-xl font-extrabold sm:text-2xl">
                Have a skill? Put it to good use.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#414141] sm:text-base">
                If you already have a skill, profession, talent, or experience
                you would like to contribute, register through our volunteer
                page and tell us how you would like to support the foundation.
              </p>
            </div>

            <Link
              href="/volunteer"
              className="inline-flex items-center gap-3 border-2 border-[#0A0A0A] bg-[#C62828] px-6 py-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-[4px_4px_0px_#0A0A0A] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:bg-[#293241] hover:shadow-[6px_6px_0px_#0A0A0A]"
            >
              Become a Volunteer
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="border-2 border-[#0A0A0A] bg-[#293241] p-7 text-white shadow-[7px_7px_0px_#0A0A0A] sm:p-9">
            <div className="flex h-14 w-14 items-center justify-center border-2 border-[#0A0A0A] bg-[#00897B] text-white shadow-[4px_4px_0px_#0A0A0A]">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="mt-6 font-['Bricolage_Grotesque'] text-2xl font-extrabold sm:text-3xl">
              There Is More Than One Way to Contribute.
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
              You can support our work through your professional knowledge,
              practical abilities, creativity, time, ideas, or willingness to
              serve. We value people who are ready to learn, work with others,
              and contribute with commitment.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Contribute skills you already have',
                'Support activities and community programmes',
                'Share ideas and help solve problems',
                'Learn, grow, and develop through service',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8EDBD0]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/volunteer"
              className="mt-8 inline-flex items-center gap-2 border-2 border-white/70 bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#293241] transition-colors hover:bg-[#FFD23F]"
            >
              Explore Volunteering
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* CONTRIBUTION AREAS */}
        <section className="space-y-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
              <Compass className="h-4 w-4" />
              Many Skills. One Mission.
            </span>
            <h2 className="mt-3 font-['Bricolage_Grotesque'] text-3xl font-extrabold md:text-4xl">
              Where Could You Make a Difference?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#414141] md:text-base">
              These are examples, not a complete list. We welcome people with
              different backgrounds and abilities, and we are happy to hear
              about a contribution that does not fit neatly into any category.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {contributionAreas.map((area) => {
              const Icon = area.icon;
              return (
                <article
                  key={area.title}
                  className="border-2 border-[#0A0A0A] bg-[#FFFFFE] p-6 shadow-[5px_5px_0px_#0A0A0A] transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0px_#00897B]"
                >
                  <div className={`flex h-12 w-12 items-center justify-center border-2 border-[#0A0A0A] ${area.color} text-white shadow-[3px_3px_0px_#0A0A0A]`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-['Bricolage_Grotesque'] text-xl font-extrabold">
                    {area.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#414141]">
                    {area.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* NO EXPERIENCE / TRAINING */}
        <section className="border-2 border-[#0A0A0A] bg-[#F4F1EA] p-7 shadow-[7px_7px_0px_#0A0A0A] sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00897B]">
                <GraduationCap className="h-4 w-4" />
                New to Volunteering?
              </span>
              <h2 className="mt-3 font-['Bricolage_Grotesque'] text-3xl font-extrabold md:text-4xl">
                You Do Not Need to Have It All Figured Out.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#414141] sm:text-base">
                Perhaps you want to help but are not sure what you can do.
                Perhaps you do not yet have a particular skill, talent, or
                professional experience to offer. That should not stop you from
                reaching out.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#414141] sm:text-base">
                We are open to guiding and training willing individuals in
                areas where we can provide support, so they can develop useful
                skills, grow in confidence, and contribute meaningfully to the
                organisation. Your willingness to learn and commitment to
                making a difference are important starting points.
              </p>
              <p className="mt-3 text-sm font-bold leading-relaxed text-[#293241] sm:text-base">
                If you are unsure where you fit, please contact us first. We
                would be glad to hear from you and discuss how you might get
                involved.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:min-w-[220px]">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#00897B] px-5 py-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-[4px_4px_0px_#0A0A0A] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:bg-[#293241] hover:shadow-[6px_6px_0px_#0A0A0A]"
              >
                Contact Us
                <MessageCircle className="h-4 w-4" />
              </Link>
              <p className="text-center text-xs leading-relaxed text-[#414141]">
                Open the floating contact button on the Contact page to view
                our contact numbers. You can call either number to speak with us.
              </p>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="border-2 border-[#0A0A0A] bg-[#293241] p-8 text-white shadow-[8px_8px_0px_#0A0A0A] md:p-12">
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#8EDBD0]">
              <HandHeart className="h-4 w-4" />
              Let Us Build Change Together
            </span>
            <h2 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold md:text-4xl">
              Your Skills. Your Time. Your Willingness to Learn.
            </h2>
            <p className="leading-relaxed text-white/80">
              Every meaningful contribution starts somewhere. If you have
              something to offer, register as a volunteer. If you are not sure
              where to begin, contact us and let us have a conversation.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-3">
              <Link
                href="/volunteer"
                className="inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#C62828] px-6 py-3 font-bold text-white shadow-[4px_4px_0px_#0A0A0A] transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
              >
                Register to Volunteer
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 border-2 border-[#0A0A0A] bg-white px-6 py-3 font-bold text-[#293241] transition-colors hover:bg-[#00897B] hover:text-white"
              >
                I Need Guidance
                <MessageCircle className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

import {
  ArrowLeft,
  ArrowUpRight,
  PlayCircle,
  BookOpen,
  Video,
  CalendarDays,
  FolderOpen,
  Images,
  MapPin,
  Globe2,
  Clock,
  FileText,
  MessageCircle,
  Send,
  Mail,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';

import type { ProgramDetails } from '@/types/programs';

import ProgramVideoCard from '@/components/programs/ProgramVideoCard';
import { safeUrl } from '@/lib/program-media';

type Tab = 'overview' | 'videos' | 'sessions' | 'resources' | 'images';

interface Props extends ProgramDetails {
  contentError?: boolean;
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7v3.2h2.8V22h3.7Z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94ZM20.44 13.02c0-2.74-1.46-4.02-3.41-4.02-1.57 0-2.28.86-2.67 1.47V8.5h-3.38c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.27-.66.88-1.35 1.9-1.35 1.34 0 1.88 1.02 1.88 2.52V19.5h3.38v-6.48Z" />
    </svg>
  );
}

const panelClass =
  'bg-[#F4F1EA]/85 backdrop-blur-sm border-2 border-[#0A0A0A]';

const headingClass =
  "font-bold font-['Bricolage_Grotesque'] text-[#293241]";

function formatSessionDate(value: string | null) {
  if (!value) return 'Schedule to be announced';

  return new Date(value).toLocaleString('en-NG', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  }) + ' WAT';
}

export default function ProgramClient({
  program,
  videos,
  sessions,
  resources,
  images,
  contentError,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [pageUrl, setPageUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (!copied) return;

    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [copied]);

  const tabs = [
    {
      id: 'overview' as Tab,
      label: 'Overview',
      icon: BookOpen,
      count: 0,
      visible: true,
    },
    {
      id: 'videos' as Tab,
      label: 'Videos & Lessons',
      icon: Video,
      count: videos.length,
      visible: videos.length > 0,
    },
    {
      id: 'sessions' as Tab,
      label: 'Sessions',
      icon: CalendarDays,
      count: sessions.length,
      visible: sessions.length > 0,
    },
    {
      id: 'resources' as Tab,
      label: 'Resources',
      icon: FolderOpen,
      count: resources.length,
      visible: resources.length > 0,
    },
    {
      id: 'images' as Tab,
      label: 'Gallery',
      icon: Images,
      count: images.length,
      visible: images.length > 0,
    },
  ].filter(tab => tab.visible);

  function changeTab(tab: Tab) {
    setPlayingId(null);
    setActiveTab(tab);
  }

  async function copyPageLink() {
    if (!pageUrl) return;

    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  const externalUrl = safeUrl(program.external_url);

  const shareTitle = encodeURIComponent(program.title);
  const shareLink = encodeURIComponent(pageUrl);
  const shareText = encodeURIComponent(
    `Take a look at this programme from ELI7 Foundation: ${program.title}`
  );

  const socials = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${shareText}%20${shareLink}`,
      color: '#25D366',
      icon: <MessageCircle className="w-5 h-5" />,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${shareLink}`,
      color: '#1877F2',
      icon: <FacebookIcon />,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareLink}`,
      color: '#000000',
      icon: <XIcon />,
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareLink}`,
      color: '#0A66C2',
      icon: <LinkedInIcon />,
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${shareLink}&text=${shareText}`,
      color: '#229ED9',
      icon: <Send className="w-5 h-5" />,
    },
    {
      name: 'Email',
      href: `mailto:?subject=${shareTitle}&body=${shareText}%20${shareLink}`,
      color: '#00897B',
      icon: <Mail className="w-5 h-5" />,
    },
  ];

  return (
    <main className="min-h-screen bg-transparent text-[#293241]">

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-12">

        <Link
          href="/programs"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#C62828] hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          All Programs
        </Link>

        {/* PROGRAMME INTRODUCTION */}

        <section className="mb-7">

          <div className="flex flex-wrap items-center gap-3 mb-4">

            <span className="inline-block bg-[#C62828] text-white text-xs font-bold uppercase tracking-widest px-3 py-2 border border-[#0A0A0A]">
              {program.category}
            </span>

            <span className="text-xs font-bold uppercase text-[#00897B]">
              {program.status}
            </span>

          </div>

          <h1 className={`${headingClass} text-3xl md:text-5xl font-extrabold leading-tight mb-4`}>
            {program.title}
          </h1>

          <p className="text-base md:text-lg text-[#0A0A0A]/85 leading-relaxed max-w-3xl">
            {program.short_description || program.description}
          </p>

          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs font-semibold">

            {program.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#00897B]" />
                {program.location}
              </span>
            )}

            {program.delivery_mode && (
              <span className="inline-flex items-center gap-1.5 capitalize">
                <Globe2 className="w-4 h-4 text-[#00897B]" />
                {program.delivery_mode}
              </span>
            )}

          </div>
        </section>

        {/* COVER IMAGE */}

        <section className="mb-7">

          <div className="relative aspect-video w-full overflow-hidden border-2 border-[#0A0A0A] bg-[#F4F1EA]">

            {program.hero_image ? (
              <img
                src={program.hero_image}
                alt={program.hero_image_alt || program.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col gap-3 items-center justify-center bg-[#00897B]/10">
                <BookOpen className="w-14 h-14 text-[#00897B]" />
                <span className="text-sm font-bold">
                  ELI7 Foundation
                </span>
              </div>
            )}

          </div>

        </section>

        {/* PROGRAMME NAVIGATION */}

        <nav
          aria-label="Programme sections"
          className="flex flex-wrap gap-2 pb-5 mb-7 border-b border-[#0A0A0A]/20"
        >

          {tabs.map(tab => {

            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => changeTab(tab.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 px-3 md:px-4 py-2.5 border-2 border-[#0A0A0A] text-xs sm:text-sm font-bold transition-colors ${
                  active
                    ? 'bg-[#00897B] text-white shadow-[3px_3px_0px_#0A0A0A]'
                    : 'bg-[#F4F1EA]/80 hover:bg-[#00897B]/10'
                }`}
              >

                <Icon className="w-4 h-4" />
                {tab.label}

                {tab.count > 0 && (
                  <span className="text-[10px] opacity-80">
                    ({tab.count})
                  </span>
                )}

              </button>
            );
          })}

        </nav>

        {contentError && (
          <div className="flex gap-2 items-center text-sm mb-5 text-[#C62828]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Some programme materials could not be loaded.
          </div>
        )}

        {/* OVERVIEW */}

        {activeTab === 'overview' && (

          <section className="space-y-8 mb-12">

            {externalUrl && (
              <div>

                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-3 bg-[#C62828] text-white px-5 py-3 font-bold text-sm border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A]"
                >
                  <PlayCircle className="w-5 h-5" />

                  {program.external_link_label ||
                    'Watch / Explore Programme'}

                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <p className="text-xs mt-3">
                  Opens on an external platform.
                </p>

              </div>
            )}

            <details className="group max-w-3xl" open>

              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 border-b border-[#0A0A0A]/20 py-4">

                <span className={`${headingClass} text-xl md:text-2xl`}>
                  About This Programme
                </span>

                <span className="text-[#C62828] font-bold text-xs whitespace-nowrap">
                  <span className="group-open:hidden">
                    See more +
                  </span>
                  <span className="hidden group-open:inline">
                    See less −
                  </span>
                </span>

              </summary>

              <div className="pt-5 space-y-4 text-sm md:text-base leading-relaxed">

                <p className="whitespace-pre-line">
                  {program.description}
                </p>

                {program.content && (
                  <div className="whitespace-pre-line">
                    {program.content}
                  </div>
                )}

              </div>

            </details>

            {program.objectives && (
              <div className={`${panelClass} p-5`}>

                <h2 className={`${headingClass} text-xl mb-3`}>
                  Programme Objectives
                </h2>

                <p className="text-sm whitespace-pre-line leading-relaxed">
                  {program.objectives}
                </p>

              </div>
            )}

            {(program.impact_summary ||
              Number(program.people_reached) > 0) && (

              <div className={`${panelClass} p-5`}>

                <h2 className={`${headingClass} text-xl mb-3`}>
                  Programme Impact
                </h2>

                {Number(program.people_reached) > 0 && (
                  <div className="mb-3">

                    <div className="text-3xl font-extrabold text-[#00897B]">
                      {Number(program.people_reached).toLocaleString('en-NG')}
                    </div>

                    <p className="text-xs font-bold">
                      People reached
                    </p>

                  </div>
                )}

                {program.impact_summary && (
                  <p className="text-sm leading-relaxed whitespace-pre-line">
                    {program.impact_summary}
                  </p>
                )}

              </div>
            )}

            {tabs.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                {tabs.filter(tab => tab.id !== 'overview').map(tab => {

                  const Icon = tab.icon;

                  return (
                    <button
                      key={tab.id}
                      onClick={() => changeTab(tab.id)}
                      className={`${panelClass} p-4 flex items-center gap-3 text-left hover:border-[#00897B]`}
                    >

                      <Icon className="w-6 h-6 text-[#00897B]" />

                      <div className="flex-1">

                        <h3 className="font-bold text-sm">
                          {tab.label}
                        </h3>

                        <p className="text-xs mt-1">
                          {tab.count} available
                        </p>

                      </div>

                      <ArrowUpRight className="w-4 h-4 text-[#C62828]" />

                    </button>
                  );
                })}

              </div>
            )}

          </section>
        )}

        {/* VIDEOS & LESSONS */}

        {activeTab === 'videos' && (

          <section className="mb-12">

            <div className="mb-6">

              <span className="text-[#00897B] text-xs font-bold uppercase tracking-widest">
                Learn at your own pace
              </span>

              <h2 className={`${headingClass} text-2xl mt-2`}>
                Videos & Lessons
              </h2>

              <p className="text-sm leading-relaxed mt-2">
                Explore recorded conversations, educational videos,
                training sessions and learning experiences.
              </p>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {videos.map((video, index) => (

                <ProgramVideoCard
                  key={video.id}
                  video={video}
                  index={index}
                  fallbackImage={program.hero_image}
                  playing={playingId === video.id}
                  onPlay={() => setPlayingId(video.id)}
                  onClose={() => setPlayingId(null)}
                />

              ))}

            </div>
          </section>
        )}

        {/* LIVE SESSIONS */}

        {activeTab === 'sessions' && (

          <section className="mb-12">

            <h2 className={`${headingClass} text-2xl mb-2`}>
              Programme Sessions
            </h2>

            <p className="text-sm mb-6">
              Join upcoming conversations, workshops and virtual engagements,
              or revisit previous sessions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {sessions.map(session => (

                <article
                  key={session.id}
                  className={`${panelClass} flex flex-col`}
                >

                  {safeUrl(session.image_url) ? (
                    <img
                      src={safeUrl(session.image_url)}
                      alt={session.title}
                      loading="lazy"
                      className="w-full aspect-video object-cover border-b-2 border-[#0A0A0A]"
                    />
                  ) : (
                    <div className="aspect-[16/7] bg-[#00897B]/10 flex items-center justify-center">
                      <CalendarDays className="w-12 h-12 text-[#00897B]" />
                    </div>
                  )}

                  <div className="p-5 flex flex-col flex-1">

                    <div className="flex flex-wrap items-center gap-3 mb-3 text-xs font-bold uppercase text-[#00897B]">

                      <span>{session.status}</span>

                      {session.platform && (
                        <span>{session.platform}</span>
                      )}

                    </div>

                    <h3 className={`${headingClass} text-lg`}>
                      {session.title}
                    </h3>

                    <div className="flex items-start gap-2 mt-3 text-xs font-semibold">

                      <Clock className="w-4 h-4 text-[#00897B] shrink-0" />

                      <div>
                        <p>{formatSessionDate(session.starts_at)}</p>

                        {session.ends_at && (
                          <p className="mt-1">
                            Ends: {formatSessionDate(session.ends_at)}
                          </p>
                        )}
                      </div>

                    </div>

                    {session.description && (
                      <p className="text-sm leading-relaxed mt-3 whitespace-pre-line">
                        {session.description}
                      </p>
                    )}

                    <div className="mt-auto pt-5 flex flex-wrap gap-2">

                      {session.status !== 'completed' &&
                        session.status !== 'cancelled' &&
                        safeUrl(session.registration_url) && (

                        <a
                          href={safeUrl(session.registration_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#00897B] text-white px-4 py-2 text-xs font-bold border-2 border-[#0A0A0A]"
                        >
                          Register
                        </a>
                      )}

                      {session.status !== 'completed' &&
                        session.status !== 'cancelled' &&
                        safeUrl(session.meeting_url) && (

                        <a
                          href={safeUrl(session.meeting_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[#C62828] text-white px-4 py-2 text-xs font-bold border-2 border-[#0A0A0A]"
                        >
                          Join Session
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {safeUrl(session.recording_url) && (
                        <a
                          href={safeUrl(session.recording_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-[#C62828] text-sm font-bold hover:underline"
                        >
                          <PlayCircle className="w-4 h-4" />
                          Watch Recording
                        </a>
                      )}

                    </div>

                  </div>
                </article>

              ))}

            </div>
          </section>
        )}

        {/* EDUCATIONAL RESOURCES */}

        {activeTab === 'resources' && (

          <section className="mb-12">

            <h2 className={`${headingClass} text-2xl mb-2`}>
              Educational Resources
            </h2>

            <p className="text-sm leading-relaxed mb-6">
              Explore learning materials, publications, educational guides,
              documents and useful external resources.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {resources.map(resource => (

                <article
                  key={resource.id}
                  className={`${panelClass} overflow-hidden flex flex-col`}
                >

                  {safeUrl(resource.thumbnail_url) && (
                    <img
                      src={safeUrl(resource.thumbnail_url)}
                      alt={resource.title}
                      loading="lazy"
                      className="w-full aspect-[16/8] object-cover border-b-2 border-[#0A0A0A]"
                    />
                  )}

                  <div className="p-4 flex gap-3 flex-1">

                    <div className="w-10 h-10 shrink-0 flex items-center justify-center bg-[#00897B]/10">

                      <FileText className="w-5 h-5 text-[#00897B]" />

                    </div>

                    <div className="flex-1 flex flex-col">

                      <p className="text-[11px] uppercase font-bold text-[#00897B] mb-1">
                        {resource.resource_type}

                        {resource.file_size &&
                          ` · ${resource.file_size}`}
                      </p>

                      <h3 className={`${headingClass} text-lg`}>
                        {resource.title}
                      </h3>

                      {resource.description && (
                        <p className="text-sm mt-2 leading-relaxed whitespace-pre-line">
                          {resource.description}
                        </p>
                      )}

                      {safeUrl(resource.resource_url) && (
                        <div className="mt-auto pt-4">

                          <a
                            href={safeUrl(resource.resource_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-[#C62828] text-sm font-bold hover:underline"
                          >
                            {resource.resource_type === 'link'
                              ? 'Visit Website'
                              : 'Open Resource'}

                            <ArrowUpRight className="w-4 h-4" />

                          </a>

                        </div>
                      )}

                    </div>

                  </div>
                </article>

              ))}

            </div>
          </section>
        )}

        {/* PROGRAMME GALLERY */}

        {activeTab === 'images' && (

          <section className="mb-12">

            <h2 className={`${headingClass} text-2xl mb-5`}>
              Programme Gallery
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

              {images.map(image => (

                <figure key={image.id} className={panelClass}>

                  <a
                    href={safeUrl(image.image_url) || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                  >

                    <img
                      src={safeUrl(image.image_url) || undefined}
                      alt={image.alt_text || image.caption || program.title}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover"
                    />

                  </a>

                  {image.caption && (
                    <figcaption className="p-3 text-xs leading-relaxed">
                      {image.caption}
                    </figcaption>
                  )}

                </figure>

              ))}

            </div>
          </section>
        )}

        {/* EXISTING INCLUSION STATEMENT */}

        <section className="border-l-4 border-[#00897B] pl-5 py-2 mb-12 max-w-3xl">

          <h2 className={`${headingClass} text-xl md:text-2xl mb-3`}>
            Inclusion means full access—including the digital world.
          </h2>

          <p className="text-sm md:text-base text-[#0A0A0A]/85 leading-relaxed">
            For too long, support for persons with disabilities has stopped at
            basic relief or isolated aid, leaving too many locked out of the
            digital skills, education, and opportunities shaping everyday life.
            True inclusion means participating as equal members of society—not
            on the sidelines. We advocate for the meaningful inclusion of
            persons with disabilities, particularly women and girls, ensuring
            full access to digital awareness, technology, healthcare, and
            community leadership. Everyone deserves the opportunity to learn,
            contribute, and help shape the future.
          </p>

        </section>

        {/* SOCIAL SHARING */}

        <section className="border-t border-b border-[#0A0A0A]/15 py-7 mb-10">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

            <div>

              <h2 className={`${headingClass} text-xl`}>
                Share this Programme
              </h2>

              <p className="text-sm mt-1">
                Help someone discover this initiative.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-2">

              {pageUrl && socials.map(social => (

                <a
                  key={social.name}
                  href={social.href}
                  target={social.name === 'Email' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={`Share on ${social.name}`}
                  title={social.name}
                  style={{ backgroundColor: social.color }}
                  className="w-10 h-10 flex items-center justify-center border-2 border-[#0A0A0A] text-white hover:-translate-y-1 transition-transform"
                >
                  {social.icon}
                </a>

              ))}

              <button
                type="button"
                onClick={copyPageLink}
                disabled={!pageUrl}
                aria-label="Copy programme link"
                title="Copy link"
                className="w-10 h-10 flex items-center justify-center border-2 border-[#0A0A0A] bg-[#FFD23F] text-[#293241] hover:-translate-y-1 transition-transform disabled:opacity-50"
              >

                {copied
                  ? <Check className="w-5 h-5" />
                  : <Copy className="w-5 h-5" />}

              </button>

            </div>
          </div>

          {copied && (
            <p role="status" className="text-sm text-[#00897B] font-semibold mt-4">
              Programme link copied successfully.
            </p>
          )}

          {copyError && (
            <p role="alert" className="text-sm text-[#C62828] mt-4">
              Unable to copy automatically. Please copy the address from your browser.
            </p>
          )}

        </section>

        <Link
          href="/programs"
          className="inline-flex items-center gap-2 font-bold text-[#C62828] hover:underline text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Explore More Programs
        </Link>

      </div>
    </main>
  );
}
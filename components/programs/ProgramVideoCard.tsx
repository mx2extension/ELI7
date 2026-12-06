'use client';

import { useState } from 'react';
import {
  PlayCircle,
  Play,
  ArrowUpRight,
  X,
  FileText,
} from 'lucide-react';

import type { ProgramVideo } from '@/types/programs';
import { getVideoMedia, safeUrl } from '@/lib/program-media';

interface Props {
  video: ProgramVideo;
  index?: number;
  fallbackImage?: string | null;
  playing: boolean;
  onPlay: () => void;
  onClose: () => void;
}

export default function ProgramVideoCard({
  video,
  index = 0,
  fallbackImage,
  playing,
  onPlay,
  onClose,
}: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  const media = getVideoMedia(video.video_url);

  const thumbnail =
    safeUrl(video.thumbnail_url) ||
    media.thumbnail ||
    safeUrl(fallbackImage);

  const canEmbed =
    media.type !== 'external' && !!media.embedUrl;

  return (
    <article className="flex flex-col border-2 border-[#0A0A0A] bg-[#F4F1EA]/85 backdrop-blur-sm">

      <div className="relative bg-[#293241]">

        {playing && canEmbed ? (
          <div className="relative">

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="absolute top-2 right-2 z-10 bg-black text-white p-2"
            >
              <X className="w-4 h-4" />
            </button>

            {media.type === 'video' ? (
              <video
                src={media.embedUrl!}
                controls
                autoPlay
                playsInline
                preload="metadata"
                crossOrigin={
                  safeUrl(video.captions_url)
                    ? 'anonymous'
                    : undefined
                }
                poster={thumbnail || undefined}
                className="w-full aspect-video bg-black"
              >
                {safeUrl(video.captions_url) && (
                  <track
                    kind="captions"
                    src={safeUrl(video.captions_url)}
                    srcLang="en"
                    label="English"
                  />
                )}
              </video>
            ) : (
              <iframe
                src={media.embedUrl!}
                title={video.title}
                className={`w-full border-0 bg-black ${
                  media.vertical
                    ? 'aspect-[9/16] max-h-[580px]'
                    : 'aspect-video'
                }`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={!media.originalUrl}
            onClick={() => {
              if (canEmbed) {
                onPlay();
              } else if (media.originalUrl) {
                window.open(
                  media.originalUrl,
                  '_blank',
                  'noopener,noreferrer'
                );
              }
            }}
            aria-label={`Watch ${video.title}`}
            className="group relative block w-full aspect-video overflow-hidden"
          >
            {thumbnail && !imageFailed ? (
              <img
                src={thumbnail}
                alt={`Cover for ${video.title}`}
                loading="lazy"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#293241] to-[#00897B] flex flex-col items-center justify-center px-6 text-white">
                <span className="text-[10px] tracking-widest uppercase font-bold mb-3">
                  ELI7 Foundation
                </span>
                <span className="text-lg font-bold text-center">
                  {video.title}
                </span>
              </div>
            )}

            <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-[#C62828] border-2 border-white flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 fill-current ml-1" />
              </span>
            </div>

            {video.duration && (
              <span className="absolute bottom-3 right-3 bg-black/90 text-white text-xs font-bold px-2 py-1">
                {video.duration}
              </span>
            )}
          </button>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#00897B] mb-2">
          <span>
            Lesson {String(index + 1).padStart(2, '0')}
          </span>
          <span>·</span>
          <span>{media.platform}</span>
        </div>

        <h3 className="text-lg font-bold font-['Bricolage_Grotesque'] leading-snug text-[#293241]">
          {video.title}
        </h3>

        {video.description && (
          <p className="mt-2 text-sm leading-relaxed text-[#293241]/85 whitespace-pre-line">
            {video.description}
          </p>
        )}

        {video.transcript && (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-bold text-[#00897B]">
              <FileText className="w-4 h-4 inline mr-2" />
              Read transcript
            </summary>

            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">
              {video.transcript}
            </p>
          </details>
        )}

        <div className="mt-auto pt-4">

          {!playing && canEmbed && (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#C62828] hover:underline"
            >
              <PlayCircle className="w-4 h-4" />
              Watch Lesson
            </button>
          )}

          {media.originalUrl && (
            <a
              href={media.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-semibold text-[#293241] hover:underline mt-2"
            >
              {canEmbed
                ? 'Watch on original platform'
                : 'Open Video'}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}

        </div>
      </div>
    </article>
  );
}
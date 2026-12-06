export interface VideoMedia {
  type: 'iframe' | 'video' | 'external';
  platform: string;
  embedUrl: string | null;
  thumbnail: string | null;
  originalUrl: string;
  vertical?: boolean;
}

export function safeUrl(value?: string | null): string {
  if (!value) return '';

  try {
    const url = new URL(value.trim());

    if (!['https:', 'http:'].includes(url.protocol)) {
      return '';
    }

    return url.href;
  } catch {
    return '';
  }
}

export function getVideoMedia(value: string): VideoMedia {
  const originalUrl = safeUrl(value);

  const fallback: VideoMedia = {
    type: 'external',
    platform: 'External platform',
    embedUrl: null,
    thumbnail: null,
    originalUrl,
  };

  if (!originalUrl) return fallback;

  const url = new URL(originalUrl);
  const host = url.hostname.replace(/^www\./, '');
  const parts = url.pathname.split('/').filter(Boolean);

  // YOUTUBE

  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtu.be' ||
    host === 'youtube-nocookie.com'
  ) {
    let id = '';

    if (host === 'youtu.be') {
      id = parts[0] || '';
    } else if (
      ['shorts', 'embed', 'live'].includes(parts[0])
    ) {
      id = parts[1] || '';
    } else {
      id = url.searchParams.get('v') || '';
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
      return {
        type: 'iframe',
        platform: 'YouTube',
        embedUrl:
          `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
        thumbnail:
          `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        originalUrl,
        vertical: parts[0] === 'shorts',
      };
    }

    return { ...fallback, platform: 'YouTube' };
  }

  // VIMEO

  if (
    host === 'vimeo.com' ||
    host === 'player.vimeo.com'
  ) {
    const id = parts.find(part => /^\d+$/.test(part));

    if (id) {
      const embed = new URL(
        `https://player.vimeo.com/video/${id}`
      );

      const hash =
        url.searchParams.get('h') ||
        (parts[0] === id ? parts[1] : '');

      if (hash && /^[a-zA-Z0-9]+$/.test(hash)) {
        embed.searchParams.set('h', hash);
      }

      embed.searchParams.set('autoplay', '1');

      return {
        type: 'iframe',
        platform: 'Vimeo',
        embedUrl: embed.href,
        thumbnail: null,
        originalUrl,
      };
    }
  }

  // DIRECT VIDEO FILES

  if (/\.(mp4|webm|ogg|m4v)$/i.test(url.pathname)) {
    return {
      type: 'video',
      platform: host === 'res.cloudinary.com'
        ? 'Cloudinary'
        : 'Video',
      embedUrl: originalUrl,
      thumbnail: null,
      originalUrl,
    };
  }

  // FACEBOOK

  if (
    host === 'facebook.com' ||
    host === 'm.facebook.com'
  ) {
    return {
      type: 'iframe',
      platform: 'Facebook',
      embedUrl:
        `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(originalUrl)}&show_text=false`,
      thumbnail: null,
      originalUrl,
    };
  }

  // INSTAGRAM

  if (
    host === 'instagram.com' &&
    ['p', 'reel', 'tv'].includes(parts[0]) &&
    /^[a-zA-Z0-9_-]+$/.test(parts[1] || '')
  ) {
    return {
      type: 'iframe',
      platform: 'Instagram',
      embedUrl:
        `https://www.instagram.com/${parts[0]}/${parts[1]}/embed/`,
      thumbnail: null,
      originalUrl,
      vertical: true,
    };
  }

  // TIKTOK

  if (host === 'tiktok.com') {
    const index = parts.indexOf('video');
    const id = index >= 0 ? parts[index + 1] : '';

    if (/^\d+$/.test(id || '')) {
      return {
        type: 'iframe',
        platform: 'TikTok',
        embedUrl: `https://www.tiktok.com/player/v1/${id}`,
        thumbnail: null,
        originalUrl,
        vertical: true,
      };
    }
  }

  // X SPACES AND OTHER EXTERNAL CONTENT

  if (host === 'x.com' || host === 'twitter.com') {
    return {
      ...fallback,
      platform: 'X',
    };
  }

  return fallback;
}
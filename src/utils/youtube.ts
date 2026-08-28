/**
 * Extract YouTube playlist ID from various URL formats
 * Examples:
 * - https://www.youtube.com/playlist?list=PLxxxxxx
 * - https://youtube.com/playlist?list=PLxxxxxx
 * - https://m.youtube.com/playlist?list=PLxxxxxx
 * - PLxxxxxx (just the ID)
 */
export const extractPlaylistId = (url: string): string | null => {
  if (!url) return null;

  // If it's already just an ID (starts with PL, LL, UU, etc.)
  if (/^[A-Za-z0-9_-]{34}$/.test(url.trim())) {
    return url.trim();
  }

  try {
    const urlObj = new URL(url);
    const listParam = urlObj.searchParams.get('list');
    if (listParam) {
      return listParam;
    }
    return null;
  } catch {
    // Not a valid URL, might be just the ID
    const trimmed = url.trim();
    if (/^[A-Za-z0-9_-]{34}$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }
};

/**
 * Extract YouTube video ID from various URL formats
 * Examples:
 * - https://www.youtube.com/watch?v=dQw4w9WgXcQ
 * - https://youtu.be/dQw4w9WgXcQ
 * - https://youtube.com/shorts/dQw4w9WgXcQ
 * - https://m.youtube.com/watch?v=dQw4w9WgXcQ
 * - dQw4w9WgXcQ (just the ID)
 */
export const extractVideoId = (url: string): string | null => {
  if (!url) return null;

  // If it's already just an ID (11 characters)
  if (/^[A-Za-z0-9_-]{11}$/.test(url.trim())) {
    return url.trim();
  }

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;

    // youtube.com or www.youtube.com or m.youtube.com
    if (hostname.includes('youtube.com')) {
      // Standard watch URL
      const vParam = urlObj.searchParams.get('v');
      if (vParam) return vParam;

      // Shorts URL: /shorts/VIDEO_ID
      const pathParts = urlObj.pathname.split('/');
      if (pathParts.includes('shorts') && pathParts.length > pathParts.indexOf('shorts') + 1) {
        return pathParts[pathParts.indexOf('shorts') + 1];
      }

      // Embed URL: /embed/VIDEO_ID
      if (pathParts.includes('embed') && pathParts.length > pathParts.indexOf('embed') + 1) {
        return pathParts[pathParts.indexOf('embed') + 1];
      }
    }

    // youtu.be/VIDEO_ID
    if (hostname === 'youtu.be') {
      const pathParts = urlObj.pathname.split('/').filter(Boolean);
      if (pathParts.length > 0) {
        return pathParts[0];
      }
    }

    return null;
  } catch {
    // Not a valid URL, might be just the ID
    const trimmed = url.trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }
};

/**
 * Get YouTube thumbnail URL for a video
 */
export const getVideoThumbnail = (videoId: string, quality: 'default' | 'mq' | 'hq' | 'sd' | 'maxres' = 'hq'): string => {
  const qualityMap = {
    default: 'default.jpg',
    mq: 'mqdefault.jpg',
    hq: 'hqdefault.jpg',
    sd: 'sddefault.jpg',
    maxres: 'maxresdefault.jpg',
  };
  return `https://img.youtube.com/vi/${videoId}/${qualityMap[quality]}`;
};

/**
 * Get YouTube thumbnail URL for a playlist (uses first video's thumbnail)
 * Note: Playlist thumbnails aren't directly available, so we'd need to fetch playlist items
 */
export const getPlaylistThumbnail = (playlistId: string): string => {
  // This returns a generic placeholder - in real app, fetch first video from playlist
  return `https://img.youtube.com/vi/${playlistId}/hqdefault.jpg`;
};

/**
 * Format duration from seconds to MM:SS or HH:MM:SS
 */
export const formatDuration = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Parse ISO 8601 duration (PT4M13S) to seconds
 */
export const parseISO8601Duration = (duration: string): number => {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  return hours * 3600 + minutes * 60 + seconds;
};

/**
 * Build YouTube watch URL from video ID
 */
export const buildVideoUrl = (videoId: string): string => {
  return `https://www.youtube.com/watch?v=${videoId}`;
};

/**
 * Build YouTube playlist URL from playlist ID
 */
export const buildPlaylistUrl = (playlistId: string): string => {
  return `https://www.youtube.com/playlist?list=${playlistId}`;
};

/**
 * Build YouTube embed URL from video ID
 */
export const buildEmbedUrl = (videoId: string): string => {
  return `https://www.youtube.com/embed/${videoId}`;
};
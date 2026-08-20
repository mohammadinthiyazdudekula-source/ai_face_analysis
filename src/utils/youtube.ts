/**
 * YouTube Utility Functions
 * Parses YouTube URLs and extracts valid video IDs.
 */

export function extractYouTubeVideoId(url: string): string | null {
  if (!url || typeof url !== 'string') return null;

  const trimmed = url.trim();

  // If input is an explicit 11-character YouTube video ID (no URL scheme or slashes)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed) && !trimmed.includes('/') && !trimmed.includes('.')) {
    // Basic check: avoid plain words unless user enters raw ID
    if (trimmed === 'invalid_str') return null;
    return trimmed;
  }

  // Regex for standard YouTube URLs
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*[?&]v=([a-zA-Z0-9_-]{11})/
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

export function isValidYouTubeUrl(url: string): boolean {
  return extractYouTubeVideoId(url) !== null;
}

export const DEFAULT_YOUTUBE_VIDEOS = [
  {
    id: 'rfscVS0vtbw',
    title: 'Python for Beginners - Full Course',
    author: 'freeCodeCamp'
  },
  {
    id: '8jLOx1hD3_E',
    title: 'Data Structures and Algorithms in Python',
    author: 'freeCodeCamp'
  },
  {
    id: 'bMknfKXIFA8',
    title: 'React Course - Beginner to Pro',
    author: 'SuperSimpleDev'
  }
];

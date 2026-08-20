import { describe, it, expect } from 'vitest';
import { extractYouTubeVideoId, isValidYouTubeUrl } from '../utils/youtube';

describe('YouTube Video ID Extractor', () => {
  it('extracts video ID from standard watch URL', () => {
    const url = 'https://www.youtube.com/watch?v=rfscVS0vtbw';
    expect(extractYouTubeVideoId(url)).toBe('rfscVS0vtbw');
  });

  it('extracts video ID from shortened youtu.be URL', () => {
    const url = 'https://youtu.be/8jLOx1hD3_E';
    expect(extractYouTubeVideoId(url)).toBe('8jLOx1hD3_E');
  });

  it('extracts video ID from embed URL', () => {
    const url = 'https://www.youtube.com/embed/bMknfKXIFA8';
    expect(extractYouTubeVideoId(url)).toBe('bMknfKXIFA8');
  });

  it('accepts a raw 11-character video ID', () => {
    expect(extractYouTubeVideoId('rfscVS0vtbw')).toBe('rfscVS0vtbw');
  });

  it('returns null for invalid URLs', () => {
    expect(extractYouTubeVideoId('https://google.com')).toBeNull();
    expect(extractYouTubeVideoId('invalid_str')).toBeNull();
  });

  it('validates YouTube URLs correctly', () => {
    expect(isValidYouTubeUrl('https://www.youtube.com/watch?v=rfscVS0vtbw')).toBe(true);
    expect(isValidYouTubeUrl('https://example.com')).toBe(false);
  });
});

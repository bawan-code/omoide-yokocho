import { baseMimeType, formatDuration, mediaTypeOf, recorderMimeType } from './media';

describe('media helpers', () => {
  it('detects the media type from the MIME type', () => {
    expect(mediaTypeOf('image/jpeg')).toBe('image');
    expect(mediaTypeOf('video/webm;codecs=vp9,opus')).toBe('video');
    expect(mediaTypeOf('audio/mp4')).toBe('audio');
    expect(mediaTypeOf('text/plain')).toBeNull();
  });

  it('removes MIME parameters', () => {
    expect(baseMimeType('audio/webm;codecs=opus')).toBe('audio/webm');
    expect(baseMimeType('image/png')).toBe('image/png');
  });

  it('picks the first supported recording format', () => {
    expect(recorderMimeType('audio', (type) => type === 'audio/mp4')).toBe('audio/mp4');
    expect(recorderMimeType('video', (type) => type.startsWith('video/webm'))).toBe('video/webm;codecs=vp9,opus');
    expect(recorderMimeType('video', () => false)).toBeUndefined();
  });

  it('formats durations', () => {
    expect(formatDuration(7.8)).toBe('0:07');
    expect(formatDuration(75)).toBe('1:15');
  });
});

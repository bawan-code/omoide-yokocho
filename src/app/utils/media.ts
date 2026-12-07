import type { MediaType } from '../models/note.model';

/** Videos are kept short so uploads stay small (about 5 MB). */
export const MAX_VIDEO_SECONDS = 15;
/** Voice messages may be a bit longer. */
export const MAX_AUDIO_SECONDS = 60;

/** Media type of a file from its MIME type, e.g. "video/webm;codecs=vp9" → "video". */
export function mediaTypeOf(mimeType: string): MediaType | null {
  const kind = mimeType.split('/')[0];
  if (kind === 'image') return 'image';
  if (kind === 'video') return 'video';
  if (kind === 'audio') return 'audio';
  return null;
}

/** MIME type without parameters, e.g. "audio/webm;codecs=opus" → "audio/webm". */
export function baseMimeType(mimeType: string): string {
  return mimeType.split(';')[0].trim();
}

const RECORDER_TYPES: Record<'video' | 'audio', string[]> = {
  video: ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'],
  audio: ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'],
};

/**
 * First recording format the browser supports (Chrome/Android: WebM, Safari: MP4).
 * Returns `undefined` to let the browser choose.
 */
export function recorderMimeType(kind: 'video' | 'audio', isSupported: (type: string) => boolean): string | undefined {
  return RECORDER_TYPES[kind].find((type) => isSupported(type));
}

/** Seconds as "0:07". */
export function formatDuration(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

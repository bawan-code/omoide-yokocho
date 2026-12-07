import type { ElementRef, OnDestroy } from '@angular/core';
import { Component, computed, effect, inject, model, signal, viewChild } from '@angular/core';
import { IonButton, IonIcon, IonLabel, IonSegment, IonSegmentButton, IonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, imagesOutline, micOutline, stop, trashOutline, videocamOutline } from 'ionicons/icons';

import type { MediaType } from '../../models/note.model';
import { isCancelled, MediaService } from '../../services/media.service';
import { errorMessage } from '../../utils/error-message';
import {
  baseMimeType,
  formatDuration,
  MAX_AUDIO_SECONDS,
  MAX_VIDEO_SECONDS,
  recorderMimeType,
} from '../../utils/media';

/** Largest file the storage bucket accepts (free Supabase plan). */
const MAX_FILE_BYTES = 50 * 1024 * 1024;

/** The medium of a note while it is being edited. */
export type MediaDraft =
  | { kind: 'none' }
  /** Already uploaded, unchanged. */
  | { kind: 'existing'; url: string; type: MediaType }
  /** Newly recorded or chosen, not uploaded yet. */
  | { kind: 'new'; blob: Blob; type: MediaType; previewUrl: string };

/**
 * Adds one photo, video or voice message to a note.
 * Photos come from the camera or gallery (Capacitor Camera); video and audio are recorded
 * in the app with the MediaRecorder web API, so the time limit works the same everywhere.
 */
@Component({
  selector: 'app-media-capture',
  templateUrl: 'media-capture.component.html',
  styleUrls: ['media-capture.component.scss'],
  imports: [IonSegment, IonSegmentButton, IonLabel, IonButton, IonIcon, IonText],
})
export class MediaCaptureComponent implements OnDestroy {
  /** Two-way bound: `[(draft)]`. */
  readonly draft = model.required<MediaDraft>();

  private readonly media = inject(MediaService);

  protected readonly selectedType = signal<MediaType>('image');
  protected readonly recording = signal(false);
  protected readonly elapsed = signal(0);
  protected readonly error = signal<string | null>(null);
  protected readonly stream = signal<MediaStream | null>(null);
  protected readonly maxSeconds = computed(() =>
    this.selectedType() === 'video' ? MAX_VIDEO_SECONDS : MAX_AUDIO_SECONDS,
  );
  protected readonly timerLabel = computed(
    () => `${formatDuration(this.elapsed())} / ${formatDuration(this.maxSeconds())}`,
  );
  /** URL to show the current medium (uploaded or local preview). */
  protected readonly previewUrl = computed(() => {
    const draft = this.draft();
    return draft.kind === 'existing' ? draft.url : draft.kind === 'new' ? draft.previewUrl : null;
  });
  protected readonly previewType = computed(() => {
    const draft = this.draft();
    return draft.kind === 'none' ? null : draft.type;
  });

  private readonly liveVideo = viewChild<ElementRef<HTMLVideoElement>>('liveVideo');
  private recorder: MediaRecorder | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    addIcons({ cameraOutline, imagesOutline, micOutline, stop, trashOutline, videocamOutline });
    // Show the camera picture while recording a video
    effect(() => {
      const video = this.liveVideo()?.nativeElement;
      if (video) video.srcObject = this.stream();
    });
  }

  selectType(value: unknown): void {
    if (value === 'image' || value === 'video' || value === 'audio') this.selectedType.set(value);
    this.error.set(null);
  }

  async addPhoto(source: 'camera' | 'gallery'): Promise<void> {
    this.error.set(null);
    try {
      const blob = source === 'camera' ? await this.media.takePhoto() : await this.media.choosePhoto();
      this.setNew(blob, 'image');
    } catch (error) {
      if (!isCancelled(error)) this.error.set(`Foto nicht verfügbar: ${errorMessage(error)}`);
    }
  }

  async startRecording(): Promise<void> {
    const kind = this.selectedType();
    if (kind === 'image' || this.recording()) return;
    this.error.set(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      this.error.set('Aufnehmen wird auf diesem Gerät nicht unterstützt.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        kind === 'video'
          ? { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true }
          : { audio: true },
      );
      const mimeType = recorderMimeType(kind, (type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: kind === 'video' ? 2_000_000 : undefined,
        audioBitsPerSecond: 96_000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        const type = baseMimeType(recorder.mimeType || mimeType || `${kind}/webm`);
        this.stopStream();
        const blob = new Blob(chunks, { type });
        if (blob.size > 0) this.setNew(blob, kind);
      };

      this.recorder = recorder;
      this.stream.set(stream);
      this.recording.set(true);
      this.elapsed.set(0);
      const startedAt = Date.now();
      this.timer = setInterval(() => {
        this.elapsed.set((Date.now() - startedAt) / 1000);
        if (this.elapsed() >= this.maxSeconds()) this.stopRecording();
      }, 200);
      recorder.start(1000);
    } catch (error) {
      this.stopStream();
      this.error.set(this.describeError(error));
    }
  }

  stopRecording(): void {
    if (this.recorder?.state === 'recording') this.recorder.stop();
  }

  remove(): void {
    this.revokePreview();
    this.draft.set({ kind: 'none' });
  }

  ngOnDestroy(): void {
    if (this.recorder?.state === 'recording') {
      this.recorder.onstop = null;
      this.recorder.stop();
    }
    this.stopStream();
    this.revokePreview();
  }

  private setNew(blob: Blob, type: MediaType): void {
    if (blob.size > MAX_FILE_BYTES) {
      this.error.set('Die Datei ist zu gross (max. 50 MB).');
      return;
    }
    this.revokePreview();
    this.draft.set({ kind: 'new', blob, type, previewUrl: URL.createObjectURL(blob) });
  }

  private stopStream(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.stream()
      ?.getTracks()
      .forEach((track) => track.stop());
    this.stream.set(null);
    this.recording.set(false);
    this.recorder = null;
  }

  private revokePreview(): void {
    const draft = this.draft();
    if (draft.kind === 'new') URL.revokeObjectURL(draft.previewUrl);
  }

  private describeError(error: unknown): string {
    const name = error instanceof DOMException ? error.name : '';
    if (name === 'NotAllowedError') return 'Zugriff auf Kamera bzw. Mikrofon wurde nicht erlaubt.';
    if (name === 'NotFoundError') return 'Keine Kamera bzw. kein Mikrofon gefunden.';
    return `Aufnahme nicht möglich: ${errorMessage(error)}`;
  }
}

import { Injectable } from '@angular/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import type { MediaResult } from '@capacitor/camera';

/** Photos are scaled down so uploads stay small. */
const PHOTO_OPTIONS = {
  quality: 80,
  targetWidth: 1600,
  targetHeight: 1600,
  correctOrientation: true,
  webUseInput: true,
};

/** Photos from the camera or the gallery (Capacitor Camera). */
@Injectable({ providedIn: 'root' })
export class MediaService {
  /** Opens the camera and returns the photo. */
  async takePhoto(): Promise<Blob> {
    return this.toBlob(await Camera.takePhoto(PHOTO_OPTIONS));
  }

  /** Lets the user pick one photo from the gallery. */
  async choosePhoto(): Promise<Blob> {
    const { results } = await Camera.chooseFromGallery({
      ...PHOTO_OPTIONS,
      mediaType: MediaTypeSelection.Photo,
      limit: 1,
    });
    if (!results[0]) throw new Error('Kein Foto ausgewählt');
    return this.toBlob(results[0]);
  }

  /** The plugin returns a local URL; load the file behind it. */
  private async toBlob(result: MediaResult): Promise<Blob> {
    const source = result.webPath ?? result.uri;
    if (!source) throw new Error('Das Foto konnte nicht gelesen werden');
    const response = await fetch(source);
    return response.blob();
  }
}

/** The user closed the camera or the picker without choosing anything. */
export function isCancelled(error: unknown): boolean {
  return /cancel/i.test(error instanceof Error ? error.message : String(error));
}

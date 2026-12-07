import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';

export interface GeoPosition {
  latitude: number;
  longitude: number;
  /** Accuracy radius in metres. */
  accuracy: number;
}

/** Access to the device location (Capacitor Geolocation). */
@Injectable({ providedIn: 'root' })
export class LocationService {
  /** Gets the current position once, with high accuracy (GPS). */
  async getCurrentPosition(): Promise<GeoPosition> {
    const { coords } = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
    return { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy };
  }
}

import { Application, Dialogs, ApplicationSettings } from '@nativescript/core';
import { getCurrentActivity } from '@nativescript/core/utils/android';

declare const android: any;
declare const global: any;
declare const java: any;

export interface LocationResult {
  coordinates: string;
  timestamp: string;
}

export class LocationService {
  private static instance: LocationService;
  private readonly PERMISSION_KEY = 'locationPermissionRequested';
  private _activeListener: any = null;

  private constructor() {}

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  private formatCoordinate(value: number, isLat: boolean): string {
    const absValue = Math.abs(value);
    const degrees = Math.floor(absValue);
    const minutesFloat = (absValue - degrees) * 60;
    const minutes = Math.floor(minutesFloat);
    const secondsFloat = (minutesFloat - minutes) * 60;
    const seconds = Math.floor(secondsFloat);
    const dd = String(degrees).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    const dir = isLat ? (value >= 0 ? 'N' : 'S') : (value >= 0 ? 'E' : 'W');
    return `${dd}°${mm}'${ss}" ${dir}`;
  }

  private formatTimestamp(): string {
    const now = new Date();
    const y = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const h = String(now.getHours()).padStart(2, '0');
    const mi = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    return `${y}-${mo}-${d} ${h}:${mi}:${s}`;
  }

  async requestPermission(): Promise<boolean> {
    if (!global.android) return false;

    try {
      const activity = getCurrentActivity();
      if (!activity) return false;

      const PERMISSIONS = android.Manifest;
      const hasFine = activity.checkSelfPermission(PERMISSIONS.permission.ACCESS_FINE_LOCATION);
      const hasCoarse = activity.checkSelfPermission(PERMISSIONS.permission.ACCESS_COARSE_LOCATION);
      const GRANTED = android.content.pm.PackageManager.PERMISSION_GRANTED;

      if (hasFine === GRANTED || hasCoarse === GRANTED) {
        return true;
      }

      const permissions = [
        PERMISSIONS.permission.ACCESS_FINE_LOCATION,
        PERMISSIONS.permission.ACCESS_COARSE_LOCATION
      ];

      return new Promise<boolean>((resolve) => {
        const permissionArray = java.lang.reflect.Array.newInstance(
          java.lang.String.class, 2
        );
        permissionArray[0] = PERMISSIONS.permission.ACCESS_FINE_LOCATION;
        permissionArray[1] = PERMISSIONS.permission.ACCESS_COARSE_LOCATION;

        const REQUEST_CODE = 2001;

        const handler = (args: any) => {
          if (args.requestCode !== REQUEST_CODE) return;
          Application.off(Application.android.activityRequestPermissionsEvent, handler);
          const granted = args.grantResults.some((r: number) => r === GRANTED);
          resolve(granted);
        };

        Application.android.on(Application.android.activityRequestPermissionsEvent, handler);

        activity.requestPermissions(permissionArray, REQUEST_CODE);
      });
    } catch (e) {
      console.error('LocationService: permission error:', e);
      return false;
    }
  }

  async getCurrentLocation(): Promise<LocationResult> {
    if (!global.android) {
      throw new Error('Location not available on this platform');
    }

    const granted = await this.requestPermission();
    if (!granted) {
      throw new Error('Location permission denied');
    }

    // Re-fetch the activity after the permission dialog, because the activity
    // may have been paused/resumed (or recreated) while the dialog was showing.
    // Using a stale activity reference from before the dialog causes a crash.
    let activity = getCurrentActivity();
    if (!activity) {
      await new Promise<void>((resolve) => {
        let elapsed = 0;
        const wait = () => {
          const a = getCurrentActivity();
          if (a) {
            resolve();
          } else if (elapsed >= 2000) {
            resolve();
          } else {
            elapsed += 50;
            setTimeout(wait, 50);
          }
        };
        wait();
      });
      activity = getCurrentActivity();
    }
    if (!activity) {
      throw new Error('Activity not available');
    }

    const locationManager = activity.getSystemService(
      android.content.Context.LOCATION_SERVICE
    ) as android.location.LocationManager;

    const providers = locationManager.getProviders(true);
    let bestLocation: android.location.Location = null;

    const providersArray = providers.toArray();
    for (let i = 0; i < providersArray.length; i++) {
      const provider = providersArray[i].toString();
      try {
        const loc = locationManager.getLastKnownLocation(provider);
        if (loc) {
          if (!bestLocation || loc.getAccuracy() < bestLocation.getAccuracy()) {
            bestLocation = loc;
          }
        }
      } catch (e) {
        // provider may not be available
      }
    }

    if (bestLocation) {
      // Check freshness - reject locations older than 5 minutes
      const locationTime = bestLocation.getTime();
      const now = Date.now();
      const ageMs = now - locationTime;
      if (ageMs > 300000) {
        // Try to request a fresh location
        bestLocation = await this.requestFreshLocation(locationManager);
      }
    } else {
      bestLocation = await this.requestFreshLocation(locationManager);
    }

    if (!bestLocation) {
      throw new Error('Unable to get current location. Make sure GPS is enabled.');
    }

    const lat = bestLocation.getLatitude();
    const lon = bestLocation.getLongitude();
    const coordinates = `${this.formatCoordinate(lat, true)} ${this.formatCoordinate(lon, false)}`;

    return {
      coordinates,
      timestamp: this.formatTimestamp()
    };
  }

  private requestFreshLocation(locationManager: android.location.LocationManager): Promise<android.location.Location> {
    return new Promise((resolve) => {
      let resolved = false;

      const finish = (loc: android.location.Location) => {
        if (resolved) return;
        resolved = true;
        try {
          locationManager.removeUpdates(this._activeListener);
        } catch (e) {
          // ignore
        }
        this._activeListener = null;
        resolve(loc);
      };

      const LocationListener = android.location.LocationListener;
      const listener = new LocationListener({
        onLocationChanged: (location: android.location.Location) => {
          finish(location);
        },
        onStatusChanged: () => {},
        onProviderEnabled: () => {},
        onProviderDisabled: () => {
          if (!resolved) {
            resolved = true;
            try {
              locationManager.removeUpdates(this._activeListener);
            } catch (e) {
              // ignore
            }
            this._activeListener = null;
            resolve(null);
          }
        }
      });

      // Store on the instance so NativeScript's JS runtime does not
      // garbage-collect the Java proxy before Java calls back into it.
      // A GC'd proxy causes a native SIGSEGV on the first location request.
      this._activeListener = listener;

      const criteria = new android.location.Criteria();
      criteria.setAccuracy(android.location.Criteria.ACCURACY_FINE);
      criteria.setPowerRequirement(android.location.Criteria.POWER_LOW);

      let provider = locationManager.getBestProvider(criteria, true);
      if (!provider) {
        if (locationManager.isProviderEnabled('gps')) provider = 'gps';
        else if (locationManager.isProviderEnabled('network')) provider = 'network';
        else if (locationManager.isProviderEnabled('passive')) provider = 'passive';
      }

      if (!provider) {
        this._activeListener = null;
        resolve(null);
        return;
      }

      try {
        locationManager.requestLocationUpdates(provider, 0, 0, listener);
      } catch (e) {
        // SecurityException or IllegalArgumentException
        this._activeListener = null;
        resolve(null);
        return;
      }

      // Timeout after 15 seconds
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          try {
            locationManager.removeUpdates(this._activeListener);
          } catch (e) {
            // ignore
          }
          this._activeListener = null;
          resolve(null);
        }
      }, 15000);
    });
  }
}

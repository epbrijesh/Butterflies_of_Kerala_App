import { Application, Frame } from '@nativescript/core';
import { getCurrentActivity } from '@nativescript/core/utils/android';

declare const android: any;
declare const global: any;

export class BackNavigationService {
  private static _instance: BackNavigationService;
  private _registered: boolean = false;
  private _callback: any = null;
  private _activity: any = null;

  static getInstance(): BackNavigationService {
    if (!BackNavigationService._instance) {
      BackNavigationService._instance = new BackNavigationService();
    }
    return BackNavigationService._instance;
  }

  static setup(): void {
    if (!global.android) return;
    const instance = BackNavigationService.getInstance();

    Application.android.on(Application.android.activityCreatedEvent, (args: any) => {
      instance.registerCallback(args.activity);
    });

    Application.android.on(Application.android.activityResumedEvent, (args: any) => {
      instance.registerCallback(args.activity);
    });

    Application.android.on(Application.android.activityPausedEvent, () => {
      instance.unregisterCallback();
    });
  }

  private registerCallback(activity: any): void {
    if (!activity) return;

    try {
      const dispatcher = activity.getOnBackInvokedDispatcher();
      if (!dispatcher) return;

      this.unregisterCallback();

      const OnBackInvokedCallback = android.window.OnBackInvokedCallback;
      if (!OnBackInvokedCallback) return;

      this._callback = new OnBackInvokedCallback({
        onBackInvoked: () => {
          try {
            const frame = Frame.topmost();
            if (frame && frame.canGoBack()) {
              frame.goBack();
            } else {
              activity.finish();
            }
          } catch (e) {
            try {
              activity.finish();
            } catch (e2) {
              // ignore
            }
          }
        },
      });

      this._activity = activity;
      const PRIORITY_DEFAULT = android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT;
      dispatcher.registerOnBackInvokedCallback(PRIORITY_DEFAULT, this._callback);
      this._registered = true;
    } catch (e) {
      // OnBackInvokedDispatcher not available on this API level
    }
  }

  private unregisterCallback(): void {
    if (!this._registered || !this._callback || !this._activity) return;

    try {
      const dispatcher = this._activity.getOnBackInvokedDispatcher();
      if (dispatcher) {
        dispatcher.unregisterOnBackInvokedCallback(this._callback);
      }
    } catch (e) {
      // ignore
    }

    this._registered = false;
    this._callback = null;
    this._activity = null;
  }
}

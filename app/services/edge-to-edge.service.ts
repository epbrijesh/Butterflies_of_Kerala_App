import { Application, Utils, Frame } from '@nativescript/core';
import { getCurrentActivity } from '@nativescript/core/utils/android';

declare const androidx: any;
declare const java: any;
declare const android: any;
declare const global: any;
declare const Java: any;

export class EdgeToEdgeHelper {
  private static _instance: EdgeToEdgeHelper;
  private _enabled: boolean = false;
  private _systemBarInsetTop: number = 0;
  private _systemBarInsetBottom: number = 0;

  static getInstance(): EdgeToEdgeHelper {
    if (!EdgeToEdgeHelper._instance) {
      EdgeToEdgeHelper._instance = new EdgeToEdgeHelper();
    }
    return EdgeToEdgeHelper._instance;
  }

  static enable(): void {
    EdgeToEdgeHelper.getInstance().enableEdgeToEdge();
  }

  static getSystemBarInsetTop(): number {
    return EdgeToEdgeHelper.getInstance()._systemBarInsetTop;
  }

  static getSystemBarInsetBottom(): number {
    return EdgeToEdgeHelper.getInstance()._systemBarInsetBottom;
  }

  enableEdgeToEdge(): void {
    if (this._enabled) return;

    if (!global.android) {
      this._enabled = true;
      return;
    }

    try {
      const activity = getCurrentActivity();
      if (!activity) {
        Application.on(Application.launchEvent, () => {
          this._applyEdgeToEdge();
        });
        return;
      }
      this._applyEdgeToEdge();
    } catch (e) {
      console.error('EdgeToEdgeHelper: Failed to enable edge-to-edge:', e);
    }
  }

  private _applyEdgeToEdge(): void {
    if (this._enabled) return;
    this._enabled = true;

    if (!global.android) return;

    try {
      const activity = getCurrentActivity();
      if (!activity) return;

      const WindowCompat = androidx.core.view.WindowCompat;
      const WindowInsetsCompat = androidx.core.view.WindowInsetsCompat;
      const WindowInsetsControllerCompat = androidx.core.view.WindowInsetsControllerCompat;

      WindowCompat.setDecorFitsSystemWindows(activity.getWindow(), false);

      const window = activity.getWindow();

      try {
        const compat = new WindowInsetsControllerCompat(window, window.getDecorView());
        compat.setSystemBarsAppearance(
          WindowInsetsControllerCompat.APPEARANCE_LIGHT_STATUS_BARS,
          WindowInsetsControllerCompat.APPEARANCE_LIGHT_STATUS_BARS
        );
      } catch (e) {
        // Older API fallback – status bar text stays default
      }

      try {
        const statusBarColor = android.graphics.Color.TRANSPARENT;
        const navigationBarColor = android.graphics.Color.TRANSPARENT;
        window.setStatusBarColor(statusBarColor);
        window.setNavigationBarColor(navigationBarColor);
      } catch (e) {
        // Some APIs may not be available
      }

      this._computeInsets(activity);

      const ViewCompat = androidx.core.view.ViewCompat;
      const root = activity.findViewById(android.R.id.content);
      if (root) {
        ViewCompat.setOnApplyWindowInsetsListener(root, new (Java.implement(androidx.core.view.OnApplyWindowInsetsListener, {
          onApplyWindowInsets: (v: any, insets: any) => {
            try {
              const systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
              this._systemBarInsetTop = systemBars.top;
              this._systemBarInsetBottom = systemBars.bottom;
              this._notifyFrame();
            } catch (e) {
              // ignore
            }
            return ViewCompat.onApplyWindowInsets(v, insets);
          }
        }))());
      }
    } catch (e) {
      console.error('EdgeToEdgeHelper: Error applying edge-to-edge:', e);
    }
  }

  private _computeInsets(activity: any): void {
    try {
      const resources = activity.getResources();
      const resourceIdTop = resources.getIdentifier('status_bar_height', 'dimen', 'android');
      if (resourceIdTop > 0) {
        this._systemBarInsetTop = resources.getDimensionPixelSize(resourceIdTop);
      }
      const resourceIdBottom = resources.getIdentifier('navigation_bar_height', 'dimen', 'android');
      if (resourceIdBottom > 0) {
        this._systemBarInsetBottom = resources.getDimensionPixelSize(resourceIdBottom);
      }
    } catch (e) {
      // ignore
    }
  }

  private _notifyFrame(): void {
    try {
      const topFrame = Frame.topmost();
      if (topFrame && topFrame.currentPage) {
        const page = topFrame.currentPage;
        const nm = page.notify as any;
        page.notify({ eventName: 'insetsChanged', object: page });
      }
    } catch (e) {
      // ignore
    }
  }
}

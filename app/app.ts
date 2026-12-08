import { Application, Utils } from '@nativescript/core';
import { EdgeToEdgeHelper } from './services/edge-to-edge.service';
import { BackNavigationService } from './services/back-navigation.service';

if (global.android) {
  Application.on(Application.launchEvent, () => {
    EdgeToEdgeHelper.enable();
  });
  BackNavigationService.setup();
}

Application.run({ moduleName: 'app-root' });

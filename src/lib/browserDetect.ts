export interface BrowserEnvironment {
  isInAppBrowser: boolean;
  inAppSource: 'Instagram' | 'Facebook' | 'WhatsApp' | null;
  isIosSafariNonStandalone: boolean;
  isStandalone: boolean;
}

export function detectBrowserEnvironment(
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  isNavigatorStandalone = typeof window !== 'undefined'
    ? Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    : false,
  matchesDisplayStandalone = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(display-mode: standalone)').matches
    : false,
): BrowserEnvironment {
  const isStandalone = isNavigatorStandalone || matchesDisplayStandalone;

  let inAppSource: BrowserEnvironment['inAppSource'] = null;
  if (/Instagram/i.test(userAgent)) {
    inAppSource = 'Instagram';
  } else if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(userAgent)) {
    inAppSource = 'Facebook';
  } else if (/WhatsApp/i.test(userAgent)) {
    inAppSource = 'WhatsApp';
  }

  const isInAppBrowser = inAppSource !== null;

  const isIos = /iPad|iPhone|iPod/i.test(userAgent);
  const isWebKit = /WebKit/i.test(userAgent);
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent);
  const isIosSafariNonStandalone =
    isIos && isWebKit && !isOtherIosBrowser && !isInAppBrowser && !isStandalone;

  return {
    isInAppBrowser,
    inAppSource,
    isIosSafariNonStandalone,
    isStandalone,
  };
}

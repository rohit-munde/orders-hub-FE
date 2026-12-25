import { NativeModules, Platform } from 'react-native';

const PRODUCTION_BACKEND_URL = 'https://orders-hub-be-production.up.railway.app';
const LOCAL_BACKEND_PORT = 8080; // Local Spring Boot backend port (Metro bundler uses 8081)

// Developer toggle to run debug builds against a Spring Boot backend on this computer
// (http://10.0.2.2:8080 on the Android emulator). Off by default, so debug and release
// builds both use the live Railway backend. Set to true only while running the backend locally.
const FORCE_LOCAL_BACKEND = false;

export function resolveLocalApiBaseUrl(
  scriptUrl: string | undefined,
  platform: string,
  forceLocal: boolean = FORCE_LOCAL_BACKEND,
): string {
  // Check if we are in development mode (__DEV__ is true).
  // Note: We use typeof __DEV__ check to avoid crashes in non-react-native environments.
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : true;
  if (!isDev || !forceLocal) {
    return PRODUCTION_BACKEND_URL;
  }

  // Attempt to parse Metro host to determine dynamic local IP
  const metroHost = scriptUrl?.match(/^https?:\/\/(\[[^\]]+\]|[^/:]+)/i)?.[1];

  if (metroHost) {
    // If it's localhost or 127.0.0.1, map to 10.0.2.2 on Android
    if ((metroHost === 'localhost' || metroHost === '127.0.0.1') && platform === 'android') {
      return `http://10.0.2.2:${LOCAL_BACKEND_PORT}`;
    }
    return `http://${metroHost}:${LOCAL_BACKEND_PORT}`;
  }

  // Fallbacks when scriptUrl is undefined
  const fallbackHost = platform === 'android' ? '10.0.2.2' : 'localhost';
  return `http://${fallbackHost}:${LOCAL_BACKEND_PORT}`;
}

const metroScriptUrl = NativeModules.SourceCode?.scriptURL as string | undefined;

// Public legal pages, served by GitHub Pages from the docs/ folder of the orders-hub-FE repository
// on the custom domain set in docs/CNAME.
// Google Play and Google's OAuth review both need these links to be reachable without signing in.
const LEGAL_PAGES_BASE_URL = 'https://ordershub.in';

export const legalLinks = {
  privacyPolicy: `${LEGAL_PAGES_BASE_URL}/privacy.html`,
  terms: `${LEGAL_PAGES_BASE_URL}/terms.html`,
  accountDeletion: `${LEGAL_PAGES_BASE_URL}/delete-account.html`,
} as const;

export const appConfig = {
  googleWebClientId:
    '519549577564-3i3cth2k7n1093eer7i6g62l58dicctt.apps.googleusercontent.com',
  googleScopes: ['https://www.googleapis.com/auth/gmail.readonly'],
  apiBaseUrl: resolveLocalApiBaseUrl(metroScriptUrl, Platform.OS),
} as const;

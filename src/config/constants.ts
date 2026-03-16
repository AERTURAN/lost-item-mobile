import Config from 'react-native-config';

// Get backend API URL from environment config
const getBaseUrl = (): string => {
  return Config.REACT_APP_BACKEND_URL || 'http://localhost:4000';
};

export const BASE_URL = getBaseUrl();
export const STORAGE_KEYS = {
  THEME: 'com.qrate.theme',
  TOKEN: 'com.qrate.token',
} as const;
export const KEYCHAIN_SERVICE = {
  TOKEN: 'com.qrate.token',
} as const;
export const API_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  CONTENT_TYPE_JSON: 'application/json',
  AUTHORIZATION: 'authorization',
  NGROK_SKIP_BROWSER_WARNING: 'ngrok-skip-browser-warning',
} as const;
export const DEBOUNCE = {
  QR_SCAN: 1500,
} as const;

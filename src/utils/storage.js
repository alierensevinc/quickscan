import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV();

export const STORAGE_KEYS = {
  SCANNED_CODES: 'scanned_codes',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  THEME_PREFERENCE: 'theme_preference',
  HAPTICS_ENABLED: 'haptics_enabled',
  SCAN_COUNT: 'scan_count',
  REVIEW_REQUESTED: 'review_requested',
  AD_ACTION_COUNT: 'ad_action_count',
  LAST_INTERSTITIAL_AT: 'last_interstitial_at',
};

const VALID_THEME_PREFERENCES = new Set(['system', 'light', 'dark']);

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const saveScannedCodes = (codes) => {
  storage.set(STORAGE_KEYS.SCANNED_CODES, JSON.stringify(codes));
  return codes;
};

export const isOnboardingCompleted = () => {
  return storage.getBoolean(STORAGE_KEYS.ONBOARDING_COMPLETED) ?? false;
};

export const setOnboardingCompleted = (value) => {
  storage.set(STORAGE_KEYS.ONBOARDING_COMPLETED, Boolean(value));
};

export const getThemePreference = () => {
  const saved = storage.getString(STORAGE_KEYS.THEME_PREFERENCE);
  return saved && VALID_THEME_PREFERENCES.has(saved) ? saved : 'system';
};

export const setThemePreference = (preference) => {
  const value = VALID_THEME_PREFERENCES.has(preference) ? preference : 'system';
  storage.set(STORAGE_KEYS.THEME_PREFERENCE, value);
};

export const isHapticsEnabled = () => {
  return storage.getBoolean(STORAGE_KEYS.HAPTICS_ENABLED) ?? true;
};

export const setHapticsEnabled = (enabled) => {
  storage.set(STORAGE_KEYS.HAPTICS_ENABLED, Boolean(enabled));
};

export const getScanCount = () => {
  return storage.getNumber(STORAGE_KEYS.SCAN_COUNT) ?? 0;
};

export const incrementScanCount = () => {
  const next = getScanCount() + 1;
  storage.set(STORAGE_KEYS.SCAN_COUNT, next);
  return next;
};

export const hasRequestedReview = () => {
  return storage.getBoolean(STORAGE_KEYS.REVIEW_REQUESTED) ?? false;
};

export const setReviewRequested = (value) => {
  storage.set(STORAGE_KEYS.REVIEW_REQUESTED, Boolean(value));
};

export const getAdActionCount = () => {
  return storage.getNumber(STORAGE_KEYS.AD_ACTION_COUNT) ?? 0;
};

export const incrementAdActionCount = () => {
  const next = getAdActionCount() + 1;
  storage.set(STORAGE_KEYS.AD_ACTION_COUNT, next);
  return next;
};

export const getLastInterstitialAt = () => {
  return storage.getNumber(STORAGE_KEYS.LAST_INTERSTITIAL_AT) ?? 0;
};

export const setLastInterstitialAt = (timestamp) => {
  storage.set(STORAGE_KEYS.LAST_INTERSTITIAL_AT, timestamp);
};

export const getScannedCodes = () => {
  const raw = storage.getString(STORAGE_KEYS.SCANNED_CODES);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const addScannedCode = (codeData, title = undefined) => {
  const currentCodes = getScannedCodes();
  // Rescanning an existing code moves it to the top instead of duplicating it
  const existing = currentCodes.find((code) => code.data === codeData);
  const trimmedTitle = typeof title === 'string' ? title.trim() : undefined;

  const newCode = {
    ...existing,
    id: existing?.id ?? createId(),
    data: codeData,
    date: new Date().toISOString(),
    ...(trimmedTitle ? { title: trimmedTitle } : {}),
  };

  return saveScannedCodes([
    newCode,
    ...currentCodes.filter((code) => code !== existing),
  ]);
};

export const clearScannedCodes = () => {
  storage.remove(STORAGE_KEYS.SCANNED_CODES);
  return [];
};

export const deleteScannedCode = (id) => {
  const updatedCodes = getScannedCodes().filter((code) => code.id !== id);
  return saveScannedCodes(updatedCodes);
};

export const toggleScannedCodeFavorite = (id) => {
  const updatedCodes = getScannedCodes().map((code) =>
    code.id === id ? { ...code, favorite: !code.favorite } : code
  );
  return saveScannedCodes(updatedCodes);
};

export const updateScannedCodeName = (id, title) => {
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  const updatedCodes = getScannedCodes().map((code) => {
    if (code.id !== id) return code;
    const next = { ...code };
    if (trimmedTitle) {
      next.title = trimmedTitle;
    } else {
      delete next.title;
    }
    return next;
  });
  return saveScannedCodes(updatedCodes);
};

import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV();

const CONSTANTS = {
  SCANNED_CODES_KEY: 'scanned_codes',
  ONBOARDING_KEY: 'onboarding_completed',
};

export const isOnboardingCompleted = () => {
  return storage.getBoolean(CONSTANTS.ONBOARDING_KEY) || false;
};

export const setOnboardingCompleted = (value) => {
  storage.set(CONSTANTS.ONBOARDING_KEY, value);
};

export const getScannedCodes = () => {
  const customData = storage.getString(CONSTANTS.SCANNED_CODES_KEY);
  return customData ? JSON.parse(customData) : [];
};

export const addScannedCode = (codeData, title = undefined) => {
  const currentCodes = getScannedCodes();
  // Rescanning an existing code moves it to the top instead of duplicating it
  const existing = currentCodes.find((code) => code.data === codeData);
  const newCode = {
    ...existing,
    id: existing?.id ?? Date.now().toString(),
    data: codeData,
    date: new Date().toISOString(),
    ...(title ? { title } : {}),
  };

  const updatedCodes = [
    newCode,
    ...currentCodes.filter((code) => code !== existing),
  ];
  storage.set(CONSTANTS.SCANNED_CODES_KEY, JSON.stringify(updatedCodes));
  return updatedCodes;
};

export const clearScannedCodes = () => {
  storage.delete(CONSTANTS.SCANNED_CODES_KEY);
  return [];
};

export const deleteScannedCode = (id) => {
  const currentCodes = getScannedCodes();
  const updatedCodes = currentCodes.filter((code) => code.id !== id);
  storage.set(CONSTANTS.SCANNED_CODES_KEY, JSON.stringify(updatedCodes));
  return updatedCodes;
};

export const toggleScannedCodeFavorite = (id) => {
  const updatedCodes = getScannedCodes().map((code) =>
    code.id === id ? { ...code, favorite: !code.favorite } : code
  );
  storage.set(CONSTANTS.SCANNED_CODES_KEY, JSON.stringify(updatedCodes));
  return updatedCodes;
};

export const updateScannedCodeName = (id, title) => {
  const currentCodes = getScannedCodes();
  const updatedCodes = currentCodes.map((code) => {
    if (code.id === id) {
      return { ...code, title };
    }
    return code;
  });
  storage.set(CONSTANTS.SCANNED_CODES_KEY, JSON.stringify(updatedCodes));
  return updatedCodes;
};

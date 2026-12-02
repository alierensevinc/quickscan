import * as StoreReview from 'expo-store-review';
import { Linking, Platform } from 'react-native';
import Toast from 'react-native-toast-message';

import appConfig from '../../app.json';
import {
  hasRequestedReview,
  incrementScanCount,
  setReviewRequested,
} from './storage';

const SCANS_BEFORE_REVIEW_PROMPT = 5;

const getWriteReviewUrl = () => {
  const configuredUrl =
    Platform.OS === 'ios'
      ? appConfig.expo.ios?.appStoreUrl
      : appConfig.expo.android?.playStoreUrl;

  const baseUrl = configuredUrl || StoreReview.storeUrl();
  if (!baseUrl) return null;

  if (Platform.OS === 'ios') {
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}action=write-review`;
  }

  return baseUrl;
};

/**
 * Automatic in-app review prompt triggered after N successful scans.
 * Note: Apple silently suppresses SKStoreReviewController in TestFlight
 * and some local Release builds; it displays normally in App Store builds.
 */
export const recordScanAndMaybeRequestReview = async () => {
  const count = incrementScanCount();
  if (count < SCANS_BEFORE_REVIEW_PROMPT || hasRequestedReview()) {
    return false;
  }

  try {
    const available = await StoreReview.isAvailableAsync();
    if (!available) return false;

    setReviewRequested(true);
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  }
};

/**
 * Manual "Rate App" button handler (Settings screen).
 * Per Apple HIG, manual buttons must open the App Store review URL directly
 * instead of relying on SKStoreReviewController.requestReview(), which iOS
 * can silently suppress.
 */
export const openStoreReview = async () => {
  try {
    const reviewUrl = getWriteReviewUrl();
    if (reviewUrl) {
      await Linking.openURL(reviewUrl);
      setReviewRequested(true);
      return true;
    }

    // Fallback if appStoreUrl is not yet set in app.json
    const available = await StoreReview.isAvailableAsync();
    if (available) {
      setReviewRequested(true);
      await StoreReview.requestReview();
      Toast.show({
        type: 'info',
        text1: 'App Store URL not configured yet',
        text2: 'Set ios.appStoreUrl in app.json for direct App Store reviews.',
      });
      return true;
    }

    Toast.show({
      type: 'info',
      text1: 'Store review is not available on this device',
    });
    return false;
  } catch {
    Toast.show({
      type: 'error',
      text1: 'Could not open App Store review page',
    });
    return false;
  }
};

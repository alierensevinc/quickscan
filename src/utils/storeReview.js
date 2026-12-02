import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';
import Toast from 'react-native-toast-message';

import {
  hasRequestedReview,
  incrementScanCount,
  setReviewRequested,
} from './storage';

const SCANS_BEFORE_REVIEW_PROMPT = 5;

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

export const openStoreReview = async () => {
  try {
    const available = await StoreReview.isAvailableAsync();
    if (available) {
      setReviewRequested(true);
      await StoreReview.requestReview();
      return true;
    }

    const storeUrl = StoreReview.storeUrl();
    if (storeUrl) {
      await Linking.openURL(storeUrl);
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
      text1: 'Could not open store review',
    });
    return false;
  }
};

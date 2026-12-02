import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

/**
 * Keep USE_TEST_ADS = true while testing locally on your own iPhone in Xcode
 * Release builds so you never trigger invalid-traffic clicks on live AdMob units.
 *
 * IMPORTANT — Before archiving for App Store Connect:
 * Change USE_TEST_ADS to false so your live AdMob unit IDs below are served.
 */
export const USE_TEST_ADS = true;

const PRODUCTION_AD_UNITS = {
  ios: {
    HOME_BANNER: 'ca-app-pub-4954831375392388/2571634389',
    SCAN_RESULT_BANNER: 'ca-app-pub-4954831375392388/6319307705',
    POST_SCAN_INTERSTITIAL: 'ca-app-pub-4954831375392388/5317429259',
  },
  android: {
    HOME_BANNER: TestIds.ADAPTIVE_BANNER,
    SCAN_RESULT_BANNER: TestIds.BANNER,
    POST_SCAN_INTERSTITIAL: TestIds.INTERSTITIAL,
  },
};

const platformUnits =
  Platform.OS === 'ios'
    ? PRODUCTION_AD_UNITS.ios
    : PRODUCTION_AD_UNITS.android;

const shouldUseTestIds = __DEV__ || USE_TEST_ADS;

export const AD_UNIT_IDS = {
  HOME_BANNER: shouldUseTestIds
    ? TestIds.ADAPTIVE_BANNER
    : platformUnits.HOME_BANNER,
  SCAN_RESULT_BANNER: shouldUseTestIds
    ? TestIds.BANNER
    : platformUnits.SCAN_RESULT_BANNER,
  POST_SCAN_INTERSTITIAL: shouldUseTestIds
    ? TestIds.INTERSTITIAL
    : platformUnits.POST_SCAN_INTERSTITIAL,
};

export const INTERSTITIAL_RULES = {
  // Never show an interstitial on the user's first 2 scans/creations
  MIN_ACTIONS_BEFORE_FIRST: 3,
  // Show at most once every N completed scan/create actions
  SHOW_EVERY_N_ACTIONS: 3,
  // Minimum wait between two interstitials (3 minutes)
  COOLDOWN_MS: 3 * 60 * 1000,
};

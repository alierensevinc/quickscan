import {
  getTrackingPermissionsAsync,
  requestTrackingPermissionsAsync,
} from 'expo-tracking-transparency';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';

import { USE_TEST_ADS } from '../config/ads';

const AdsContext = createContext(undefined);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForActiveAppState = () => {
  if (AppState.currentState === 'active') {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        sub.remove();
        resolve();
      }
    });
  });
};

export const AdsProvider = ({ children }) => {
  const [adsReady, setAdsReady] = useState(false);
  const [nonPersonalizedOnly, setNonPersonalizedOnly] = useState(true);
  const [canShowPrivacyOptions, setCanShowPrivacyOptions] = useState(false);
  const hasStartedRef = useRef(false);

  const syncConsentState = useCallback((consentInfo) => {
    setCanShowPrivacyOptions(
      consentInfo?.privacyOptionsRequirementStatus ===
        AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    );
  }, []);

  /**
   * Starts UMP GDPR consent -> iOS ATT -> Mobile Ads SDK initialization.
   * Called from HomeScreen after onboarding and camera permission have settled,
   * preventing iOS from silently suppressing ATT when two system dialogs overlap
   * or when the app is not yet in the active foreground state.
   */
  const startAdFlow = useCallback(async () => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    await waitForActiveAppState();
    await wait(700);

    let canRequestAds = USE_TEST_ADS;

    // 1. Google UMP (GDPR / EEA & UK consent form when required)
    try {
      const consentInfo = await AdsConsent.gatherConsent();
      syncConsentState(consentInfo);
      canRequestAds = Boolean(consentInfo?.canRequestAds) || USE_TEST_ADS;
    } catch {
      // Allow test ads when offline or before UMP message finishes propagating
      canRequestAds = USE_TEST_ADS;
    }

    // 2. iOS App Tracking Transparency (ATT)
    if (Platform.OS === 'ios') {
      try {
        let { status } = await getTrackingPermissionsAsync();
        if (status === 'undetermined' && canRequestAds) {
          await waitForActiveAppState();
          await wait(500);
          const result = await requestTrackingPermissionsAsync();
          status = result.status;
        }
        setNonPersonalizedOnly(status !== 'granted');
      } catch {
        setNonPersonalizedOnly(true);
      }
    } else {
      setNonPersonalizedOnly(false);
    }

    if (!canRequestAds) return;

    // 3. Initialize Google Mobile Ads SDK
    try {
      await mobileAds().initialize();
      setAdsReady(true);
    } catch {
      // Keep ads disabled cleanly if SDK fails to initialize
    }
  }, [syncConsentState]);

  const openPrivacyOptions = useCallback(async () => {
    try {
      const updated = await AdsConsent.showPrivacyOptionsForm();
      syncConsentState(updated);
      return true;
    } catch {
      return false;
    }
  }, [syncConsentState]);

  const value = useMemo(
    () => ({
      adsReady,
      nonPersonalizedOnly,
      canShowPrivacyOptions,
      startAdFlow,
      openPrivacyOptions,
    }),
    [
      adsReady,
      nonPersonalizedOnly,
      canShowPrivacyOptions,
      startAdFlow,
      openPrivacyOptions,
    ]
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
};

export const useAds = () => {
  const context = useContext(AdsContext);
  if (context === undefined) {
    throw new Error('useAds must be used within an AdsProvider');
  }
  return context;
};

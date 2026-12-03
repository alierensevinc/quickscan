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
import { AppState, InteractionManager, Platform } from 'react-native';
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';

import { USE_TEST_ADS } from '../config/ads';

const AdsContext = createContext(undefined);

const MAX_ATT_ATTEMPTS = 3;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForInteractions = () =>
  new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => resolve());
  });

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
   * Starts iOS ATT -> UMP GDPR consent -> Mobile Ads SDK initialization.
   * ATT always runs first (before any AdMob / UMP network or measurement call)
   * and is never gated on UMP result, ensuring Apple's App Tracking Transparency
   * dialog reliably appears on fresh installs across iOS and iPadOS.
   */
  const startAdFlow = useCallback(async () => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    await waitForActiveAppState();
    await waitForInteractions();
    await wait(900);

    // 1. iOS App Tracking Transparency (ATT) — must appear before any tracking/ads init
    if (Platform.OS === 'ios') {
      try {
        let { status } = await getTrackingPermissionsAsync();

        for (
          let attempt = 0;
          attempt < MAX_ATT_ATTEMPTS && status === 'undetermined';
          attempt += 1
        ) {
          await waitForActiveAppState();
          await wait(attempt === 0 ? 300 : 1200);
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

    // 2. Google UMP (GDPR / EEA & UK consent form when required)
    let canRequestAds = USE_TEST_ADS;

    try {
      const consentInfo = await AdsConsent.gatherConsent();
      syncConsentState(consentInfo);
      canRequestAds = Boolean(consentInfo?.canRequestAds) || USE_TEST_ADS;
    } catch {
      try {
        const cached = await AdsConsent.getConsentInfo();
        syncConsentState(cached);
        canRequestAds = Boolean(cached?.canRequestAds) || USE_TEST_ADS;
      } catch {
        canRequestAds = USE_TEST_ADS;
      }
    }

    if (!canRequestAds) return;

    // 3. Initialize Google Mobile Ads SDK (only after ATT + UMP complete)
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

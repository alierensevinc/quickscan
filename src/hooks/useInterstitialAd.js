import { useCallback, useEffect, useRef, useState } from 'react';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';

import { AD_UNIT_IDS, INTERSTITIAL_RULES } from '../config/ads';
import { useAds } from '../context/AdsContext';
import {
  getLastInterstitialAt,
  incrementAdActionCount,
  setLastInterstitialAt,
} from '../utils/storage';

const RETRY_LOAD_DELAY_MS = 30_000;

export function useInterstitialAd() {
  const { adsReady, nonPersonalizedOnly } = useAds();
  const [isShowingAd, setIsShowingAd] = useState(false);

  const adRef = useRef(null);
  const loadedRef = useRef(false);
  const onDismissRef = useRef(null);
  const retryTimerRef = useRef(null);

  useEffect(() => {
    if (!adsReady) return undefined;

    const ad = InterstitialAd.createForAdRequest(
      AD_UNIT_IDS.POST_SCAN_INTERSTITIAL,
      {
        requestNonPersonalizedAdsOnly: nonPersonalizedOnly,
      }
    );
    adRef.current = ad;

    const unsubscribeLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      loadedRef.current = true;
    });

    const unsubscribeOpened = ad.addAdEventListener(AdEventType.OPENED, () => {
      setIsShowingAd(true);
    });

    const unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      loadedRef.current = false;
      setIsShowingAd(false);

      const callback = onDismissRef.current;
      onDismissRef.current = null;
      if (callback) callback();

      ad.load();
    });

    const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, () => {
      loadedRef.current = false;
      setIsShowingAd(false);

      const callback = onDismissRef.current;
      onDismissRef.current = null;
      if (callback) callback();

      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null;
        ad.load();
      }, RETRY_LOAD_DELAY_MS);
    });

    ad.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeOpened();
      unsubscribeClosed();
      unsubscribeError();
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      loadedRef.current = false;
      adRef.current = null;
    };
  }, [adsReady, nonPersonalizedOnly]);

  const maybeShowInterstitial = useCallback(
    (onComplete, { skip = false } = {}) => {
      const count = incrementAdActionCount();

      if (skip || !adsReady || !loadedRef.current || !adRef.current) {
        onComplete?.();
        return false;
      }

      const now = Date.now();
      const lastShown = getLastInterstitialAt();
      const meetsMinActions =
        count >= INTERSTITIAL_RULES.MIN_ACTIONS_BEFORE_FIRST;
      const meetsCadence =
        count % INTERSTITIAL_RULES.SHOW_EVERY_N_ACTIONS === 0;
      const meetsCooldown = now - lastShown >= INTERSTITIAL_RULES.COOLDOWN_MS;

      if (!meetsMinActions || !meetsCadence || !meetsCooldown) {
        onComplete?.();
        return false;
      }

      onDismissRef.current = onComplete || null;
      setLastInterstitialAt(now);
      setIsShowingAd(true);

      Promise.resolve(adRef.current.show()).catch(() => {
        loadedRef.current = false;
        setIsShowingAd(false);
        const callback = onDismissRef.current;
        onDismissRef.current = null;
        if (callback) callback();
      });

      return true;
    },
    [adsReady]
  );

  return {
    isShowingAd,
    maybeShowInterstitial,
  };
}

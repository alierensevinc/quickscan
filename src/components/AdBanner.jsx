import React, { memo, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

import { useAds } from '../context/AdsContext';

const AdBanner = ({
  unitId,
  size = BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER,
  style,
}) => {
  const { adsReady, nonPersonalizedOnly } = useAds();
  const [hasFailed, setHasFailed] = useState(false);

  const requestOptions = useMemo(
    () => ({
      requestNonPersonalizedAdsOnly: nonPersonalizedOnly,
    }),
    [nonPersonalizedOnly]
  );

  const handleAdLoaded = useCallback(() => {
    setHasFailed(false);
  }, []);

  const handleAdFailedToLoad = useCallback(() => {
    setHasFailed(true);
  }, []);

  if (!adsReady || hasFailed || !unitId) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <BannerAd
        unitId={unitId}
        size={size}
        requestOptions={requestOptions}
        onAdLoaded={handleAdLoaded}
        onAdFailedToLoad={handleAdFailedToLoad}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
});

export default memo(AdBanner);

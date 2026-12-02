import Ionicons from '@expo/vector-icons/Ionicons';
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
// eslint-disable-next-line import/namespace
import { StatusBar } from 'expo-status-bar';
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Share, StyleSheet, Text, View } from 'react-native';
import { BannerAdSize } from 'react-native-google-mobile-ads';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import AdBanner from '../components/AdBanner';
import Button from '../components/Button';
import CameraScanner from '../components/CameraScanner';
import CreateQRModal from '../components/CreateQRModal';
import EditNameModal from '../components/EditNameModal';
import EmptyState from '../components/EmptyState';
import ItemActionSheet from '../components/ItemActionSheet';
import ListItem from '../components/ListItem';
import ScanResultModal from '../components/ScanResultModal';
import SearchBar from '../components/SearchBar';
import ShareQRModal from '../components/ShareQRModal';
import { AD_UNIT_IDS } from '../config/ads';
import { useAds } from '../context/AdsContext';
import { useTheme } from '../context/ThemeContext';
import { useInterstitialAd } from '../hooks/useInterstitialAd';
import { useScanHistory } from '../hooks/useScanHistory';
import { parseQR } from '../utils/parseQR';
import {
  copyToClipboard,
  openExternalUrl,
  triggerSuccessHaptic,
} from '../utils/qrActions';
import { recordScanAndMaybeRequestReview } from '../utils/storeReview';

const HistoryItem = memo(({ item, iconColor, onPress }) => {
  const handlePress = useCallback(() => {
    onPress(item);
  }, [item, onPress]);

  const subtitle = useMemo(
    () => (item.title ? item.data : new Date(item.date).toLocaleTimeString()),
    [item.title, item.data, item.date]
  );

  return (
    <ListItem
      title={item.title || item.data}
      subtitle={subtitle}
      left={
        <Ionicons
          name={item.favorite ? 'star' : 'qr-code-outline'}
          size={22}
          color={iconColor}
        />
      }
      divider
      onPress={handlePress}
    />
  );
});

HistoryItem.displayName = 'HistoryItem';

const keyExtractor = (item) => item.id;

export default function HomeScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { adsReady, startAdFlow } = useAds();
  const [permission, requestPermission] = useCameraPermissions();
  const { isShowingAd, maybeShowInterstitial } = useInterstitialAd();
  const {
    scannedData,
    visibleData,
    query,
    setQuery,
    clearQuery,
    addScan,
    removeScan,
    renameScan,
    toggleFavorite,
  } = useScanHistory();

  const [isScanning, setIsScanning] = useState(true);
  const [appStateVisible, setAppStateVisible] = useState(AppState.currentState);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [currentScan, setCurrentScan] = useState('');

  const [shareQRItem, setShareQRItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [createQRModalVisible, setCreateQRModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // Refs
  const appStateRef = useRef(AppState.currentState);
  const bottomSheetRef = useRef(null);
  const itemActionSheetRef = useRef(null);
  const isLockedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const actionTimerRef = useRef(null);

  const snapPoints = useMemo(() => ['34%', '56%'], []);

  useEffect(() => {
    if (permission && (permission.granted || !permission.canAskAgain)) {
      startAdFlow();
    }
  }, [permission, startAdFlow]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        if (!isLockedRef.current) {
          setIsScanning(true);
        }
      } else if (nextAppState.match(/inactive|background/)) {
        setIsScanning(false);
      }

      appStateRef.current = nextAppState;
      setAppStateVisible(nextAppState);
    });

    return () => {
      subscription.remove();
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    };
  }, []);

  const scheduleResumeScanning = useCallback(() => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isLockedRef.current = false;
      if (appStateRef.current === 'active') {
        setIsScanning(true);
      }
      resumeTimerRef.current = null;
    }, 1000);
  }, []);

  const handleBarcodeScanned = useCallback(
    ({ data }) => {
      if (isLockedRef.current || !data) return;
      isLockedRef.current = true;

      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = null;
      }

      setIsScanning(false);
      triggerSuccessHaptic();

      addScan(data);
      setCurrentScan(data);
      setModalVisible(true);
      bottomSheetRef.current?.snapToIndex(1);
    },
    [addScan]
  );

  const handlePickFromGallery = useCallback(async () => {
    const mediaPermission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!mediaPermission.granted) {
      Toast.show({ type: 'error', text1: 'Gallery permission is required' });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;

    try {
      const scans = await scanFromURLAsync(result.assets[0].uri, ['qr']);
      if (scans.length > 0) {
        handleBarcodeScanned({ data: scans[0].data });
      } else {
        Toast.show({ type: 'error', text1: 'No QR code found in image' });
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Could not read QR code' });
    }
  }, [handleBarcodeScanned]);

  const handleCloseModal = useCallback(async () => {
    setModalVisible(false);
    const reviewShown = await recordScanAndMaybeRequestReview();
    maybeShowInterstitial(scheduleResumeScanning, { skip: reviewShown });
  }, [maybeShowInterstitial, scheduleResumeScanning]);

  const handleOpenSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const handleOpenCreateModal = useCallback(() => {
    setCreateQRModalVisible(true);
  }, []);

  const handleCloseCreateModal = useCallback(() => {
    setCreateQRModalVisible(false);
  }, []);

  const handleCreateQR = useCallback(
    (data, title) => {
      addScan(data, title);
      setCreateQRModalVisible(false);
      triggerSuccessHaptic();
      bottomSheetRef.current?.snapToIndex(1);
      maybeShowInterstitial();
    },
    [addScan, maybeShowInterstitial]
  );

  const handleSaveName = useCallback(
    (newName) => {
      if (editItem) {
        renameScan(editItem.id, newName);
      }
      setEditItem(null);
    },
    [editItem, renameScan]
  );

  const handleCloseEditModal = useCallback(() => {
    setEditItem(null);
  }, []);

  const handleCloseShareModal = useCallback(() => {
    setShareQRItem(null);
  }, []);

  const handleItemPress = useCallback((item) => {
    setSelectedItem(item);
    itemActionSheetRef.current?.present();
  }, []);

  const handleItemAction = useCallback(
    (actionId, item) => {
      if (!item) return;
      itemActionSheetRef.current?.dismiss();

      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
      actionTimerRef.current = setTimeout(async () => {
        actionTimerRef.current = null;
        switch (actionId) {
          case 'open': {
            const parsed = parseQR(item.data);
            await openExternalUrl(parsed.action?.url, parsed.warning);
            break;
          }
          case 'favorite':
            toggleFavorite(item.id);
            break;
          case 'share':
            try {
              await Share.share({ message: item.data });
            } catch {
              // Ignore share dismissal errors
            }
            break;
          case 'copy':
            await copyToClipboard(item.data);
            break;
          case 'show_qr':
            setShareQRItem(item);
            break;
          case 'rename':
            setEditItem(item);
            break;
          case 'delete':
            removeScan(item.id);
            triggerSuccessHaptic();
            break;
          default:
            break;
        }
      }, 100);
    },
    [removeScan, toggleFavorite]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <HistoryItem
        item={item}
        iconColor={colors.text}
        onPress={handleItemPress}
      />
    ),
    [colors.text, handleItemPress]
  );

  const isCameraActive =
    isFocused &&
    isScanning &&
    !isShowingAd &&
    appStateVisible === 'active' &&
    !modalVisible &&
    !createQRModalVisible &&
    !editItem &&
    !shareQRItem;

  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: colors.cameraBg }]} />
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={styles.permissionContainer}>
          <Text style={[styles.message, { color: colors.text }]}>
            We need your permission to show the camera
          </Text>
          <Button onPress={requestPermission} title="Grant Permission" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.cameraBg }]}
      edges={['top']}
    >
      <StatusBar style="light" />
      <View style={styles.mainContent}>
        <CameraScanner
          isActive={isCameraActive}
          onBarcodeScanned={handleBarcodeScanned}
          onPickFromGallery={handlePickFromGallery}
          onCreateQR={handleOpenCreateModal}
          onOpenSettings={handleOpenSettings}
        />

        <BottomSheet
          ref={bottomSheetRef}
          index={0}
          snapPoints={snapPoints}
          keyboardBehavior="extend"
          backgroundStyle={{ backgroundColor: colors.surface }}
          handleIndicatorStyle={{ backgroundColor: colors.placeholder }}
        >
          {scannedData.length > 0 && (
            <View style={styles.searchContainer}>
              <SearchBar
                value={query}
                onChangeText={setQuery}
                onClear={clearQuery}
                placeholder="Search history"
                InputComponent={BottomSheetTextInput}
              />
            </View>
          )}

          <BottomSheetFlatList
            data={visibleData}
            keyboardShouldPersistTaps="handled"
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              query ? (
                <EmptyState
                  title="No Results"
                  description={`Nothing matches "${query}".`}
                  icon="search-outline"
                />
              ) : (
                <EmptyState
                  title="No Codes Scanned"
                  description="Point the camera at a QR code to start scanning."
                  icon="qr-code-outline"
                />
              )
            }
          />
        </BottomSheet>
      </View>

      <View
        style={[
          styles.bannerFooter,
          {
            backgroundColor: colors.surface,
            borderTopColor: adsReady ? colors.border : 'transparent',
            paddingTop: adsReady ? 6 : 0,
            paddingBottom: Math.max(insets.bottom, 6),
          },
        ]}
      >
        {adsReady && modalVisible ? (
          <View style={styles.bannerPlaceholder} />
        ) : (
          <AdBanner
            unitId={AD_UNIT_IDS.HOME_BANNER}
            size={BannerAdSize.BANNER}
          />
        )}
      </View>

      <ScanResultModal
        visible={modalVisible}
        data={currentScan}
        onClose={handleCloseModal}
      />

      <ShareQRModal
        visible={Boolean(shareQRItem)}
        data={shareQRItem?.data || ''}
        title={shareQRItem?.title || ''}
        onClose={handleCloseShareModal}
      />

      <EditNameModal
        visible={Boolean(editItem)}
        data={editItem?.title || ''}
        onClose={handleCloseEditModal}
        onSave={handleSaveName}
      />

      <CreateQRModal
        visible={createQRModalVisible}
        onClose={handleCloseCreateModal}
        onSave={handleCreateQR}
      />

      <ItemActionSheet
        ref={itemActionSheetRef}
        item={selectedItem}
        onAction={handleItemAction}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  message: {
    textAlign: 'center',
    fontSize: 16,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 6,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
    minHeight: '100%',
  },
  bannerFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    alignItems: 'center',
  },
  bannerPlaceholder: {
    height: 50,
  },
});

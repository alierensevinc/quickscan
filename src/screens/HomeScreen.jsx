import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  ActionSheetIOS,
  Share,
  Linking,
  Alert,
  AppState,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import {
  CameraView,
  scanFromURLAsync,
  useCameraPermissions,
} from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-toast-message';

import ListItem from '../components/ListItem';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import ScanResultModal from '../components/ScanResultModal'; // Import
import ShareQRModal from '../components/ShareQRModal'; // Import
import EditNameModal from '../components/EditNameModal'; // Import
import CreateQRModal from '../components/CreateQRModal'; // Import
import ItemActionSheet from '../components/ItemActionSheet'; // Import
import { useTheme } from '../context/ThemeContext';
import {
  addScannedCode,
  getScannedCodes,
  deleteScannedCode,
  updateScannedCodeName,
  toggleScannedCodeFavorite,
} from '../utils/storage';
import { parseQR } from '../utils/parseQR';
import SearchBar from '../components/SearchBar';

export default function HomeScreen() {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedData, setScannedData] = useState([]);
  const [query, setQuery] = useState('');
  const [isScanning, setIsScanning] = useState(true);

  // Flash State
  const [isFlashOn, setIsFlashOn] = useState(false);

  // Zoom State (pinch-to-zoom)
  const [zoom, setZoom] = useState(0);
  const zoomRef = useRef(0);
  const zoomStartRef = useRef(0);

  // App State for Battery Optimization
  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [currentScan, setCurrentScan] = useState('');

  const [shareQRModalVisible, setShareQRModalVisible] = useState(false);
  const [shareQRData, setShareQRData] = useState('');
  const [shareQRTitle, setShareQRTitle] = useState('');

  const [editNameModalVisible, setEditNameModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [createQRModalVisible, setCreateQRModalVisible] = useState(false);

  // Selected item for Action Sheet
  const [selectedItem, setSelectedItem] = useState(null);

  // Ref
  const bottomSheetRef = useRef(null);
  const itemActionSheetRef = useRef(null);
  const isLocked = useRef(false); // Lock for debounce

  // Variables
  const snapPoints = useMemo(() => ['30%', '50%'], []);

  // Favorites first, then filtered by search query
  const visibleData = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scannedData
      .filter(
        (item) =>
          !q ||
          item.data.toLowerCase().includes(q) ||
          item.title?.toLowerCase().includes(q)
      )
      .sort((a, b) => !!b.favorite - !!a.favorite);
  }, [scannedData, query]);

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .runOnJS(true)
        .onStart(() => {
          zoomStartRef.current = zoomRef.current;
        })
        .onUpdate((e) => {
          const next = Math.min(
            Math.max(zoomStartRef.current + (e.scale - 1) * 0.5, 0),
            1
          );
          zoomRef.current = next;
          setZoom(next);
        }),
    []
  );

  // Load data on mount & AppState Listener
  useEffect(() => {
    setScannedData(getScannedCodes());

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App has come to the foreground
        setIsScanning(true);
      } else if (nextAppState.match(/inactive|background/)) {
        // App has gone to the background - Pause camera
        setIsScanning(false);
      }

      appState.current = nextAppState;
      setAppStateVisible(appState.current);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Handle Scanning
  const handleBarcodeScanned = useCallback(({ data }) => {
    // Check ref immediately for synchronous blocking
    if (isLocked.current) return;
    isLocked.current = true; // Lock immediately

    setIsScanning(false); // Update UI state
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Save to storage
    const updatedList = addScannedCode(data);
    setScannedData(updatedList);

    // Set current scan and open modal
    setCurrentScan(data);
    setModalVisible(true);

    // Snap sheet to show the new scan (optional, maybe not needed if modal covers it)
    bottomSheetRef.current?.snapToIndex(1);
  }, []);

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
    if (result.canceled) return;

    try {
      const scans = await scanFromURLAsync(result.assets[0].uri, ['qr']);
      if (scans.length > 0) {
        handleBarcodeScanned({ data: scans[0].data });
      } else {
        Toast.show({ type: 'error', text1: 'No QR code found in image' });
      }
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Could not read QR code' });
    }
  }, [handleBarcodeScanned]);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    // Resume scanning after a short delay
    setTimeout(() => {
      setIsScanning(true);
      isLocked.current = false; // Unlock
    }, 1000);
  }, []);

  const handleSaveName = useCallback(
    (newName) => {
      if (editItem) {
        const updated = updateScannedCodeName(editItem.id, newName);
        setScannedData(updated);
      }
      setEditNameModalVisible(false);
      setEditItem(null);
    },
    [editItem]
  );

  const handleCreateQR = useCallback((data, title) => {
    const updated = addScannedCode(data, title);
    setScannedData(updated);
    setCreateQRModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    bottomSheetRef.current?.snapToIndex(1);
  }, []);

  const handleItemPress = useCallback((item) => {
    setSelectedItem(item);
    itemActionSheetRef.current?.present();
  }, []);

  const handleItemAction = useCallback(async (actionId, item) => {
    itemActionSheetRef.current?.dismiss();

    // Small delay to let the bottom sheet closing animation start
    setTimeout(async () => {
      if (actionId === 'open') {
        try {
          await Linking.openURL(parseQR(item.data).action.url);
        } catch (error) {
          Toast.show({ type: 'error', text1: 'Could not open' });
        }
      } else if (actionId === 'favorite') {
        setScannedData(toggleScannedCodeFavorite(item.id));
      } else if (actionId === 'share') {
        // Share
        try {
          await Share.share({
            message: item.data,
          });
        } catch (error) {
          console.error(error);
        }
      } else if (actionId === 'copy') {
        // Copy
        Clipboard.setString(item.data);
        Toast.show({
          type: 'success',
          text1: 'Copied to Clipboard',
        });
      } else if (actionId === 'show_qr') {
        // Show QR
        setShareQRData(item.data);
        setShareQRTitle(item.title || '');
        setShareQRModalVisible(true);
      } else if (actionId === 'rename') {
        // Rename
        setEditItem(item);
        setEditNameModalVisible(true);
      } else if (actionId === 'delete') {
        // Delete
        const updated = deleteScannedCode(item.id);
        setScannedData(updated);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }, 100);
  }, []);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.permissionContainer}>
          <Text style={[styles.message, { color: colors.text }]}>
            We need your permission to show the camera
          </Text>
          <Button onPress={requestPermission} title="grant permission" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.onBackground }}>
      <GestureDetector gesture={pinchGesture}>
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            zoom={zoom}
            onBarcodeScanned={
              isScanning && appStateVisible === 'active'
                ? handleBarcodeScanned
                : undefined
            }
            enableTorch={isFlashOn}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
          />
          <View style={styles.overlay} pointerEvents="none">
            <View style={styles.scanFrame} />
          </View>

          {/* Flash / Gallery / Create Buttons */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={[
                styles.controlButton,
                isFlashOn && styles.controlButtonActive,
              ]}
              onPress={() => setIsFlashOn(!isFlashOn)}
            >
              <Ionicons
                name={isFlashOn ? 'flash' : 'flash-off'}
                size={24}
                color="white"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.controlButton}
              onPress={handlePickFromGallery}
            >
              <Ionicons name="images-outline" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setCreateQRModalVisible(true)}
            >
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </GestureDetector>

      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        keyboardBehavior="extend"
      >
        <BottomSheetFlatList
          data={visibleData}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            scannedData.length > 0 && (
              <SearchBar
                value={query}
                onChangeText={setQuery}
                onClear={() => setQuery('')}
                placeholder="Search history"
                InputComponent={BottomSheetTextInput}
                style={{ marginBottom: 16 }}
              />
            )
          }
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListItem
              title={item.title || item.data}
              subtitle={
                item.title
                  ? item.data
                  : new Date(item.date).toLocaleTimeString()
              }
              left={
                <Ionicons
                  name={item.favorite ? 'star' : 'qr-code-outline'}
                  size={24}
                  color={colors.text}
                />
              }
              onPress={() => handleItemPress(item)}
            />
          )}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 32, minHeight: '100%' }}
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

      <ScanResultModal
        visible={modalVisible}
        data={currentScan}
        onClose={handleCloseModal}
      />

      <ShareQRModal
        visible={shareQRModalVisible}
        data={shareQRData}
        title={shareQRTitle}
        onClose={() => setShareQRModalVisible(false)}
      />

      <EditNameModal
        visible={editNameModalVisible}
        data={editItem ? editItem.title || '' : ''}
        onClose={() => setEditNameModalVisible(false)}
        onSave={handleSaveName}
      />

      <CreateQRModal
        visible={createQRModalVisible}
        onClose={() => setCreateQRModalVisible(false)}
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
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 16,
  },
  cameraContainer: {
    height: '75%', // Restricted height as requested previously
    width: '100%',
    overflow: 'hidden',
    backgroundColor: 'black',
  },
  camera: {
    ...StyleSheet.absoluteFill,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  scanFrame: {
    width: 200,
    height: 200,
    borderWidth: 2,
    borderColor: 'white',
    backgroundColor: 'transparent',
    borderRadius: 12,
  },
  controls: {
    position: 'absolute',
    top: 60,
    right: 20,
    alignItems: 'center',
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  controlButtonActive: {
    backgroundColor: '#f1c40f', // Theme color or yellow/system color
  },
});

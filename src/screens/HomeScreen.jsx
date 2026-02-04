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
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-toast-message';

import ListItem from '../components/ListItem';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import ScanResultModal from '../components/ScanResultModal'; // Import
import { useTheme } from '../context/ThemeContext';
import {
  addScannedCode,
  getScannedCodes,
  deleteScannedCode,
} from '../utils/storage';

export default function HomeScreen() {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedData, setScannedData] = useState([]);
  const [isScanning, setIsScanning] = useState(true);

  // Flash State
  const [isFlashOn, setIsFlashOn] = useState(false);

  // App State for Battery Optimization
  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [currentScan, setCurrentScan] = useState('');

  // Ref
  const bottomSheetRef = useRef(null);
  const isLocked = useRef(false); // Lock for debounce

  // Variables
  const snapPoints = useMemo(() => ['30%', '50%'], []);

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

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    // Resume scanning after a short delay
    setTimeout(() => {
      setIsScanning(true);
      isLocked.current = false; // Unlock
    }, 1000);
  }, []);

  const handleItemPress = useCallback((item) => {
    const options = ['Open', 'Share', 'Copy', 'Delete', 'Cancel'];
    const destructiveButtonIndex = 3; // Delete
    const cancelButtonIndex = 4;

    ActionSheetIOS.showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex,
        destructiveButtonIndex,
        title: 'Actions',
        message: item.data,
      },
      async (buttonIndex) => {
        if (buttonIndex === 0) {
          // Open
          try {
            const supported = await Linking.canOpenURL(item.data);
            if (supported) {
              await Linking.openURL(item.data);
            } else {
              Toast.show({
                type: 'error',
                text1: 'Cannot open this link',
              });
            }
          } catch (error) {
            // Checking if it's a valid URL string first
            if (item.data.startsWith('http')) {
              Toast.show({
                type: 'error',
                text1: 'Error opening link',
              });
            } else {
              // Search on google if not a link
              Linking.openURL(
                `https://www.google.com/search?q=${encodeURIComponent(item.data)}`
              );
            }
          }
        } else if (buttonIndex === 1) {
          // Share
          try {
            await Share.share({
              message: item.data,
            });
          } catch (error) {
            console.error(error);
          }
        } else if (buttonIndex === 2) {
          // Copy
          Clipboard.setString(item.data);
          Toast.show({
            type: 'success',
            text1: 'Copied to Clipboard',
          });
        } else if (buttonIndex === 3) {
          // Delete
          const updated = deleteScannedCode(item.id);
          setScannedData(updated);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    );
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
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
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

        {/* Flash Button */}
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
        </View>
      </View>

      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints}>
        <BottomSheetFlatList
          data={scannedData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListItem
              title={item.data}
              subtitle={new Date(item.date).toLocaleTimeString()}
              left={
                <Ionicons
                  name="qr-code-outline"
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
            <EmptyState
              title="No Codes Scanned"
              description="Point the camera at a QR code to start scanning."
              icon="qr-code-outline"
            />
          }
        />
      </BottomSheet>

      <ScanResultModal
        visible={modalVisible}
        data={currentScan}
        onClose={handleCloseModal}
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
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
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

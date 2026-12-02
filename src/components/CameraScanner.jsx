import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView } from 'expo-camera';
import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const BARCODE_SCANNER_SETTINGS = {
  barcodeTypes: ['qr'],
};

const CameraScanner = ({
  isActive,
  onBarcodeScanned,
  onPickFromGallery,
  onCreateQR,
  onOpenSettings,
}) => {
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [zoom, setZoom] = useState(0);
  const zoomRef = useRef(0);
  const zoomStartRef = useRef(0);

  const toggleFlash = useCallback(() => {
    setIsFlashOn((prev) => !prev);
  }, []);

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
          if (Math.abs(next - zoomRef.current) > 0.005) {
            zoomRef.current = next;
            setZoom(next);
          }
        }),
    []
  );

  return (
    <GestureDetector gesture={pinchGesture}>
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          zoom={zoom}
          onBarcodeScanned={isActive ? onBarcodeScanned : undefined}
          enableTorch={isFlashOn}
          barcodeScannerSettings={BARCODE_SCANNER_SETTINGS}
        />
        <View style={styles.overlay} pointerEvents="none">
          <View style={styles.scanFrame} />
        </View>

        <View style={styles.leftControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={onOpenSettings}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
          >
            <Ionicons name="settings-outline" size={22} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              isFlashOn && styles.controlButtonActive,
            ]}
            onPress={toggleFlash}
            accessibilityRole="button"
            accessibilityLabel={
              isFlashOn ? 'Turn flashlight off' : 'Turn flashlight on'
            }
          >
            <Ionicons
              name={isFlashOn ? 'flash' : 'flash-off'}
              size={24}
              color="white"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={onPickFromGallery}
            accessibilityRole="button"
            accessibilityLabel="Scan QR code from photo library"
          >
            <Ionicons name="images-outline" size={24} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={onCreateQR}
            accessibilityRole="button"
            accessibilityLabel="Create QR code"
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  cameraContainer: {
    height: '75%',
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
    paddingBottom: '12%',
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
  leftControls: {
    position: 'absolute',
    top: 20,
    left: 20,
    alignItems: 'center',
  },
  controls: {
    position: 'absolute',
    top: 20,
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
    backgroundColor: '#f1c40f',
  },
});

export default memo(CameraScanner);

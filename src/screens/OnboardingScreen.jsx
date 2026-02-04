import React, { useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import Button from '../components/Button';
import { useTheme } from '../context/ThemeContext';
import { setOnboardingCompleted } from '../utils/storage';

export default function OnboardingScreen() {
  const { colors, spacing, typography } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const navigation = useNavigation();

  const handleGetStarted = useCallback(async () => {
    if (!permission?.granted) {
      await requestPermission();
    }
    // Regardless of permission result (even if denied), we proceed.
    // HomeScreen handles the "denied" state if needed, or user can fix in settings.
    setOnboardingCompleted(true);
    navigation.replace('Home');
  }, [permission, requestPermission, navigation]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="scan-circle-outline"
            size={120}
            color={colors.primary}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          Barcode Reader
        </Text>

        <Text style={[styles.description, { color: colors.placeholder }]}>
          Fast and easy QR code and barcode scanner. Keep track of your scans
          and share them instantly.
        </Text>

        <View style={styles.permissionInfo}>
          <Ionicons
            name="camera-outline"
            size={24}
            color={colors.text}
            style={{ marginRight: 10 }}
          />
          <Text style={[styles.permissionText, { color: colors.text }]}>
            We need camera access to scan codes.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Get Started"
          onPress={handleGetStarted}
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(128,128,128, 0.1)',
    padding: 16,
    borderRadius: 12,
  },
  permissionText: {
    fontSize: 14,
    flex: 1,
  },
  footer: {
    paddingBottom: 20,
  },
  button: {
    width: '100%',
  },
});

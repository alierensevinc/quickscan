import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useCameraPermissions } from 'expo-camera';
// eslint-disable-next-line import/namespace
import { StatusBar } from 'expo-status-bar';
import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '../components/Button';
import { useTheme } from '../context/ThemeContext';
import { setOnboardingCompleted } from '../utils/storage';

export default function OnboardingScreen() {
  const { colors, isDark } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const navigation = useNavigation();

  const handleGetStarted = useCallback(async () => {
    if (!permission?.granted) {
      await requestPermission();
    }
    setOnboardingCompleted(true);
    navigation.replace('Home');
  }, [permission, requestPermission, navigation]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="scan-circle-outline"
            size={120}
            color={colors.primary}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          QR Code Scanner
        </Text>

        <Text style={[styles.description, { color: colors.placeholder }]}>
          Fast and easy QR code scanner. Keep track of your scans and share them
          instantly.
        </Text>

        <View
          style={[styles.permissionInfo, { backgroundColor: colors.surface }]}
        >
          <Ionicons
            name="camera-outline"
            size={24}
            color={colors.text}
            style={styles.permissionIcon}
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
    padding: 16,
    borderRadius: 12,
  },
  permissionIcon: {
    marginRight: 10,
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

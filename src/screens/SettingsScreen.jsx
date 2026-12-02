import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
// eslint-disable-next-line import/namespace
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import appConfig from '../../app.json';
import { useAds } from '../context/AdsContext';
import { useTheme } from '../context/ThemeContext';
import { triggerSuccessHaptic } from '../utils/qrActions';
import {
  clearScannedCodes,
  getScannedCodes,
  isHapticsEnabled,
  setHapticsEnabled,
} from '../utils/storage';
import { openStoreReview } from '../utils/storeReview';

const THEME_OPTIONS = [
  { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { colors, isDark, themePreference, setThemePreference } = useTheme();
  const { canShowPrivacyOptions, openPrivacyOptions } = useAds();
  const [hapticsOn, setHapticsOn] = useState(() => isHapticsEnabled());
  const [historyCount, setHistoryCount] = useState(
    () => getScannedCodes().length
  );

  const handleToggleHaptics = useCallback((value) => {
    setHapticsOn(value);
    setHapticsEnabled(value);
    if (value) {
      triggerSuccessHaptic();
    }
  }, []);

  const handleClearHistory = useCallback(() => {
    if (historyCount === 0) return;

    Alert.alert(
      'Clear Scan History',
      `Are you sure you want to delete all ${historyCount} saved QR codes? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearScannedCodes();
            setHistoryCount(0);
            triggerSuccessHaptic();
            Toast.show({
              type: 'success',
              text1: 'Scan history cleared',
            });
          },
        },
      ]
    );
  }, [historyCount]);

  const handleRateApp = useCallback(() => {
    openStoreReview();
  }, []);

  const appVersion = appConfig.expo.version;
  const buildNumber = appConfig.expo.ios?.buildNumber;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.surface },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Settings
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close settings"
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.placeholder }]}>
          APPEARANCE
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.segmentRow}>
            {THEME_OPTIONS.map((option) => {
              const selected = themePreference === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setThemePreference(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.segmentItem,
                    selected && { backgroundColor: colors.primary },
                  ]}
                >
                  <Ionicons
                    name={option.icon}
                    size={16}
                    color={selected ? '#ffffff' : colors.text}
                  />
                  <Text
                    style={[
                      styles.segmentText,
                      { color: selected ? '#ffffff' : colors.text },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.placeholder }]}>
          PREFERENCES
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons
                name="pulse-outline"
                size={22}
                color={colors.text}
                style={styles.rowIcon}
              />
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                Haptic Feedback
              </Text>
            </View>
            <Switch
              value={hapticsOn}
              onValueChange={handleToggleHaptics}
              trackColor={{ false: colors.disabled, true: colors.primary }}
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.placeholder }]}>
          DATA
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            style={styles.row}
            onPress={handleClearHistory}
            disabled={historyCount === 0}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <Ionicons
                name="trash-outline"
                size={22}
                color={
                  historyCount > 0 ? colors.destructive : colors.placeholder
                }
                style={styles.rowIcon}
              />
              <Text
                style={[
                  styles.rowLabel,
                  {
                    color:
                      historyCount > 0
                        ? colors.destructive
                        : colors.placeholder,
                  },
                ]}
              >
                Clear Scan History
              </Text>
            </View>
            <Text style={[styles.rowValue, { color: colors.placeholder }]}>
              {historyCount}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.placeholder }]}>
          ABOUT
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.row,
              styles.rowDivider,
              { borderBottomColor: colors.border },
            ]}
            onPress={handleRateApp}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <Ionicons
                name="star-outline"
                size={22}
                color={colors.text}
                style={styles.rowIcon}
              />
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                Rate QR Code Scanner
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.placeholder}
            />
          </TouchableOpacity>

          {canShowPrivacyOptions && (
            <TouchableOpacity
              style={[
                styles.row,
                styles.rowDivider,
                { borderBottomColor: colors.border },
              ]}
              onPress={openPrivacyOptions}
              accessibilityRole="button"
            >
              <View style={styles.rowLeft}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={22}
                  color={colors.text}
                  style={styles.rowIcon}
                />
                <Text style={[styles.rowLabel, { color: colors.text }]}>
                  Ad Privacy Preferences
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.placeholder}
              />
            </TouchableOpacity>
          )}

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons
                name="information-circle-outline"
                size={22}
                color={colors.text}
                style={styles.rowIcon}
              />
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                Version
              </Text>
            </View>
            <Text style={[styles.rowValue, { color: colors.placeholder }]}>
              {buildNumber ? `${appVersion} (${buildNumber})` : appVersion}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 16,
  },
  card: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  segmentRow: {
    flexDirection: 'row',
    padding: 6,
    gap: 6,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowIcon: {
    marginRight: 12,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  rowValue: {
    fontSize: 15,
  },
});

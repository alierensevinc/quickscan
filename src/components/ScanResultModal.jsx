import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BannerAdSize } from 'react-native-google-mobile-ads';

import AdBanner from './AdBanner';
import Button from './Button';
import ModalCard from './ModalCard';
import { AD_UNIT_IDS } from '../config/ads';
import { useTheme } from '../context/ThemeContext';
import { parseQR } from '../utils/parseQR';
import { copyToClipboard, openExternalUrl } from '../utils/qrActions';

const ScanResultModal = ({ visible, data, onClose }) => {
  const { colors } = useTheme();
  const info = useMemo(() => parseQR(data), [data]);

  const handleCopy = useCallback(() => {
    copyToClipboard(data);
  }, [data]);

  const handleCopySpecial = useCallback(() => {
    if (info.copy?.value) {
      copyToClipboard(info.copy.value);
    }
  }, [info]);

  const handleAction = useCallback(() => {
    if (info.action?.url) {
      openExternalUrl(info.action.url, info.warning);
    }
  }, [info]);

  return (
    <ModalCard visible={visible} title="Scan Result" onClose={onClose}>
      {info.warning && (
        <View
          style={[
            styles.warningBanner,
            { backgroundColor: colors.warningBg, borderColor: colors.warning },
          ]}
        >
          <Ionicons
            name="warning-outline"
            size={20}
            color={colors.warning}
            style={styles.warningIcon}
          />
          <View style={styles.warningBody}>
            <Text style={[styles.warningTitle, { color: colors.warning }]}>
              Check link before opening
            </Text>
            <Text style={[styles.warningText, { color: colors.text }]}>
              {info.warning.reason}
            </Text>
          </View>
        </View>
      )}

      <ScrollView
        style={[
          styles.content,
          { backgroundColor: colors.background, borderColor: colors.border },
        ]}
        contentContainerStyle={styles.contentInner}
      >
        <Text style={[styles.label, { color: colors.placeholder }]}>
          {info.label}
        </Text>
        <Text style={[styles.dataText, { color: colors.text }]} selectable>
          {info.display}
        </Text>
      </ScrollView>

      <View style={styles.actions}>
        <View style={styles.buttonWrapper}>
          <Button
            title="Copy"
            onPress={handleCopy}
            variant="outline"
            icon="copy-outline"
          />
        </View>

        {info.copy && (
          <View style={styles.buttonWrapper}>
            <Button
              title={info.copy.title}
              onPress={handleCopySpecial}
              variant="primary"
              icon="key-outline"
            />
          </View>
        )}

        {info.action && (
          <View style={styles.buttonWrapper}>
            <Button
              title={info.action.title}
              onPress={handleAction}
              variant="primary"
              icon={info.action.icon}
            />
          </View>
        )}
      </View>

      {visible && (
        <AdBanner
          unitId={AD_UNIT_IDS.SCAN_RESULT_BANNER}
          size={BannerAdSize.BANNER}
          style={[styles.adSection, { borderTopColor: colors.border }]}
        />
      )}
    </ModalCard>
  );
};

const styles = StyleSheet.create({
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 14,
  },
  warningIcon: {
    marginRight: 10,
    marginTop: 1,
  },
  warningBody: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  warningText: {
    fontSize: 12,
    lineHeight: 17,
  },
  content: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    maxHeight: 180,
  },
  contentInner: {
    padding: 16,
  },
  label: {
    fontSize: 12,
    marginBottom: 6,
    textAlign: 'center',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  dataText: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  buttonWrapper: {
    flex: 1,
  },
  adSection: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
});

export default ScanResultModal;

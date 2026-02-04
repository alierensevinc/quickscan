import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-toast-message';

import Button from './Button';
import { useTheme } from '../context/ThemeContext';

const ScanResultModal = ({ visible, data, onClose }) => {
  const { colors, spacing, typography } = useTheme();

  const handleCopy = useCallback(() => {
    Clipboard.setString(data);
    Toast.show({
      type: 'success',
      text1: 'Copied to Clipboard',
    });
  }, [data]);

  const handleOpenLink = useCallback(async () => {
    try {
      const supported = await Linking.canOpenURL(data);
      if (supported) {
        await Linking.openURL(data);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Cannot open this link',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error opening link',
      });
    }
  }, [data]);

  const contentInfo = useMemo(() => {
    if (!data) return { type: 'TEXT', display: data };

    // 1. Check for WiFi
    // Format: WIFI:S:MySSID;T:WPA;P:MyPass;;
    if (data.startsWith('WIFI:')) {
      const ssidMatch = data.match(/S:([^;]+)/);
      const passMatch = data.match(/P:([^;]+)/);
      return {
        type: 'WIFI',
        display: `Network: ${ssidMatch ? ssidMatch[1] : 'Unknown'}\nPassword: ${passMatch ? passMatch[1] : 'None'}`,
        meta: {
          ssid: ssidMatch ? ssidMatch[1] : null,
          password: passMatch ? passMatch[1] : null,
        },
      };
    }

    // 2. Check for URL
    let isUrl = false;
    try {
      new URL(data);
      isUrl = true;
    } catch {
      isUrl = data?.startsWith('http://') || data?.startsWith('https://');
    }

    if (isUrl) {
      let hostname = 'URL';
      try {
        const urlObj = new URL(data);
        hostname = urlObj.hostname;
      } catch (e) {
        // fallback extract
        const match = data.match(/^(https?:\/\/)?([^\/]+)/);
        if (match) hostname = match[2];
      }
      return {
        type: 'URL',
        display: data,
        meta: { hostname },
      };
    }

    return { type: 'TEXT', display: data };
  }, [data]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
        <View style={[styles.container, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Scan Result
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View
            style={[styles.content, { backgroundColor: colors.background }]}
          >
            {contentInfo.type === 'URL' && (
              <Text style={[styles.label, { color: colors.placeholder }]}>
                Link to: {contentInfo.meta.hostname}
              </Text>
            )}
            {contentInfo.type === 'WIFI' && (
              <Text style={[styles.label, { color: colors.placeholder }]}>
                WiFi Configuration
              </Text>
            )}
            <Text style={[styles.dataText, { color: colors.text }]}>
              {contentInfo.display}
            </Text>
          </View>

          <View style={styles.actions}>
            <View style={styles.buttonWrapper}>
              <Button
                title="Copy"
                onPress={handleCopy}
                variant="outline"
                icon="copy-outline"
              />
            </View>

            {contentInfo.type === 'URL' && (
              <View style={styles.buttonWrapper}>
                <Button
                  title="Open"
                  onPress={handleOpenLink}
                  variant="primary"
                  icon="open-outline"
                />
              </View>
            )}

            {contentInfo.type === 'WIFI' && contentInfo.meta.password && (
              <View style={styles.buttonWrapper}>
                <Button
                  title="Copy Pass"
                  onPress={() => {
                    Clipboard.setString(contentInfo.meta.password);
                    Toast.show({
                      type: 'success',
                      text1: 'Password Copied',
                    });
                  }}
                  variant="primary"
                  icon="key-outline"
                />
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    maxHeight: 200,
  },
  dataText: {
    fontSize: 16,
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
  label: {
    fontSize: 12,
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
});

import { useMemo } from 'react';

export default ScanResultModal;

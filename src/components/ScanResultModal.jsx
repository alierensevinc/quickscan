import React, { useCallback, useMemo } from 'react';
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
import { parseQR } from '../utils/parseQR';

const ScanResultModal = ({ visible, data, onClose }) => {
  const { colors, spacing, typography } = useTheme();

  const handleCopy = useCallback(() => {
    Clipboard.setString(data);
    Toast.show({
      type: 'success',
      text1: 'Copied to Clipboard',
    });
  }, [data]);

  const info = useMemo(() => parseQR(data), [data]);

  const handleAction = useCallback(async () => {
    try {
      await Linking.openURL(info.action.url);
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Could not open' });
    }
  }, [info]);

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
            <Text style={[styles.label, { color: colors.placeholder }]}>
              {info.label}
            </Text>
            <Text style={[styles.dataText, { color: colors.text }]}>
              {info.display}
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

            {info.copy && (
              <View style={styles.buttonWrapper}>
                <Button
                  title={info.copy.title}
                  onPress={() => {
                    Clipboard.setString(info.copy.value);
                    Toast.show({ type: 'success', text1: 'Copied to Clipboard' });
                  }}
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

export default ScanResultModal;

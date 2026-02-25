import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-skia';

import { useTheme } from '../context/ThemeContext';

const ShareQRModal = ({ visible, data, title, onClose }) => {
  const { colors } = useTheme();

  const isUrl = data?.startsWith('http://') || data?.startsWith('https://');

  const handleLinkPress = async () => {
    if (isUrl) {
      try {
        await Linking.openURL(data);
      } catch (e) {
        console.error('Failed to open URL', e);
      }
    }
  };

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
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {title || 'Share QR Code'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.qrContainer}>
            {data ? (
              <QRCode
                value={data}
                size={220}
                color="#000"
                backgroundColor="#fff"
              />
            ) : null}
          </View>

          <TouchableOpacity onPress={handleLinkPress} disabled={!isUrl}>
            <Text
              style={[
                styles.dataText,
                { color: isUrl ? colors.primary : colors.text },
                isUrl && { textDecorationLine: 'underline' }
              ]}
              numberOfLines={3}
              ellipsizeMode="tail"
            >
              {data}
            </Text>
          </TouchableOpacity>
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
    padding: 24,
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
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff', // QR codes often need a white background to scan well
    borderRadius: 12,
    marginBottom: 20,
  },
  dataText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default ShareQRModal;

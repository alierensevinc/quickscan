import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-skia';

import ModalCard from './ModalCard';
import { useTheme } from '../context/ThemeContext';
import { parseQR } from '../utils/parseQR';
import { openExternalUrl } from '../utils/qrActions';

const ShareQRModal = ({ visible, data, title, onClose }) => {
  const { colors } = useTheme();
  const parsed = useMemo(() => parseQR(data), [data]);
  const isUrl = parsed.type === 'URL';

  const handleLinkPress = useCallback(() => {
    if (isUrl) {
      openExternalUrl(data, parsed.warning);
    }
  }, [isUrl, data, parsed.warning]);

  return (
    <ModalCard
      visible={visible}
      title={title || 'Share QR Code'}
      onClose={onClose}
    >
      <View style={styles.qrContainer}>
        {data ? (
          <QRCode value={data} size={220} color="#000" backgroundColor="#fff" />
        ) : null}
      </View>

      <TouchableOpacity onPress={handleLinkPress} disabled={!isUrl}>
        <Text
          style={[
            styles.dataText,
            { color: isUrl ? colors.primary : colors.text },
            isUrl && styles.linkText,
          ]}
          numberOfLines={3}
          ellipsizeMode="tail"
        >
          {data}
        </Text>
      </TouchableOpacity>
    </ModalCard>
  );
};

const styles = StyleSheet.create({
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
  },
  dataText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
  linkText: {
    textDecorationLine: 'underline',
  },
});

export default ShareQRModal;

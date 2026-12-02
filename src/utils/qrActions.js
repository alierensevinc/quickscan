import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Alert, Linking } from 'react-native';
import Toast from 'react-native-toast-message';

import { isHapticsEnabled } from './storage';

export const triggerSuccessHaptic = () => {
  if (!isHapticsEnabled()) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
    () => {}
  );
};

export const copyToClipboard = async (
  value,
  message = 'Copied to Clipboard'
) => {
  if (!value) return false;
  try {
    await Clipboard.setStringAsync(value);
    Toast.show({
      type: 'success',
      text1: message,
    });
    return true;
  } catch {
    Toast.show({
      type: 'error',
      text1: 'Could not copy to clipboard',
    });
    return false;
  }
};

const launchUrl = async (url) => {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    Toast.show({
      type: 'error',
      text1: 'Could not open',
    });
    return false;
  }
};

export const openExternalUrl = async (url, warning = null) => {
  if (!url) return false;

  if (warning) {
    return new Promise((resolve) => {
      Alert.alert(
        'Potentially Unsafe Link',
        `${warning.reason}\n\nDestination:\n${url}\n\nAre you sure you want to open this link?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            text: 'Open Anyway',
            style: 'destructive',
            onPress: async () => {
              const opened = await launchUrl(url);
              resolve(opened);
            },
          },
        ]
      );
    });
  }

  return launchUrl(url);
};

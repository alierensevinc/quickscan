import Ionicons from '@expo/vector-icons/Ionicons';
import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Button from './Button';
import { useTheme } from '../context/ThemeContext';

const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  style,
}) => {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }, style]}>
      <Ionicons
        name={icon || 'file-tray-outline'}
        size={64}
        color={colors.disabled}
      />
      {title && (
        <Text
          style={[
            styles.text,
            {
              color: colors.text,
              fontSize: typography.sizes.title,
              fontWeight: typography.weights.bold,
              marginTop: spacing.m,
            },
          ]}
        >
          {title}
        </Text>
      )}
      {description && (
        <Text
          style={[
            styles.text,
            {
              color: colors.placeholder,
              fontSize: typography.sizes.body,
              marginTop: spacing.s,
              marginBottom: spacing.l,
            },
          ]}
        >
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} variant="outline" />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
});

export default memo(EmptyState);

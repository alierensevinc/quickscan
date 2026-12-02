import Ionicons from '@expo/vector-icons/Ionicons';
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';

const ListItem = ({
  left,
  title,
  subtitle,
  right,
  onPress,
  style,
  divider,
}) => {
  const { colors, spacing, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        {
          paddingVertical: 12,
          paddingHorizontal: 4,
          backgroundColor: colors.surface,
          borderBottomWidth: divider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: colors.border,
          opacity: pressed && onPress ? 0.65 : 1,
        },
        style,
      ]}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      {left && <View>{left}</View>}
      <View style={[styles.content, { marginHorizontal: spacing.m }]}>
        <Text
          style={{
            color: colors.text,
            fontSize: typography.sizes.body,
            fontWeight: typography.weights.medium,
          }}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              {
                color: colors.placeholder,
                fontSize: typography.sizes.caption,
              },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? (
        <View>{right}</View>
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={20} color={colors.placeholder} />
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  subtitle: {
    marginTop: 2,
  },
});

export default memo(ListItem);

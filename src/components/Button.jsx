import Ionicons from '@expo/vector-icons/Ionicons';
import React, { memo, useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const Button = ({
  title,
  onPress,
  variant = 'primary', // primary, secondary, outline
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const { colors, spacing, typography } = useTheme();
  const scale = useSharedValue(1);

  const backgroundColor = disabled
    ? colors.disabled
    : variant === 'secondary'
      ? colors.secondary
      : variant === 'outline'
        ? 'transparent'
        : colors.primary;

  const textColor = disabled
    ? colors.placeholder
    : variant === 'secondary'
      ? '#000000'
      : variant === 'outline'
        ? colors.primary
        : '#FFFFFF';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (!loading && !disabled) {
      scale.value = withSpring(0.95);
    }
  }, [loading, disabled, scale]);

  const handlePressOut = useCallback(() => {
    if (!loading && !disabled) {
      scale.value = withSpring(1);
    }
  }, [loading, disabled, scale]);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={loading || disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[
        styles.container,
        {
          paddingVertical: spacing.m,
          paddingHorizontal: spacing.l,
          borderRadius: spacing.s,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: variant === 'outline' ? colors.primary : 'transparent',
          backgroundColor,
        },
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={18}
              color={textColor}
              style={styles.icon}
            />
          )}
          <Text
            style={[
              styles.text,
              {
                color: textColor,
                fontSize: typography.sizes.button,
                fontWeight: typography.weights.medium,
              },
              textStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  icon: {
    marginRight: 6,
  },
  text: {
    textAlign: 'center',
  },
});

export default memo(Button);

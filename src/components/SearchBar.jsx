import Ionicons from '@expo/vector-icons/Ionicons';
import React, { memo } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';

const SearchBar = ({
  value,
  onChangeText,
  placeholder,
  onClear,
  style,
  InputComponent = TextInput,
}) => {
  const { colors, spacing, typography } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderRadius: spacing.s,
          paddingHorizontal: spacing.s,
          borderColor: colors.disabled,
        },
        style,
      ]}
    >
      <Ionicons name="search" size={20} color={colors.placeholder} />
      <InputComponent
        style={[
          styles.input,
          {
            marginLeft: spacing.s,
            color: colors.text,
            fontSize: typography.sizes.body,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || 'Search...'}
        placeholderTextColor={colors.placeholder}
      />
      {value?.length > 0 && (
        <TouchableOpacity
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Ionicons name="close-circle" size={20} color={colors.placeholder} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
  },
  input: {
    flex: 1,
  },
});

export default memo(SearchBar);

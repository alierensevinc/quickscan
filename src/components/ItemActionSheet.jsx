import Ionicons from '@expo/vector-icons/Ionicons';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { parseQR } from '../utils/parseQR';

const ItemActionSheet = forwardRef(({ item, onAction }, ref) => {
  const { colors } = useTheme();

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
      />
    ),
    []
  );

  const actions = useMemo(() => {
    const primary = parseQR(item?.data).action;
    return [
      ...(primary
        ? [
            {
              id: 'open',
              label: primary.title,
              icon: primary.icon,
              color: colors.text,
            },
          ]
        : []),
      {
        id: 'favorite',
        label: item?.favorite ? 'Remove from Favorites' : 'Add to Favorites',
        icon: item?.favorite ? 'star' : 'star-outline',
        color: colors.text,
      },
      {
        id: 'share',
        label: 'Share',
        icon: 'share-outline',
        color: colors.text,
      },
      { id: 'copy', label: 'Copy', icon: 'copy-outline', color: colors.text },
      {
        id: 'show_qr',
        label: 'Show QR',
        icon: 'qr-code-outline',
        color: colors.text,
      },
      {
        id: 'rename',
        label: 'Rename',
        icon: 'pencil-outline',
        color: colors.text,
      },
      {
        id: 'delete',
        label: 'Delete',
        icon: 'trash-outline',
        color: colors.destructive,
      },
    ];
  }, [item?.data, item?.favorite, colors.text, colors.destructive]);

  return (
    <BottomSheetModal
      ref={ref}
      enableDynamicSizing
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.surface }}
      handleIndicatorStyle={{ backgroundColor: colors.placeholder }}
    >
      <BottomSheetView style={styles.container}>
        <Text
          style={[styles.title, { color: colors.text }]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item?.title || item?.data || 'Select Action'}
        </Text>

        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.actionRow}
            onPress={() => onAction(action.id, item)}
          >
            <Ionicons
              name={action.icon}
              size={24}
              color={action.color}
              style={styles.icon}
            />
            <Text style={[styles.actionText, { color: action.color }]}>
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </BottomSheetView>
    </BottomSheetModal>
  );
});

ItemActionSheet.displayName = 'ItemActionSheet';

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 10,
    paddingBottom: 40,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
    opacity: 0.6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  icon: {
    marginRight: 16,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ItemActionSheet;

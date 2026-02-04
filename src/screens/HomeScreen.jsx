import React, { useMemo, useRef } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import ListItem from '../components/ListItem';
import Header from '../components/Header';
import { useTheme } from '../context/ThemeContext';

export default function HomeScreen() {
  const { colors } = useTheme();

  // Ref
  const bottomSheetRef = useRef(null);

  // Variables
  const snapPoints = useMemo(() => ['20%', '50%'], []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="Home" showBack={false} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text
          style={{
            color: colors.text,
            fontSize: 24,
            fontWeight: 'bold',
            marginBottom: 20,
          }}
        >
          Welcome
        </Text>
      </View>

      <BottomSheet ref={bottomSheetRef} index={0} snapPoints={snapPoints}>
        <BottomSheetFlatList
          data={[
            { id: '1', title: 'Profile', icon: 'person-outline' },
            { id: '2', title: 'Settings', icon: 'settings-outline' },
            { id: '3', title: 'Share', icon: 'share-social-outline' },
            { id: '4', title: 'Help', icon: 'help-circle-outline' },
          ]}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListItem
              title={item.title}
              left={<Ionicons name={item.icon} size={24} color={colors.text} />}
              onPress={() => console.log('Parsed', item.title)}
            />
          )}
          contentContainerStyle={{ padding: 16 }}
        />
      </BottomSheet>
    </SafeAreaView>
  );
}

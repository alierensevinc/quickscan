import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import Button from './Button';
import Input from './Input';
import ModalCard from './ModalCard';

const EditNameModal = ({ visible, data, onClose, onSave }) => {
  const [inputValue, setInputValue] = useState(data || '');

  useEffect(() => {
    if (visible) {
      setInputValue(data || '');
    }
  }, [data, visible]);

  const handleSave = useCallback(() => {
    onSave(inputValue.trim());
  }, [inputValue, onSave]);

  return (
    <ModalCard
      visible={visible}
      title="Set Name"
      onClose={onClose}
      avoidKeyboard
    >
      <Input
        label="Name"
        value={inputValue}
        onChangeText={setInputValue}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={handleSave}
      />

      <View style={styles.actions}>
        <Button title="Save" onPress={handleSave} variant="primary" />
      </View>
    </ModalCard>
  );
};

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export default EditNameModal;

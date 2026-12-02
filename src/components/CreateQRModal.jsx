import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import Button from './Button';
import Input from './Input';
import ModalCard from './ModalCard';

const CreateQRModal = ({ visible, onClose, onSave }) => {
  const [dataValue, setDataValue] = useState('');
  const [titleValue, setTitleValue] = useState('');

  useEffect(() => {
    if (visible) {
      setDataValue('');
      setTitleValue('');
    }
  }, [visible]);

  const handleSave = useCallback(() => {
    const trimmedData = dataValue.trim();
    if (!trimmedData) return;
    onSave(trimmedData, titleValue.trim() || undefined);
  }, [dataValue, titleValue, onSave]);

  return (
    <ModalCard
      visible={visible}
      title="Create QR"
      onClose={onClose}
      avoidKeyboard
    >
      <Input
        label="QR Data (Required)"
        value={dataValue}
        onChangeText={setDataValue}
        autoFocus
        returnKeyType="next"
      />

      <Input
        label="Name (Optional)"
        value={titleValue}
        onChangeText={setTitleValue}
        returnKeyType="done"
        onSubmitEditing={handleSave}
      />

      <View style={styles.actions}>
        <Button
          title="Create"
          onPress={handleSave}
          variant="primary"
          disabled={!dataValue.trim()}
        />
      </View>
    </ModalCard>
  );
};

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
});

export default CreateQRModal;

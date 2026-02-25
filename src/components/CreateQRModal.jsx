import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';
import Input from './Input';
import { useTheme } from '../context/ThemeContext';

const CreateQRModal = ({ visible, onClose, onSave }) => {
    const { colors } = useTheme();
    const [dataValue, setDataValue] = useState('');
    const [titleValue, setTitleValue] = useState('');

    useEffect(() => {
        if (visible) {
            setDataValue('');
            setTitleValue('');
        }
    }, [visible]);

    const handleSave = () => {
        if (!dataValue.trim()) return; // Data is required
        onSave(dataValue.trim(), titleValue.trim() || undefined);
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.container, { backgroundColor: colors.surface }]}>
                        <View style={styles.header}>
                            <Text style={[styles.title, { color: colors.text }]}>
                                Create QR
                            </Text>
                            <TouchableOpacity onPress={onClose}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>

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
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    keyboardView: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    container: {
        width: '100%',
        borderRadius: 16,
        padding: 24,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
    },
});

export default CreateQRModal;

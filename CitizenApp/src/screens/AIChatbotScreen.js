import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { sendChatMessage } from '../services/complaintService';
import { colors } from '../theme/colors';

export default function AIChatbotScreen() {
    const [messages, setMessages] = useState([
        { id: '1', text: 'Namaste! I am the ApnaShehar AI Assistant. How can I help you today?', sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef();

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userMsg = { id: Date.now().toString(), text: inputText, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setLoading(true);

        try {
            const reply = await sendChatMessage(userMsg.text, messages);
            setMessages(prev => [...prev, { id: Date.now().toString(), ...reply }]);
        } catch (error) {
            setMessages(prev => [...prev, { id: Date.now().toString(), text: "Sorry, I am having trouble connecting.", sender: 'bot' }]);
        } finally {
            setLoading(false);
        }
    };

    const renderBubble = ({ item }) => {
        const isUser = item.sender === 'user';
        return (
            <View style={[styles.bubbleContainer, isUser ? styles.userBubbleContainer : styles.botBubbleContainer]}>
                {!isUser && (
                    <View style={styles.botAvatar}>
                        <Icon name="smart-toy" size={18} color={colors.primary} />
                    </View>
                )}
                <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
                    <Text style={[styles.messageText, isUser ? styles.userMessageText : styles.botMessageText]}>
                        {item.text}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={item => item.id}
                    renderItem={renderBubble}
                    contentContainerStyle={styles.listContent}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    keyboardShouldPersistTaps="handled"
                />

                {loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color={colors.primary} />
                        <Text style={styles.loadingText}>AI is typing...</Text>
                    </View>
                )}

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Type your message..."
                        placeholderTextColor={colors.textMuted}
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, (!inputText.trim() || loading) && styles.sendButtonDisabled]}
                        onPress={handleSend}
                        disabled={!inputText.trim() || loading}
                        activeOpacity={0.7}
                    >
                        <Icon name="send" size={22} color={(!inputText.trim() || loading) ? colors.textMuted : colors.white} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    flex: {
        flex: 1,
    },
    listContent: {
        padding: 16,
        paddingBottom: 8,
    },
    bubbleContainer: {
        flexDirection: 'row',
        marginBottom: 14,
        alignItems: 'flex-end',
    },
    userBubbleContainer: {
        justifyContent: 'flex-end',
    },
    botBubbleContainer: {
        justifyContent: 'flex-start',
    },
    botAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    bubble: {
        maxWidth: '78%',
        padding: 12,
        borderRadius: 18,
    },
    userBubble: {
        backgroundColor: colors.primary,
        borderBottomRightRadius: 4,
    },
    botBubble: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 21,
    },
    userMessageText: {
        color: colors.white,
    },
    botMessageText: {
        color: colors.text,
    },
    loadingContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignItems: 'center',
    },
    loadingText: {
        marginLeft: 8,
        color: colors.textMuted,
        fontStyle: 'italic',
        fontSize: 13,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 12,
        paddingBottom: 8,
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderColor: colors.border,
        alignItems: 'flex-end',
    },
    input: {
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 10,
        maxHeight: 100,
        fontSize: 15,
        color: colors.text,
        borderWidth: 1,
        borderColor: colors.border,
    },
    sendButton: {
        marginLeft: 10,
        backgroundColor: colors.primary,
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: colors.surfaceLight,
    },
});
